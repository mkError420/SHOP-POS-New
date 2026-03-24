const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Database operations
  products: {
    getAll: () => ipcRenderer.invoke('products:getAll'),
    getById: (id) => ipcRenderer.invoke('products:getById', id),
    create: (data) => ipcRenderer.invoke('products:create', data),
    update: (id, data) => ipcRenderer.invoke('products:update', id, data),
    delete: (id) => ipcRenderer.invoke('products:delete', id),
    search: (query) => ipcRenderer.invoke('products:search', query)
  },
  sales: {
    getAll: () => ipcRenderer.invoke('sales:getAll'),
    getById: (id) => ipcRenderer.invoke('sales:getById', id),
    create: (data) => ipcRenderer.invoke('sales:create', data),
    getDaily: (date) => ipcRenderer.invoke('sales:getDaily', date),
    getMonthly: (year, month) => ipcRenderer.invoke('sales:getMonthly', year, month)
  },
  inventory: {
    getLowStock: (threshold) => ipcRenderer.invoke('inventory:getLowStock', threshold),
    getExpiringSoon: (days) => ipcRenderer.invoke('inventory:getExpiringSoon', days),
    updateStock: (productId, quantity) => ipcRenderer.invoke('inventory:updateStock', productId, quantity)
  },
  reports: {
    getDashboardData: () => ipcRenderer.invoke('reports:getDashboardData'),
    getSalesReport: (startDate, endDate) => ipcRenderer.invoke('reports:getSalesReport', startDate, endDate),
    getInventoryReport: () => ipcRenderer.invoke('reports:getInventoryReport')
  },
  utils: {
    printInvoice: (html, options) => ipcRenderer.invoke('utils:printInvoice', { html, options }),
    exportToCSV: (data, filename) => ipcRenderer.invoke('utils:exportToCSV', data, filename)
  },
  app: {
    getVersion: () => ipcRenderer.invoke('app:getVersion'),
    quit: () => ipcRenderer.invoke('app:quit')
  }
});
