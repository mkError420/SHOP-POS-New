import React from 'react';
import { Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import { usePosStore } from '../store/posStore';

export const InvoiceCart = () => {
  const { cart, updateQuantity, removeFromCart, getSubtotal } = usePosStore();
  
  const subtotal = getSubtotal();

  if (cart.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900 flex items-center">
            <ShoppingCart className="h-5 w-5 mr-2" />
            Shopping Cart
          </h2>
        </div>
        <div className="p-6">
          <div className="text-center py-12">
            <ShoppingCart className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Cart is empty</h3>
            <p className="mt-1 text-sm text-gray-500">Add products to get started</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-medium text-gray-900 flex items-center">
          <ShoppingCart className="h-5 w-5 mr-2" />
          Shopping Cart ({cart.length} items)
        </h2>
      </div>
      <div className="p-6">
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {cart.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                <p className="text-sm text-gray-500">${item.sell_price} each</p>
                {item.stock <= 5 && (
                  <p className="text-xs text-red-600">Low stock warning</p>
                )}
              </div>
              
              <div className="flex items-center space-x-2 mx-4">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded"
                  disabled={item.quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-medium text-sm">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded"
                  disabled={item.quantity >= item.stock}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              
              <div className="text-right min-w-0">
                <p className="font-medium text-gray-900">${item.total.toFixed(2)}</p>
              </div>
              
              <button
                onClick={() => removeFromCart(item.id)}
                className="ml-2 p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold text-gray-900">Subtotal</span>
            <span className="text-lg font-semibold text-gray-900">${subtotal.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
