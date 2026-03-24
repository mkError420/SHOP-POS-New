import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { Sales } from './pages/Sales';
import { Reports } from './pages/Reports';
import { Customers } from './pages/Customers';
import { Settings } from './pages/Settings';
import { NotFound } from './pages/NotFound';
import { AlertBox } from './components/AlertBox';
import { useAlertStore } from './store/alertStore';

function App() {
  const { alerts } = useAlertStore();

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/products" element={<Products />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
        
        {/* Alert notifications */}
        <div className="fixed top-4 right-4 z-50 space-y-2">
          {alerts.map((alert) => (
            <AlertBox
              key={alert.id}
              type={alert.type}
              message={alert.message}
              onClose={() => useAlertStore.getState().removeAlert(alert.id)}
            />
          ))}
        </div>
      </div>
    </Router>
  );
}

export default App;
