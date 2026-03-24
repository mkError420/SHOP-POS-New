import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Database, Printer, Shield, Bell, Palette, Globe } from 'lucide-react';
import { useAlertStore } from '../store/alertStore';

export const Settings = () => {
  const [settings, setSettings] = useState({
    pharmacy: {
      name: 'My Pharmacy',
      address: '123 Main St, City, State',
      phone: '+1234567890',
      email: 'contact@pharmacy.com'
    },
    database: {
      autoBackup: true,
      backupInterval: 'daily',
      backupLocation: './backups'
    },
    printing: {
      defaultPrinter: 'system-default',
      paperSize: 'A4',
      printHeader: true,
      printFooter: true
    },
    notifications: {
      lowStockAlerts: true,
      expiryAlerts: true,
      salesReports: true,
      systemUpdates: false
    },
    appearance: {
      theme: 'light',
      primaryColor: '#3b82f6',
      sidebarCollapsed: false
    }
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('pharmacy');
  const { success, error } = useAlertStore();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      // Load settings from localStorage or database
      const savedSettings = localStorage.getItem('pharmacy_pos_settings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
    } catch (err) {
      error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setLoading(true);
      localStorage.setItem('pharmacy_pos_settings', JSON.stringify(settings));
      success('Settings saved successfully');
    } catch (err) {
      error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const tabs = [
    { id: 'pharmacy', label: 'Pharmacy Info', icon: Globe },
    { id: 'database', label: 'Database', icon: Database },
    { id: 'printing', label: 'Printing', icon: Printer },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'security', label: 'Security', icon: Shield }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
        <button
          onClick={saveSettings}
          disabled={loading}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'pharmacy' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Pharmacy Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Pharmacy Name</label>
                  <input
                    type="text"
                    value={settings.pharmacy.name}
                    onChange={(e) => updateSetting('pharmacy', 'name', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    value={settings.pharmacy.email}
                    onChange={(e) => updateSetting('pharmacy', 'email', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <input
                    type="tel"
                    value={settings.pharmacy.phone}
                    onChange={(e) => updateSetting('pharmacy', 'phone', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Address</label>
                  <input
                    type="text"
                    value={settings.pharmacy.address}
                    onChange={(e) => updateSetting('pharmacy', 'address', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'database' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Database Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Auto Backup</h4>
                    <p className="text-sm text-gray-500">Automatically backup database data</p>
                  </div>
                  <button
                    onClick={() => updateSetting('database', 'autoBackup', !settings.database.autoBackup)}
                    className={`relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                      settings.database.autoBackup ? 'bg-primary-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 ${
                        settings.database.autoBackup ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Backup Interval</label>
                  <select
                    value={settings.database.backupInterval}
                    onChange={(e) => updateSetting('database', 'backupInterval', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="hourly">Hourly</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Backup Location</label>
                  <input
                    type="text"
                    value={settings.database.backupLocation}
                    onChange={(e) => updateSetting('database', 'backupLocation', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'printing' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Printing Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Default Printer</label>
                  <select
                    value={settings.printing.defaultPrinter}
                    onChange={(e) => updateSetting('printing', 'defaultPrinter', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="system-default">System Default</option>
                    <option value="thermal">Thermal Printer</option>
                    <option value="laser">Laser Printer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Paper Size</label>
                  <select
                    value={settings.printing.paperSize}
                    onChange={(e) => updateSetting('printing', 'paperSize', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="A4">A4</option>
                    <option value="Letter">Letter</option>
                    <option value="Thermal">Thermal (80mm)</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="printHeader"
                      checked={settings.printing.printHeader}
                      onChange={(e) => updateSetting('printing', 'printHeader', e.target.checked)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label htmlFor="printHeader" className="ml-2 block text-sm text-gray-900">
                      Print Header on Invoices
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="printFooter"
                      checked={settings.printing.printFooter}
                      onChange={(e) => updateSetting('printing', 'printFooter', e.target.checked)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label htmlFor="printFooter" className="ml-2 block text-sm text-gray-900">
                      Print Footer on Invoices
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Notification Preferences</h3>
              <div className="space-y-4">
                {[
                  { key: 'lowStockAlerts', label: 'Low Stock Alerts', desc: 'Get notified when products are running low' },
                  { key: 'expiryAlerts', label: 'Expiry Alerts', desc: 'Get notified about products nearing expiry' },
                  { key: 'salesReports', label: 'Sales Reports', desc: 'Daily/weekly sales summary reports' },
                  { key: 'systemUpdates', label: 'System Updates', desc: 'Notifications about system updates and maintenance' }
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">{label}</h4>
                      <p className="text-sm text-gray-500">{desc}</p>
                    </div>
                    <button
                      onClick={() => updateSetting('notifications', key, !settings.notifications[key])}
                      className={`relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                        settings.notifications[key] ? 'bg-primary-600' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 ${
                          settings.notifications[key] ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Appearance Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Theme</label>
                  <select
                    value={settings.appearance.theme}
                    onChange={(e) => updateSetting('appearance', 'theme', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="auto">Auto (System)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Primary Color</label>
                  <div className="mt-1 flex items-center space-x-3">
                    <input
                      type="color"
                      value={settings.appearance.primaryColor}
                      onChange={(e) => updateSetting('appearance', 'primaryColor', e.target.value)}
                      className="h-10 w-20 border border-gray-300 rounded"
                    />
                    <span className="text-sm text-gray-500">{settings.appearance.primaryColor}</span>
                  </div>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="sidebarCollapsed"
                    checked={settings.appearance.sidebarCollapsed}
                    onChange={(e) => updateSetting('appearance', 'sidebarCollapsed', e.target.checked)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label htmlFor="sidebarCollapsed" className="ml-2 block text-sm text-gray-900">
                    Collapse Sidebar by Default
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Security Settings</h3>
              <div className="text-center py-12">
                <Shield className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Security Features</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Advanced security features like user authentication and role-based access will be available in a future update.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
