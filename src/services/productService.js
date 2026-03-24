export class ProductService {
  static async getAllProducts() {
    try {
      const result = await window.electronAPI.products.getAll();
      return result.success ? result.data : [];
    } catch (error) {
      console.error('Error fetching products:', error);
      return [];
    }
  }

  static async getProductById(id) {
    try {
      const result = await window.electronAPI.products.getById(id);
      return result.success ? result.data : null;
    } catch (error) {
      console.error('Error fetching product:', error);
      return null;
    }
  }

  static async searchProducts(query) {
    try {
      const result = await window.electronAPI.products.search(query);
      return result.success ? result.data : [];
    } catch (error) {
      console.error('Error searching products:', error);
      return [];
    }
  }

  static async createProduct(productData) {
    try {
      const result = await window.electronAPI.products.create(productData);
      return result.success ? result.data : null;
    } catch (error) {
      console.error('Error creating product:', error);
      return null;
    }
  }

  static async updateProduct(id, productData) {
    try {
      const result = await window.electronAPI.products.update(id, productData);
      return result.success ? result.data : null;
    } catch (error) {
      console.error('Error updating product:', error);
      return null;
    }
  }

  static async deleteProduct(id) {
    try {
      const result = await window.electronAPI.products.delete(id);
      return result.success;
    } catch (error) {
      console.error('Error deleting product:', error);
      return false;
    }
  }

  static async importFromCSV(filePath) {
    try {
      const result = await window.electronAPI.products.importCSV(filePath);
      return result.success ? result.data : null;
    } catch (error) {
      console.error('Error importing CSV:', error);
      return null;
    }
  }

  static validateProductData(productData) {
    const errors = [];

    if (!productData.name || productData.name.trim() === '') {
      errors.push('Product name is required');
    }

    if (!productData.buy_price || productData.buy_price <= 0) {
      errors.push('Buy price must be greater than 0');
    }

    if (!productData.sell_price || productData.sell_price <= 0) {
      errors.push('Sell price must be greater than 0');
    }

    if (productData.sell_price < productData.buy_price) {
      errors.push('Sell price should be greater than or equal to buy price');
    }

    if (productData.stock < 0) {
      errors.push('Stock cannot be negative');
    }

    if (productData.expiry_date) {
      const expiryDate = new Date(productData.expiry_date);
      const today = new Date();
      if (expiryDate < today) {
        errors.push('Expiry date cannot be in the past');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static formatProductForDisplay(product) {
    return {
      ...product,
      buy_price: parseFloat(product.buy_price).toFixed(2),
      sell_price: parseFloat(product.sell_price).toFixed(2),
      total_value: (product.stock * product.sell_price).toFixed(2),
      profit_margin: ((product.sell_price - product.buy_price) / product.sell_price * 100).toFixed(1)
    };
  }
}
