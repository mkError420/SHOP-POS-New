import React, { useEffect, useState } from 'react';
import { DollarSign, ShoppingCart, Package, AlertTriangle, TrendingUp, Calendar } from 'lucide-react';
import { useAlertStore } from '../store/alertStore';

export const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    todaySales: 0,
    todayInvoices: 0,
    lowStockCount: 0,
    expiringSoonCount: 0
  });
  const [loading, setLoading] = useState(true);
  const { error } = useAlertStore();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const result = await window.electronAPI.reports.getDashboardData();
      
      if (result.success) {
        setDashboardData(result.data);
      } else {
        error('Failed to load dashboard data');
      }
    } catch (err) {
      error('Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      title: 'Today\'s Sales',
      value: `$${dashboardData.todaySales.toFixed(2)}`,
      icon: DollarSign,
      color: 'bg-green-100 text-green-600',
      change: '+12.5%',
      changeType: 'positive'
    },
    {
      title: 'Today\'s Invoices',
      value: dashboardData.todayInvoices.toString(),
      icon: ShoppingCart,
      color: 'bg-blue-100 text-blue-600',
      change: '+8.2%',
      changeType: 'positive'
    },
    {
      title: 'Low Stock Items',
      value: dashboardData.lowStockCount.toString(),
      icon: Package,
      color: 'bg-yellow-100 text-yellow-600',
      change: '-2.1%',
      changeType: 'negative'
    },
    {
      title: 'Expiring Soon',
      value: dashboardData.expiringSoonCount.toString(),
      icon: AlertTriangle,
      color: 'bg-red-100 text-red-600',
      change: '+1',
      changeType: 'neutral'
    }
  ];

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
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Calendar className="h-4 w-4" />
          <span>{new Date().toLocaleDateString()}</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <TrendingUp className="h-4 w-4 mr-1" />
                <span className={
                  stat.changeType === 'positive' ? 'text-green-600' :
                  stat.changeType === 'negative' ? 'text-red-600' :
                  'text-gray-600'
                }>
                  {stat.change} from yesterday
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Quick Actions</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
              <Package className="h-5 w-5 mr-2" />
              Add New Product
            </button>
            <button className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
              <ShoppingCart className="h-5 w-5 mr-2" />
              New Sale
            </button>
            <button className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
              <DollarSign className="h-5 w-5 mr-2" />
              View Reports
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Recent Activity</h2>
        </div>
        <div className="p-6">
          <div className="text-center text-gray-500 py-8">
            <p>No recent activity to display</p>
          </div>
        </div>
      </div>
    </div>
  );
};
