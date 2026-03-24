export class InventoryService {
  static async getLowStockProducts(threshold = 10) {
    try {
      const result = await window.electronAPI.inventory.getLowStock(threshold);
      return result.success ? result.data : [];
    } catch (error) {
      console.error('Error fetching low stock products:', error);
      return [];
    }
  }

  static async getExpiringSoonProducts(days = 30) {
    try {
      const result = await window.electronAPI.inventory.getExpiringSoon(days);
      return result.success ? result.data : [];
    } catch (error) {
      console.error('Error fetching expiring products:', error);
      return [];
    }
  }

  static async updateStock(productId, quantity) {
    try {
      const result = await window.electronAPI.inventory.updateStock(productId, quantity);
      return result.success;
    } catch (error) {
      console.error('Error updating stock:', error);
      return false;
    }
  }

  static async getInventoryReport() {
    try {
      const result = await window.electronAPI.reports.getInventoryReport();
      return result.success ? result.data : null;
    } catch (error) {
      console.error('Error fetching inventory report:', error);
      return null;
    }
  }

  static checkStockLevels(products) {
    const warnings = [];
    const critical = [];

    products.forEach(product => {
      if (product.stock <= 5) {
        critical.push({
          ...product,
          level: 'critical',
          message: `Critical: ${product.name} has only ${product.stock} units left`
        });
      } else if (product.stock <= 10) {
        warnings.push({
          ...product,
          level: 'warning',
          message: `Low stock: ${product.name} has ${product.stock} units left`
        });
      }
    });

    return { warnings, critical };
  }

  static checkExpiryDates(products, daysThreshold = 30) {
    const today = new Date();
    const thresholdDate = new Date(today.getTime() + (daysThreshold * 24 * 60 * 60 * 1000));
    const expiring = [];

    products.forEach(product => {
      if (product.expiry_date) {
        const expiryDate = new Date(product.expiry_date);
        const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysUntilExpiry <= 0) {
          expiring.push({
            ...product,
            level: 'expired',
            message: `Expired: ${product.name} expired on ${product.expiry_date}`
          });
        } else if (daysUntilExpiry <= daysThreshold) {
          expiring.push({
            ...product,
            level: 'expiring',
            daysUntilExpiry,
            message: `Expiring soon: ${product.name} expires in ${daysUntilExpiry} days`
          });
        }
      }
    });

    return expiring;
  }

  static calculateInventoryValue(products) {
    return products.reduce((total, product) => {
      return total + (product.stock * product.buy_price);
    }, 0);
  }

  static calculatePotentialRevenue(products) {
    return products.reduce((total, product) => {
      return total + (product.stock * product.sell_price);
    }, 0);
  }
}
