// Enhanced sales service with localStorage fallback
class EnhancedSalesService {
    static async getAllSales() {
        try {
            const result = await window.electronAPI.sales.getAll();
            if (result.success) {
                // Cache to localStorage
                localStorage.setItem('pharmacy_pos_sales_cache', JSON.stringify(result.data));
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to get sales from database, using localStorage fallback:', error);
        }
        
        // Fallback to localStorage
        try {
            const cached = localStorage.getItem('pharmacy_pos_sales_cache');
            return cached ? JSON.parse(cached) : [];
        } catch (error) {
            console.error('Error reading sales from localStorage:', error);
            return [];
        }
    }

    static async createSale(saleData) {
        try {
            const result = await window.electronAPI.sales.create(saleData);
            if (result.success) {
                // Refresh cache
                await this.getAllSales();
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to create sale in database, using localStorage fallback:', error);
            
            // Fallback to localStorage
            try {
                const sales = JSON.parse(localStorage.getItem('pharmacy_pos_sales_cache') || '[]');
                const saleItems = JSON.parse(localStorage.getItem('pharmacy_pos_sale_items_cache') || '[]');
                
                const newSale = {
                    ...saleData,
                    id: Date.now(),
                    date: new Date().toISOString(),
                    created_at: new Date().toISOString()
                };
                sales.push(newSale);
                
                // Add sale items
                const newSaleItems = saleData.items.map(item => ({
                    ...item,
                    sale_id: newSale.id,
                    id: Date.now() + Math.random(),
                    created_at: new Date().toISOString()
                }));
                saleItems.push(...newSaleItems);
                
                // Update product stock
                const products = JSON.parse(localStorage.getItem('pharmacy_pos_products_cache') || '[]');
                saleData.items.forEach(item => {
                    const productIndex = products.findIndex(p => p.id == item.product_id);
                    if (productIndex !== -1) {
                        products[productIndex].stock = Math.max(0, products[productIndex].stock - item.quantity);
                    }
                });
                
                // Save all changes
                localStorage.setItem('pharmacy_pos_sales_cache', JSON.stringify(sales));
                localStorage.setItem('pharmacy_pos_sale_items_cache', JSON.stringify(saleItems));
                localStorage.setItem('pharmacy_pos_products_cache', JSON.stringify(products));
                
                return { sale_id: newSale.id };
            } catch (localStorageError) {
                console.error('Error saving sale to localStorage:', localStorageError);
            }
        }
        return null;
    }

    static async getSaleById(id) {
        try {
            const result = await window.electronAPI.sales.getById(id);
            if (result.success) {
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to get sale from database, using localStorage fallback:', error);
        }
        
        // Fallback to localStorage
        try {
            const sales = JSON.parse(localStorage.getItem('pharmacy_pos_sales_cache') || '[]');
            const saleItems = JSON.parse(localStorage.getItem('pharmacy_pos_sale_items_cache') || '[]');
            const products = JSON.parse(localStorage.getItem('pharmacy_pos_products_cache') || '[]');
            
            const sale = sales.find(s => s.id == id);
            if (!sale) return null;
            
            const items = saleItems.filter(item => item.sale_id == id).map(item => {
                const product = products.find(p => p.id == item.product_id);
                return {
                    ...item,
                    product_name: product?.name || 'Unknown',
                    generic_name: product?.generic_name || ''
                };
            });
            
            return { sale, items };
        } catch (error) {
            console.error('Error getting sale from localStorage:', error);
            return null;
        }
    }

    static async getDailySales(date) {
        try {
            const result = await window.electronAPI.sales.getDaily(date);
            if (result.success) {
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to get daily sales from database, using localStorage fallback:', error);
        }
        
        // Fallback to localStorage
        try {
            const sales = JSON.parse(localStorage.getItem('pharmacy_pos_sales_cache') || '[]');
            return sales.filter(sale => sale.date?.startsWith(date));
        } catch (error) {
            console.error('Error getting daily sales from localStorage:', error);
            return [];
        }
    }

    static async getMonthlySales(year, month) {
        try {
            const result = await window.electronAPI.sales.getMonthly(year, month);
            if (result.success) {
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to get monthly sales from database, using localStorage fallback:', error);
        }
        
        // Fallback to localStorage
        try {
            const sales = JSON.parse(localStorage.getItem('pharmacy_pos_sales_cache') || '[]');
            const monthStr = month.toString().padStart(2, '0');
            return sales.filter(sale => {
                const saleDate = new Date(sale.date);
                return saleDate.getFullYear() == year && 
                       (saleDate.getMonth() + 1).toString().padStart(2, '0') === monthStr;
            });
        } catch (error) {
            console.error('Error getting monthly sales from localStorage:', error);
            return [];
        }
    }
}

export { EnhancedSalesService as SalesService };
