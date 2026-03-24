// Enhanced service with localStorage fallback
import { ProductService as OriginalProductService } from './productService.js';

class EnhancedProductService extends OriginalProductService {
    static async getAllProducts() {
        try {
            const result = await window.electronAPI.products.getAll();
            if (result.success) {
                // Cache to localStorage
                localStorage.setItem('pharmacy_pos_products_cache', JSON.stringify(result.data));
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to get products from database, using localStorage fallback:', error);
        }
        
        // Fallback to localStorage
        try {
            const cached = localStorage.getItem('pharmacy_pos_products_cache');
            return cached ? JSON.parse(cached) : [];
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return [];
        }
    }

    static async createProduct(productData) {
        try {
            const result = await window.electronAPI.products.create(productData);
            if (result.success) {
                // Refresh cache
                await this.getAllProducts();
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to create product in database, using localStorage fallback:', error);
            
            // Fallback to localStorage
            try {
                const products = JSON.parse(localStorage.getItem('pharmacy_pos_products_cache') || '[]');
                const newProduct = {
                    ...productData,
                    id: Date.now(),
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                };
                products.push(newProduct);
                localStorage.setItem('pharmacy_pos_products_cache', JSON.stringify(products));
                return newProduct;
            } catch (localStorageError) {
                console.error('Error saving to localStorage:', localStorageError);
                return null;
            }
        }
        return null;
    }

    static async updateProduct(id, productData) {
        try {
            const result = await window.electronAPI.products.update(id, productData);
            if (result.success) {
                // Refresh cache
                await this.getAllProducts();
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to update product in database, using localStorage fallback:', error);
            
            // Fallback to localStorage
            try {
                const products = JSON.parse(localStorage.getItem('pharmacy_pos_products_cache') || '[]');
                const index = products.findIndex(p => p.id == id);
                if (index !== -1) {
                    products[index] = {
                        ...products[index],
                        ...productData,
                        updated_at: new Date().toISOString()
                    };
                    localStorage.setItem('pharmacy_pos_products_cache', JSON.stringify(products));
                    return products[index];
                }
            } catch (localStorageError) {
                console.error('Error updating localStorage:', localStorageError);
            }
        }
        return null;
    }

    static async deleteProduct(id) {
        try {
            const result = await window.electronAPI.products.delete(id);
            if (result.success) {
                // Refresh cache
                await this.getAllProducts();
                return true;
            }
        } catch (error) {
            console.warn('Failed to delete product from database, using localStorage fallback:', error);
            
            // Fallback to localStorage
            try {
                const products = JSON.parse(localStorage.getItem('pharmacy_pos_products_cache') || '[]');
                const filteredProducts = products.filter(p => p.id != id);
                localStorage.setItem('pharmacy_pos_products_cache', JSON.stringify(filteredProducts));
                return true;
            } catch (localStorageError) {
                console.error('Error deleting from localStorage:', localStorageError);
            }
        }
        return false;
    }

    static async searchProducts(query) {
        try {
            const result = await window.electronAPI.products.search(query);
            if (result.success) {
                return result.data;
            }
        } catch (error) {
            console.warn('Failed to search products in database, using localStorage fallback:', error);
        }
        
        // Fallback to localStorage search
        try {
            const products = JSON.parse(localStorage.getItem('pharmacy_pos_products_cache') || '[]');
            const searchTerm = query.toLowerCase();
            return products.filter(product => 
                product.name?.toLowerCase().includes(searchTerm) ||
                product.generic_name?.toLowerCase().includes(searchTerm) ||
                product.company?.toLowerCase().includes(searchTerm) ||
                product.barcode === query
            );
        } catch (error) {
            console.error('Error searching localStorage:', error);
            return [];
        }
    }
}

export { EnhancedProductService as ProductService };
