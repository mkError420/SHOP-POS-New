import { DateUtils } from './dateUtils.js';

export class InvoicePrinter {
  static generateInvoiceHTML(saleData, pharmacyInfo = {}) {
    const { sale, items } = saleData;
    const invoiceNumber = this.generateInvoiceNumber(sale.id);
    const date = DateUtils.formatDate(sale.date, 'datetime');
    
    const defaultPharmacyInfo = {
      name: 'Pharmacy POS',
      address: '123 Main Street, City, State 12345',
      phone: '+1 (555) 123-4567',
      email: 'info@pharmacy.com'
    };

    const pharmacy = { ...defaultPharmacyInfo, ...pharmacyInfo };

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Invoice ${invoiceNumber}</title>
        <style>
          @page {
            size: 80mm 200mm;
            margin: 5mm;
          }
          
          body {
            font-family: 'Courier New', monospace;
            font-size: 12px;
            margin: 0;
            padding: 10px;
            line-height: 1.4;
          }
          
          .header {
            text-align: center;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
            margin-bottom: 15px;
          }
          
          .pharmacy-name {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          
          .pharmacy-info {
            font-size: 10px;
            margin-bottom: 3px;
          }
          
          .invoice-info {
            margin: 15px 0;
            border: 1px solid #000;
            padding: 8px;
          }
          
          .invoice-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 3px;
          }
          
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
          }
          
          .items-table th,
          .items-table td {
            border: 1px solid #000;
            padding: 4px;
            text-align: left;
            font-size: 10px;
          }
          
          .items-table th {
            background-color: #f0f0f0;
            font-weight: bold;
          }
          
          .items-table .text-right {
            text-align: right;
          }
          
          .totals {
            margin-top: 15px;
            border-top: 1px solid #000;
            padding-top: 10px;
          }
          
          .total-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 3px;
          }
          
          .total-row.grand-total {
            font-weight: bold;
            font-size: 14px;
            border-top: 1px solid #000;
            padding-top: 5px;
            margin-top: 8px;
          }
          
          .footer {
            margin-top: 20px;
            text-align: center;
            border-top: 1px solid #000;
            padding-top: 10px;
            font-size: 10px;
          }
          
          .thank-you {
            font-weight: bold;
            margin-bottom: 5px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="pharmacy-name">${pharmacy.name}</div>
          <div class="pharmacy-info">${pharmacy.address}</div>
          <div class="pharmacy-info">Phone: ${pharmacy.phone}</div>
          <div class="pharmacy-info">Email: ${pharmacy.email}</div>
        </div>

        <div class="invoice-info">
          <div class="invoice-row">
            <span><strong>Invoice #:</strong> ${invoiceNumber}</span>
            <span><strong>Date:</strong> ${date}</span>
          </div>
        </div>

        <table class="items-table">
          <thead>
            <tr>
              <th width="40%">Item</th>
              <th width="15%" class="text-right">Qty</th>
              <th width="20%" class="text-right">Price</th>
              <th width="25%" class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => `
              <tr>
                <td>${item.product_name}</td>
                <td class="text-right">${item.quantity}</td>
                <td class="text-right">$${parseFloat(item.price).toFixed(2)}</td>
                <td class="text-right">$${parseFloat(item.total).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="totals">
          <div class="total-row">
            <span>Subtotal:</span>
            <span>$${parseFloat(sale.total_amount).toFixed(2)}</span>
          </div>
          <div class="total-row">
            <span>Discount:</span>
            <span>-$${parseFloat(sale.discount || 0).toFixed(2)}</span>
          </div>
          <div class="total-row grand-total">
            <span>Total:</span>
            <span>$${parseFloat(sale.net_amount).toFixed(2)}</span>
          </div>
        </div>

        <div class="footer">
          <div class="thank-you">Thank you for your purchase!</div>
          <div>Please come again</div>
          <div style="margin-top: 10px;">*** This is a computer-generated invoice ***</div>
        </div>
      </body>
      </html>
    `;
  }

  static generateInvoiceNumber(saleId) {
    return `INV-${String(saleId).padStart(6, '0')}`;
  }

  async printInvoice(saleData, pharmacyInfo = {}) {
    try {
      const invoiceHTML = this.generateInvoiceHTML(saleData, pharmacyInfo);
      
      // Create a new window for printing
      const printWindow = window.open('', '_blank');
      
      if (!printWindow) {
        throw new Error('Failed to open print window. Please allow pop-ups for this site.');
      }

      printWindow.document.write(invoiceHTML);
      printWindow.document.close();
      
      // Wait for the content to load before printing
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 500);
      };

      return true;
    } catch (error) {
      console.error('Error printing invoice:', error);
      throw error;
    }
  }

  async printInvoiceElectron(saleData, pharmacyInfo = {}) {
    try {
      // Use Electron's print API if available
      if (window.electronAPI && window.electronAPI.utils && window.electronAPI.utils.printInvoice) {
        const invoiceHTML = this.generateInvoiceHTML(saleData, pharmacyInfo);
        const result = await window.electronAPI.utils.printInvoice({
          html: invoiceHTML,
          options: {
            silent: false,
            printBackground: true,
            deviceName: ''
          }
        });
        return result.success;
      } else {
        // Fallback to browser printing
        return await this.printInvoice(saleData, pharmacyInfo);
      }
    } catch (error) {
      console.error('Error printing invoice with Electron:', error);
      throw error;
    }
  }

  static downloadInvoicePDF(saleData, pharmacyInfo = {}) {
    const invoiceHTML = this.generateInvoiceHTML(saleData, pharmacyInfo);
    const blob = new Blob([invoiceHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `invoice-${this.generateInvoiceNumber(saleData.sale.id)}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  }

  static generateReceiptSummary(cart, discount = 0) {
    const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
    const total = subtotal - discount;
    
    return {
      items: cart.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.sell_price,
        total: item.total
      })),
      subtotal,
      discount,
      total,
      itemCount: cart.reduce((sum, item) => sum + item.quantity, 0)
    };
  }

  static formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }
}
