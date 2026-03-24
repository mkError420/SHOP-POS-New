import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Package, BarChart3, Home, Menu, X } from 'lucide-react';
import { usePosStore } from '../store/posStore';

export const Navbar = () => {
  const location = useLocation();
  const { sidebarOpen, toggleSidebar, cart, getTotalItems } = usePosStore();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Home },
    { path: '/products', label: 'Products', icon: Package },
    { path: '/sales', label: 'Sales', icon: ShoppingCart },
    { path: '/reports', label: 'Reports', icon: BarChart3 },
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
            >
              {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            
            <div className="ml-4 flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">Pharmacy POS</h1>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {item.label}
                </Link>
              );
            })}
            
            {location.pathname === '/sales' && (
              <div className="flex items-center bg-primary-100 text-primary-700 px-3 py-2 rounded-md">
                <ShoppingCart className="h-4 w-4 mr-2" />
                <span className="text-sm font-medium">{getTotalItems()}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
