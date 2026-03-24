import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Calendar, Download, FileText, AlertTriangle, Package } from 'lucide-react';
import { SalesService } from '../services/salesService';
import { InventoryService } from '../services/inventoryService';
import { DateUtils } from '../utils/dateUtils';
import { InvoiceTable } from '../components/InvoiceTable';

export const Reports = () => {
  const [reportData, setReportData] = useState({
    sales: [],
    lowStockProducts: [],
    expiringProducts: [],
    stats: {
      totalSales: 0,
      totalInvoices: 0,
      averageSale: 0,
      totalDiscount: 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('today');

  useEffect(() => {
    loadReportData();
  }, [selectedPeriod]);

  const loadReportData = async () => {
    try {
      setLoading(true);
      
      // Load sales data
      const sales = await SalesService.getAllSales();
      
      // Load inventory alerts
      const [lowStockProducts, expiringProducts] = await Promise.all([
        InventoryService.getLowStockProducts(10),
        InventoryService.getExpiringSoonProducts(30)
      ]);
      
      // Calculate stats
      const stats = SalesService.calculateSalesStats(sales);
      
      setReportData({
        sales,
        lowStockProducts,
        expiringProducts,
        stats
      });
    } catch (err) {
      console.error('Failed to load report data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewInvoice = async (invoiceId) => {
    try {
      const invoice = await SalesService.getSaleById(invoiceId);
      if (invoice) {
        // TODO: Show invoice details modal
        console.log('Viewing invoice:', invoice);
      }
    } catch (error) {
      console.error('Error fetching invoice:', error);
    }
  };

  const handleExport = async (type) => {
    try {
      let data, filename;
      
      if (type === 'sales') {
        data = filteredSales;
        filename = `sales-report-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.csv`;
      }
      
      if (data && data.length > 0) {
        const result = await window.electronAPI.utils.exportToCSV(data, filename);
        if (result.success) {
          console.log('Export successful');
        }
      }
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  const getFilteredSales = () => {
    const now = new Date();
    let startDate;
    
    switch (selectedPeriod) {
      case 'today':
        startDate = DateUtils.getStartOfDay(now);
        break;
      case 'week':
        startDate = DateUtils.getStartOfWeek(now);
        break;
      case 'month':
        startDate = DateUtils.getStartOfMonth(now);
        break;
      case 'year':
        startDate = DateUtils.getStartOfYear(now);
        break;
      default:
        startDate = DateUtils.getStartOfDay(now);
    }
    
    return reportData.sales.filter(sale => 
      new Date(sale.date) >= startDate
    );
  };

  const filteredSales = getFilteredSales();
  const filteredStats = SalesService.calculateSalesStats(filteredSales);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Reports</h1>
        <div className="flex items-center space-x-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
          <button
            onClick={() => handleExport('sales')}
            className="flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-semibold text-gray-900">
                ${filteredStats.totalSales.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <FileText className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Invoices</p>
              <p className="text-2xl font-semibold text-gray-900">
                {filteredStats.totalInvoices}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <BarChart3 className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Average Sale</p>
              <p className="text-2xl font-semibold text-gray-900">
                ${filteredStats.averageSale.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Package className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
              <p className="text-2xl font-semibold text-gray-900">
                {reportData.lowStockProducts.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Alert */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <Package className="h-5 w-5 mr-2 text-yellow-600" />
              Low Stock Alert
            </h2>
          </div>
          <div className="p-6">
            {reportData.lowStockProducts.length === 0 ? (
              <div className="text-center py-8">
                <Package className="mx-auto h-12 w-12 text-green-400" />
                <p className="mt-2 text-sm text-gray-500">All products are well stocked</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {reportData.lowStockProducts.slice(0, 10).map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{product.name}</p>
                      <p className="text-xs text-gray-500">{product.company}</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                        {product.stock} left
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Expiring Products Alert */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2 text-red-600" />
              Expiring Soon
            </h2>
          </div>
          <div className="p-6">
            {reportData.expiringProducts.length === 0 ? (
              <div className="text-center py-8">
                <AlertTriangle className="mx-auto h-12 w-12 text-green-400" />
                <p className="mt-2 text-sm text-gray-500">No products expiring soon</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {reportData.expiringProducts.slice(0, 10).map((product) => {
                  const daysUntil = DateUtils.getDaysUntilExpiry(product.expiry_date);
                  const isExpired = daysUntil <= 0;
                  
                  return (
                    <div key={product.id} className={`flex items-center justify-between p-3 rounded-lg ${
                      isExpired ? 'bg-red-50' : 'bg-yellow-50'
                    }`}>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{product.name}</p>
                        <p className="text-xs text-gray-500">Expires: {DateUtils.formatDate(product.expiry_date)}</p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          isExpired ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {isExpired ? 'Expired' : `${daysUntil} days`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sales Invoices Table */}
      <InvoiceTable 
        invoices={filteredSales} 
        onViewInvoice={handleViewInvoice}
      />
    </div>
  );
};
