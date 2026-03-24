// Enhanced inventory service with localStorage fallback
class EnhancedInventoryService {
    static async getLowStock(threshold = 10) {
        try {
            const result = await window.electronAPI.inventory.getLowStock(threshold);
            if (result.success) {
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to get low stock from database, using localStorage fallback:', error);
        }
        
        // Fallback to localStorage
        try {
            const products = JSON.parse(localStorage.getItem('pharmacy_pos_products_cache') || '[]');
            return products.filter(product => product.stock <= threshold);
        } catch (error) {
            console.error('Error getting low stock from localStorage:', error);
            return [];
        }
    }

    static async getExpiringSoon(days = 30) {
        try {
            const result = await window.electronAPI.inventory.getExpiringSoon(days);
            if (result.success) {
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to get expiring soon from database, using localStorage fallback:', error);
        }
        
        // Fallback to localStorage
        try {
            const products = JSON.parse(localStorage.getItem('pharmacy_pos_products_cache') || '[]');
            const thresholdDate = new Date();
            thresholdDate.setDate(thresholdDate.getDate() + days);
            
            return products.filter(product => {
                if (!product.expiry_date) return false;
                const expiryDate = new Date(product.expiry_date);
                return expiryDate <= thresholdDate;
            });
        } catch (error) {
            console.error('Error getting expiring soon from localStorage:', error);
            return [];
        }
    }

    static async updateStock(productId, quantity) {
        try {
            const result = await window.electronAPI.inventory.updateStock(productId, quantity);
            if (result.success) {
                // Refresh cache
                const products = JSON.parse(localStorage.getItem('pharmacy_pos_products_cache') || '[]');
                const index = products.findIndex(p => p.id == productId);
                if (index !== -1) {
                    products[index].stock = quantity;
                    localStorage.setItem('pharmacy_pos_products_cache', JSON.stringify(products));
                }
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to update stock in database, using localStorage fallback:', error);
            
            // Fallback to localStorage
            try {
                const products = JSON.parse(localStorage.getItem('pharmacy_pos_products_cache') || '[]');
                const index = products.findIndex(p => p.id == productId);
                if (index !== -1) {
                    products[index].stock = quantity;
                    localStorage.setItem('pharmacy_pos_products_cache', JSON.stringify(products));
                    return { changes: 1 };
                }
            } catch (localStorageError) {
                console.error('Error updating stock in localStorage:', localStorageError);
            }
        }
        return null;
    }
}

export { EnhancedInventoryService as InventoryService };
