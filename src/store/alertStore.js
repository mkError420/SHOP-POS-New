import { create } from 'zustand';

export const useAlertStore = create((set, get) => ({
  alerts: [],
  
  addAlert: (message, type = 'info') => {
    const id = Date.now() + Math.random();
    const alert = { id, message, type };
    
    set(state => ({
      alerts: [...state.alerts, alert]
    }));
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      get().removeAlert(id);
    }, 5000);
  },
  
  removeAlert: (id) => {
    set(state => ({
      alerts: state.alerts.filter(alert => alert.id !== id)
    }));
  },
  
  clearAlerts: () => {
    set({ alerts: [] });
  },
  
  // Convenience methods
  success: (message) => get().addAlert(message, 'success'),
  error: (message) => get().addAlert(message, 'error'),
  warning: (message) => get().addAlert(message, 'warning'),
  info: (message) => get().addAlert(message, 'info')
}));
