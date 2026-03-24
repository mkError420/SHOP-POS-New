import React, { useEffect, useState } from 'react';
import { CreditCard, Printer } from 'lucide-react';
import { usePosStore } from '../store/posStore';
import { useAlertStore } from '../store/alertStore';
import { ProductSearch } from '../components/ProductSearch';
import { InvoiceCart } from '../components/InvoiceCart';

export const Sales = () => {
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const { cart, clearCart, getSubtotal, getTotalItems } = usePosStore();
  const { success, error } = useAlertStore();

  const handleProductSelect = (product) => {
    if (product.stock <= 0) {
      error('Product is out of stock');
      return;
    }
    
    // Add to cart using the global store
    const { addToCart } = usePosStore.getState();
    addToCart(product);
    success(`${product.name} added to cart`);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      error('Cart is empty');
      return;
    }

    try {
      setLoading(true);
      const subtotal = getSubtotal();
      const netAmount = subtotal - discount;
      
      const saleData = {
        total_amount: subtotal,
        discount: discount,
        net_amount: netAmount,
        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
          price: item.sell_price,
          total: item.total
        }))
      };

      const result = await window.electronAPI.sales.create(saleData);
      
      if (result.success) {
        success('Sale completed successfully');
        clearCart();
        setDiscount(0);
        
        // TODO: Show invoice/receipt
        console.log('Sale completed:', result.data);
      } else {
        error('Failed to complete sale');
      }
    } catch (err) {
      error('Error during checkout');
    } finally {
      setLoading(false);
    }
  };

  const subtotal = getSubtotal();
  const total = subtotal - discount;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Point of Sale</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <span>{getTotalItems()} items in cart</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Search */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search Bar */}
          <div className="bg-white rounded-lg shadow p-4">
            <ProductSearch 
              onProductSelect={handleProductSelect}
              placeholder="Search products by name, generic name, company, or barcode..."
            />
          </div>

          {/* Cart Items */}
          <InvoiceCart />
        </div>

        {/* Checkout Panel */}
        <div className="space-y-4">
          {/* Order Summary */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Order Summary</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <label className="text-gray-600">Discount</label>
                <input
                  type="number"
                  min="0"
                  max={subtotal}
                  step="0.01"
                  className="w-24 px-2 py-1 border border-gray-300 rounded-md text-right"
                  value={discount}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Payment</h2>
            </div>
            <div className="p-6 space-y-3">
              <button
                onClick={handleCheckout}
                disabled={cart.length === 0 || loading}
                className="w-full flex items-center justify-center px-4 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ) : (
                  <CreditCard className="h-4 w-4 mr-2" />
                )}
                Complete Sale
              </button>
              
              <button
                onClick={() => window.print()}
                disabled={cart.length === 0}
                className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Printer className="h-4 w-4 mr-2" />
                Print Receipt
              </button>
              
              <button
                onClick={clearCart}
                disabled={cart.length === 0}
                className="w-full px-4 py-2 text-red-600 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
