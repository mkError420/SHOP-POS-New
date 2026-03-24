// Enhanced reports service with localStorage fallback
class EnhancedReportsService {
    static async getDashboardData() {
        try {
            const result = await window.electronAPI.reports.getDashboardData();
            if (result.success) {
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to get dashboard data from database, using localStorage fallback:', error);
        }
        
        // Fallback to localStorage
        try {
            const sales = JSON.parse(localStorage.getItem('pharmacy_pos_sales_cache') || '[]');
            const products = JSON.parse(localStorage.getItem('pharmacy_pos_products_cache') || '[]');
            const today = new Date().toISOString().split('T')[0];
            
            const todaySales = sales.filter(sale => sale.date?.startsWith(today));
            const todayTotal = todaySales.reduce((sum, sale) => sum + (sale.net_amount || 0), 0);
            
            return {
                todaySales: todayTotal,
                todayInvoices: todaySales.length,
                lowStockCount: products.filter(p => p.stock <= 10).length,
                expiringSoonCount: this.getExpiringSoonCount(products)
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

    static async getSalesReport(startDate, endDate) {
        try {
            const result = await window.electronAPI.reports.getSalesReport(startDate, endDate);
            if (result.success) {
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to get sales report from database, using localStorage fallback:', error);
        }
        
        // Fallback to localStorage
        try {
            const sales = JSON.parse(localStorage.getItem('pharmacy_pos_sales_cache') || '[]');
            return sales.filter(sale => {
                if (!sale.date) return false;
                const saleDate = sale.date.split('T')[0];
                return saleDate >= startDate && saleDate <= endDate;
            });
        } catch (error) {
            console.error('Error getting sales report from localStorage:', error);
            return [];
        }
    }

    static async getInventoryReport() {
        try {
            const result = await window.electronAPI.reports.getInventoryReport();
            if (result.success) {
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to get inventory report from database, using localStorage fallback:', error);
        }
        
        // Fallback to localStorage
        try {
            const products = JSON.parse(localStorage.getItem('pharmacy_pos_products_cache') || '[]');
            const totalValue = products.reduce((sum, product) => sum + (product.stock * product.buy_price), 0);
            const totalRevenue = products.reduce((sum, product) => sum + (product.stock * product.sell_price), 0);
            
            return {
                products,
                totalValue,
                totalRevenue,
                totalProducts: products.length
            };
        } catch (error) {
            console.error('Error getting inventory report from localStorage:', error);
            return {
                products: [],
                totalValue: 0,
                totalRevenue: 0,
                totalProducts: 0
            };
        }
    }

    static getExpiringSoonCount(products) {
        const thresholdDate = new Date();
        thresholdDate.setDate(thresholdDate.getDate() + 30);
        
        return products.filter(product => {
            if (!product.expiry_date) return false;
            const expiryDate = new Date(product.expiry_date);
            return expiryDate <= thresholdDate;
        }).length;
    }
}

export { EnhancedReportsService as ReportsService };
