const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    // Product operations
    products: {
        getAll: () => ipcRenderer.invoke('products:getAll'),
        getById: (id) => ipcRenderer.invoke('products:getById', id),
        search: (query) => ipcRenderer.invoke('products:search', query),
        create: (product) => ipcRenderer.invoke('products:create', product),
        update: (id, product) => ipcRenderer.invoke('products:update', id, product),
        delete: (id) => ipcRenderer.invoke('products:delete', id),
        importCSV: (filePath) => ipcRenderer.invoke('products:importCSV', filePath)
    },
    
    // Sales operations
    sales: {
        getAll: () => ipcRenderer.invoke('sales:getAll'),
        getById: (id) => ipcRenderer.invoke('sales:getById', id),
        create: (sale) => ipcRenderer.invoke('sales:create', sale),
        getDailySales: (date) => ipcRenderer.invoke('sales:getDailySales', date),
        getMonthlySales: (year, month) => ipcRenderer.invoke('sales:getMonthlySales', year, month)
    },
    
    // Inventory operations
    inventory: {
        getLowStock: (threshold) => ipcRenderer.invoke('inventory:getLowStock', threshold),
        getExpiringSoon: (days) => ipcRenderer.invoke('inventory:getExpiringSoon', days),
        updateStock: (productId, quantity) => ipcRenderer.invoke('inventory:updateStock', productId, quantity)
    },
    
    // Reports operations
    reports: {
        getSalesReport: (startDate, endDate) => ipcRenderer.invoke('reports:getSalesReport', startDate, endDate),
        getInventoryReport: () => ipcRenderer.invoke('reports:getInventoryReport'),
        getDashboardData: () => ipcRenderer.invoke('reports:getDashboardData')
    },
    
    // Utility operations
    utils: {
        selectFile: () => ipcRenderer.invoke('utils:selectFile'),
        printInvoice: (invoiceData) => ipcRenderer.invoke('utils:printInvoice', invoiceData),
        exportToCSV: (data, filename) => ipcRenderer.invoke('utils:exportToCSV', data, filename)
    },
    
    // App operations
    app: {
        getVersion: () => ipcRenderer.invoke('app:getVersion'),
        quit: () => ipcRenderer.invoke('app:quit')
    }
});

// Handle errors
window.addEventListener('error', (event) => {
    console.error('Renderer process error:', event.error);
});

// Handle unhandled rejections
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});
