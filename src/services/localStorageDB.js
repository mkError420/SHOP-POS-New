// Local Storage fallback for offline data persistence
class LocalStorageDB {
    constructor() {
        this.prefix = 'pharmacy_pos_';
    }

    // Product operations
    getProducts() {
        try {
            const products = localStorage.getItem(this.prefix + 'products');
            return products ? JSON.parse(products) : [];
        } catch (error) {
            console.error('Error getting products from localStorage:', error);
            return [];
        }
    }

    saveProducts(products) {
        try {
            localStorage.setItem(this.prefix + 'products', JSON.stringify(products));
            return true;
        } catch (error) {
            console.error('Error saving products to localStorage:', error);
            return false;
        }
    }

    addProduct(product) {
        try {
            const products = this.getProducts();
            const newProduct = {
                ...product,
                id: Date.now(),
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };
            products.push(newProduct);
            return this.saveProducts(products) ? newProduct : null;
        } catch (error) {
            console.error('Error adding product to localStorage:', error);
            return null;
        }
    }

    updateProduct(id, productData) {
        try {
            const products = this.getProducts();
            const index = products.findIndex(p => p.id == id);
            if (index !== -1) {
                products[index] = {
                    ...products[index],
                    ...productData,
                    updated_at: new Date().toISOString()
                };
                return this.saveProducts(products) ? products[index] : null;
            }
            return null;
        } catch (error) {
            console.error('Error updating product in localStorage:', error);
            return null;
        }
    }

    deleteProduct(id) {
        try {
            const products = this.getProducts();
            const filteredProducts = products.filter(p => p.id != id);
            return this.saveProducts(filteredProducts);
        } catch (error) {
            console.error('Error deleting product from localStorage:', error);
            return false;
        }
    }

    // Sales operations
    getSales() {
        try {
            const sales = localStorage.getItem(this.prefix + 'sales');
            return sales ? JSON.parse(sales) : [];
        } catch (error) {
            console.error('Error getting sales from localStorage:', error);
            return [];
        }
    }

    saveSales(sales) {
        try {
            localStorage.setItem(this.prefix + 'sales', JSON.stringify(sales));
            return true;
        } catch (error) {
            console.error('Error saving sales to localStorage:', error);
            return false;
        }
    }

    addSale(sale) {
        try {
            const sales = this.getSales();
            const newSale = {
                ...sale,
                id: Date.now(),
                date: new Date().toISOString(),
                created_at: new Date().toISOString()
            };
            sales.push(newSale);
            return this.saveSales(sales) ? newSale : null;
        } catch (error) {
            console.error('Error adding sale to localStorage:', error);
            return null;
        }
    }

    // Sale items operations
    getSaleItems() {
        try {
            const saleItems = localStorage.getItem(this.prefix + 'sale_items');
            return saleItems ? JSON.parse(saleItems) : [];
        } catch (error) {
            console.error('Error getting sale items from localStorage:', error);
            return [];
        }
    }

    saveSaleItems(saleItems) {
        try {
            localStorage.setItem(this.prefix + 'sale_items', JSON.stringify(saleItems));
            return true;
        } catch (error) {
            console.error('Error saving sale items to localStorage:', error);
            return false;
        }
    }

    addSaleItems(items) {
        try {
            const saleItems = this.getSaleItems();
            const newItems = items.map(item => ({
                ...item,
                id: Date.now() + Math.random(),
                created_at: new Date().toISOString()
            }));
            saleItems.push(...newItems);
            return this.saveSaleItems(saleItems) ? newItems : null;
        } catch (error) {
            console.error('Error adding sale items to localStorage:', error);
            return null;
        }
    }

    // Utility methods
    searchProducts(query) {
        try {
            const products = this.getProducts();
            const searchTerm = query.toLowerCase();
            return products.filter(product => 
                product.name?.toLowerCase().includes(searchTerm) ||
                product.generic_name?.toLowerCase().includes(searchTerm) ||
                product.company?.toLowerCase().includes(searchTerm) ||
                product.barcode === query
            );
        } catch (error) {
            console.error('Error searching products in localStorage:', error);
            return [];
        }
    }

    getLowStockProducts(threshold = 10) {
        try {
            const products = this.getProducts();
            return products.filter(product => product.stock <= threshold);
        } catch (error) {
            console.error('Error getting low stock products from localStorage:', error);
            return [];
        }
    }

    getExpiringSoonProducts(days = 30) {
        try {
            const products = this.getProducts();
            const thresholdDate = new Date();
            thresholdDate.setDate(thresholdDate.getDate() + days);
            
            return products.filter(product => {
                if (!product.expiry_date) return false;
                const expiryDate = new Date(product.expiry_date);
                return expiryDate <= thresholdDate;
            });
        } catch (error) {
            console.error('Error getting expiring soon products from localStorage:', error);
            return [];
        }
    }

    // Dashboard data
    getDashboardData() {
        try {
            const sales = this.getSales();
            const products = this.getProducts();
            const today = new Date().toISOString().split('T')[0];
            
            const todaySales = sales.filter(sale => 
                sale.date?.startsWith(today)
            );
            
            const todayTotal = todaySales.reduce((sum, sale) => sum + (sale.net_amount || 0), 0);
            
            return {
                todaySales: todayTotal,
                todayInvoices: todaySales.length,
                lowStockCount: products.filter(p => p.stock <= 10).length,
                expiringSoonCount: this.getExpiringSoonProducts().length
            };
        } catch (error) {
            console.error('Error getting dashboard data from localStorage:', error);
            return {
                todaySales: 0,
                todayInvoices: 0,
                lowStockCount: 0,
                expiringSoonCount: 0
            };
        }
    }

    // Clear all data (for testing/reset)
    clearAllData() {
        try {
            localStorage.removeItem(this.prefix + 'products');
            localStorage.removeItem(this.prefix + 'sales');
            localStorage.removeItem(this.prefix + 'sale_items');
            return true;
        } catch (error) {
            console.error('Error clearing localStorage data:', error);
            return false;
        }
    }
}

// Export for use in renderer process
if (typeof window !== 'undefined') {
    window.LocalStorageDB = LocalStorageDB;
}

// Export for Node.js use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LocalStorageDB;
}
