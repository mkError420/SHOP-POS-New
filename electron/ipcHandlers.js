const db = require('../database/db');
const { dialog, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');

class IPCHandlers {
    static setup(ipcMain) {
        // Product handlers
        ipcMain.handle('products:getAll', async () => {
            try {
                const products = await db.all(`
                    SELECT * FROM products 
                    ORDER BY name ASC
                `);
                return { success: true, data: products };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('products:getById', async (event, id) => {
            try {
                const product = await db.get('SELECT * FROM products WHERE id = ?', [id]);
                return { success: true, data: product };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('products:search', async (event, query) => {
            try {
                const products = await db.all(`
                    SELECT * FROM products 
                    WHERE name LIKE ? OR generic_name LIKE ? OR company LIKE ? OR barcode = ?
                    ORDER BY name ASC
                `, [`%${query}%`, `%${query}%`, `%${query}%`, query]);
                return { success: true, data: products };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('products:create', async (event, product) => {
            try {
                const result = await db.run(`
                    INSERT INTO products (name, generic_name, company, buy_price, sell_price, stock, expiry_date, barcode)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `, [
                    product.name,
                    product.generic_name,
                    product.company,
                    product.buy_price,
                    product.sell_price,
                    product.stock,
                    product.expiry_date,
                    product.barcode
                ]);
                await db.save();
                return { success: true, data: { id: result.lastID } };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('products:update', async (event, id, product) => {
            try {
                const result = await db.run(`
                    UPDATE products 
                    SET name = ?, generic_name = ?, company = ?, buy_price = ?, sell_price = ?, 
                        stock = ?, expiry_date = ?, barcode = ?, updated_at = CURRENT_TIMESTAMP
                    WHERE id = ?
                `, [
                    product.name,
                    product.generic_name,
                    product.company,
                    product.buy_price,
                    product.sell_price,
                    product.stock,
                    product.expiry_date,
                    product.barcode,
                    id
                ]);
                await db.save();
                return { success: true, data: { changes: result.changes } };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('products:delete', async (event, id) => {
            try {
                const result = await db.run('DELETE FROM products WHERE id = ?', [id]);
                await db.save();
                return { success: true, data: { changes: result.changes } };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        // Sales handlers
        ipcMain.handle('sales:create', async (event, sale) => {
            try {
                // Start transaction
                await db.run('BEGIN TRANSACTION');
                
                // Create sale record
                const saleResult = await db.run(`
                    INSERT INTO sales (total_amount, discount, net_amount)
                    VALUES (?, ?, ?)
                `, [sale.total_amount, sale.discount || 0, sale.net_amount]);
                
                const saleId = saleResult.lastID;
                
                // Create sale items and update stock
                for (const item of sale.items) {
                    // Insert sale item
                    await db.run(`
                        INSERT INTO sale_items (sale_id, product_id, quantity, price, total)
                        VALUES (?, ?, ?, ?, ?)
                    `, [saleId, item.product_id, item.quantity, item.price, item.total]);
                    
                    // Update product stock
                    await db.run(`
                        UPDATE products 
                        SET stock = stock - ? 
                        WHERE id = ? AND stock >= ?
                    `, [item.quantity, item.product_id, item.quantity]);
                }
                
                await db.run('COMMIT');
                await db.save();
                return { success: true, data: { sale_id: saleId } };
            } catch (error) {
                await db.run('ROLLBACK');
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('sales:getAll', async () => {
            try {
                const sales = await db.all(`
                    SELECT s.*, COUNT(si.id) as item_count
                    FROM sales s
                    LEFT JOIN sale_items si ON s.id = si.sale_id
                    GROUP BY s.id
                    ORDER BY s.date DESC
                `);
                return { success: true, data: sales };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('sales:getById', async (event, id) => {
            try {
                const sale = await db.get('SELECT * FROM sales WHERE id = ?', [id]);
                const items = await db.all(`
                    SELECT si.*, p.name as product_name, p.generic_name
                    FROM sale_items si
                    JOIN products p ON si.product_id = p.id
                    WHERE si.sale_id = ?
                `, [id]);
                return { success: true, data: { sale, items } };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('sales:getDailySales', async (event, date) => {
            try {
                const sales = await db.all(`
                    SELECT * FROM sales 
                    WHERE date(date) = date(?)
                    ORDER BY date DESC
                `, [date]);
                return { success: true, data: sales };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('sales:getMonthlySales', async (event, year, month) => {
            try {
                const sales = await db.all(`
                    SELECT * FROM sales 
                    WHERE strftime('%Y', date) = ? AND strftime('%m', date) = ?
                    ORDER BY date DESC
                `, [year.toString(), month.toString().padStart(2, '0')]);
                return { success: true, data: sales };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        // Inventory handlers
        ipcMain.handle('inventory:getLowStock', async (event, threshold = 10) => {
            try {
                const products = await db.all(`
                    SELECT * FROM products 
                    WHERE stock <= ?
                    ORDER BY stock ASC
                `, [threshold]);
                return { success: true, data: products };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('inventory:getExpiringSoon', async (event, days = 30) => {
            try {
                const products = await db.all(`
                    SELECT * FROM products 
                    WHERE expiry_date <= date('now', '+' || ? || ' days')
                    ORDER BY expiry_date ASC
                `, [days]);
                return { success: true, data: products };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('inventory:updateStock', async (event, productId, quantity) => {
            try {
                const result = await db.run(`
                    UPDATE products 
                    SET stock = ? 
                    WHERE id = ?
                `, [quantity, productId]);
                await db.save();
                return { success: true, data: { changes: result.changes } };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        // Reports handlers
        ipcMain.handle('reports:getDashboardData', async () => {
            try {
                const todaySales = await db.get(`
                    SELECT COALESCE(SUM(net_amount), 0) as total, COUNT(*) as count
                    FROM sales 
                    WHERE date(date) = date('now')
                `);
                
                const lowStock = await db.get(`
                    SELECT COUNT(*) as count
                    FROM products 
                    WHERE stock <= 10
                `);
                
                const expiringSoon = await db.get(`
                    SELECT COUNT(*) as count
                    FROM products 
                    WHERE expiry_date <= date('now', '+30 days')
                `);
                
                return { 
                    success: true, 
                    data: {
                        todaySales: todaySales.total || 0,
                        todayInvoices: todaySales.count || 0,
                        lowStockCount: lowStock.count || 0,
                        expiringSoonCount: expiringSoon.count || 0
                    }
                };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('reports:getSalesReport', async (event, startDate, endDate) => {
            try {
                const sales = await db.all(`
                    SELECT * FROM sales 
                    WHERE date(date) BETWEEN date(?) AND date(?)
                    ORDER BY date DESC
                `, [startDate, endDate]);
                return { success: true, data: sales };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('reports:getInventoryReport', async () => {
            try {
                const products = await db.all(`
                    SELECT * FROM products 
                    ORDER BY name ASC
                `);
                
                const totalValue = products.reduce((sum, product) => sum + (product.stock * product.buy_price), 0);
                const totalRevenue = products.reduce((sum, product) => sum + (product.stock * product.sell_price), 0);
                
                return { 
                    success: true, 
                    data: {
                        products,
                        totalValue,
                        totalRevenue,
                        totalProducts: products.length
                    }
                };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        // Utility handlers
        ipcMain.handle('utils:selectFile', async () => {
            try {
                const result = await dialog.showOpenDialog({
                    properties: ['openFile'],
                    filters: [
                        { name: 'CSV Files', extensions: ['csv'] },
                        { name: 'All Files', extensions: ['*'] }
                    ]
                });
                
                if (result.canceled) {
                    return { success: false, error: 'File selection cancelled' };
                }
                
                return { success: true, data: result.filePaths[0] };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('utils:printInvoice', async (event, { html, options = {} }) => {
            try {
                const { BrowserWindow } = require('electron');
                
                // Create a new hidden window for printing
                const printWindow = new BrowserWindow({
                    show: false,
                    webPreferences: {
                        nodeIntegration: true,
                        contextIsolation: false
                    }
                });

                // Load the HTML content
                await printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);

                // Print the content
                const printed = await new Promise((resolve) => {
                    printWindow.webContents.print(options, (success) => {
                        resolve(success);
                        printWindow.close();
                    });
                });

                return { success: printed };
            } catch (error) {
                console.error('Print error:', error);
                return { success: false, error: error.message };
            }
        });

        ipcMain.handle('utils:exportToCSV', async (event, data, filename) => {
            try {
                const result = await dialog.showSaveDialog({
                    defaultPath: filename,
                    filters: [
                        { name: 'CSV Files', extensions: ['csv'] },
                        { name: 'All Files', extensions: ['*'] }
                    ]
                });

                if (result.canceled) {
                    return { success: false, error: 'Save cancelled' };
                }

                // Convert data to CSV format
                const csvContent = IPCHandlers.convertToCSV(data);
                
                fs.writeFileSync(result.filePath, csvContent, 'utf8');
                return { success: true, data: result.filePath };
            } catch (error) {
                console.error('Export error:', error);
                return { success: false, error: error.message };
            }
        });

        // App handlers
        ipcMain.handle('app:getVersion', () => {
            return { success: true, data: require('../../package.json').version };
        });

        ipcMain.handle('app:quit', () => {
            const { app } = require('electron');
            app.quit();
            return { success: true };
        });
    }

    static convertToCSV(data) {
        if (!Array.isArray(data) || data.length === 0) {
            return '';
        }

        const headers = Object.keys(data[0]);
        const csvRows = [];

        // Add headers
        csvRows.push(headers.join(','));

        // Add data rows
        for (const row of data) {
            const values = headers.map(header => {
                const value = row[header];
                // Escape quotes and wrap in quotes if contains comma or quote
                if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                    return `"${value.replace(/"/g, '""')}"`;
                }
                return value;
            });
            csvRows.push(values.join(','));
        }

        return csvRows.join('\n');
    }
}

module.exports = IPCHandlers;
