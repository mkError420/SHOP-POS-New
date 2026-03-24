import { create } from 'zustand';

export const usePosStore = create((set, get) => ({
  // Cart state
  cart: [],
  
  // Cart actions
  addToCart: (product) => {
    const cart = get().cart;
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      set({
        cart: cart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.sell_price }
            : item
        )
      });
    } else {
      set({
        cart: [...cart, {
          ...product,
          quantity: 1,
          total: product.sell_price
        }]
      });
    }
  },
  
  removeFromCart: (productId) => {
    set({
      cart: get().cart.filter(item => item.id !== productId)
    });
  },
  
  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return;
    }
    
    set({
      cart: get().cart.map(item =>
        item.id === productId
          ? { ...item, quantity, total: quantity * item.sell_price }
          : item
      )
    });
  },
  
  clearCart: () => {
    set({ cart: [] });
  },
  
  // Cart calculations
  getSubtotal: () => {
    return get().cart.reduce((sum, item) => sum + item.total, 0);
  },
  
  getTotalItems: () => {
    return get().cart.reduce((sum, item) => sum + item.quantity, 0);
  },
  
  // UI state
  sidebarOpen: true,
  
  toggleSidebar: () => {
    set(state => ({ sidebarOpen: !state.sidebarOpen }));
  },
  
  // Search state
  searchQuery: '',
  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },
  
  // Product form state
  productFormOpen: false,
  editingProduct: null,
  
  openProductForm: (product = null) => {
    set({ productFormOpen: true, editingProduct: product });
  },
  
  closeProductForm: () => {
    set({ productFormOpen: false, editingProduct: null });
  }
}));
