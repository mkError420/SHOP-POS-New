export class SalesService {
  static async getAllSales() {
    try {
      const result = await window.electronAPI.sales.getAll();
      return result.success ? result.data : [];
    } catch (error) {
      console.error('Error fetching sales:', error);
      return [];
    }
  }

  static async getSaleById(id) {
    try {
      const result = await window.electronAPI.sales.getById(id);
      return result.success ? result.data : null;
    } catch (error) {
      console.error('Error fetching sale:', error);
      return null;
    }
  }

  static async createSale(saleData) {
    try {
      const result = await window.electronAPI.sales.create(saleData);
      return result.success ? result.data : null;
    } catch (error) {
      console.error('Error creating sale:', error);
      return null;
    }
  }

  static async getDailySales(date) {
    try {
      const result = await window.electronAPI.sales.getDailySales(date);
      return result.success ? result.data : [];
    } catch (error) {
      console.error('Error fetching daily sales:', error);
      return [];
    }
  }

  static async getMonthlySales(year, month) {
    try {
      const result = await window.electronAPI.sales.getMonthlySales(year, month);
      return result.success ? result.data : [];
    } catch (error) {
      console.error('Error fetching monthly sales:', error);
      return [];
    }
  }

  static validateSaleData(saleData) {
    const errors = [];

    if (!saleData.items || saleData.items.length === 0) {
      errors.push('Sale must have at least one item');
    }

    if (saleData.total_amount <= 0) {
      errors.push('Total amount must be greater than 0');
    }

    if (saleData.discount < 0) {
      errors.push('Discount cannot be negative');
    }

    if (saleData.net_amount < 0) {
      errors.push('Net amount cannot be negative');
    }

    if (saleData.net_amount > saleData.total_amount) {
      errors.push('Net amount cannot be greater than total amount');
    }

    // Validate each item
    if (saleData.items) {
      saleData.items.forEach((item, index) => {
        if (!item.product_id) {
          errors.push(`Item ${index + 1}: Product ID is required`);
        }
        if (!item.quantity || item.quantity <= 0) {
          errors.push(`Item ${index + 1}: Quantity must be greater than 0`);
        }
        if (!item.price || item.price <= 0) {
          errors.push(`Item ${index + 1}: Price must be greater than 0`);
        }
        if (!item.total || item.total <= 0) {
          errors.push(`Item ${index + 1}: Total must be greater than 0`);
        }
        if (item.total !== item.quantity * item.price) {
          errors.push(`Item ${index + 1}: Total calculation is incorrect`);
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static calculateSaleTotals(items, discount = 0) {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const netAmount = Math.max(0, subtotal - discount);
    
    return {
      subtotal,
      discount,
      netAmount
    };
  }

  static formatSaleForDisplay(sale) {
    return {
      ...sale,
      total_amount: parseFloat(sale.total_amount).toFixed(2),
      discount: parseFloat(sale.discount || 0).toFixed(2),
      net_amount: parseFloat(sale.net_amount).toFixed(2),
      date: new Date(sale.date).toLocaleString(),
      items: sale.items ? sale.items.map(item => ({
        ...item,
        price: parseFloat(item.price).toFixed(2),
        total: parseFloat(item.total).toFixed(2)
      })) : []
    };
  }

  static generateInvoiceNumber(saleId) {
    return `INV-${String(saleId).padStart(6, '0')}`;
  }

  static calculateSalesStats(sales) {
    if (!sales || sales.length === 0) {
      return {
        totalSales: 0,
        totalInvoices: 0,
        averageSale: 0,
        totalDiscount: 0
      };
    }

    const totalSales = sales.reduce((sum, sale) => sum + parseFloat(sale.net_amount), 0);
    const totalInvoices = sales.length;
    const averageSale = totalSales / totalInvoices;
    const totalDiscount = sales.reduce((sum, sale) => sum + parseFloat(sale.discount || 0), 0);

    return {
      totalSales,
      totalInvoices,
      averageSale,
      totalDiscount
    };
  }
}
