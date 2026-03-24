export class DateUtils {
  static formatDate(date, format = 'default') {
    if (!date) return 'N/A';
    
    const d = new Date(date);
    
    switch (format) {
      case 'short':
        return d.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric' 
        });
      case 'long':
        return d.toLocaleDateString('en-US', { 
          weekday: 'long',
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        });
      case 'time':
        return d.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        });
      case 'datetime':
        return d.toLocaleString('en-US', { 
          year: 'numeric', 
          month: 'short', 
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      case 'iso':
        return d.toISOString().split('T')[0];
      default:
        return d.toLocaleDateString();
    }
  }

  static getDaysUntilExpiry(expiryDate) {
    if (!expiryDate) return null;
    
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }

  static isExpiringSoon(expiryDate, daysThreshold = 30) {
    const daysUntil = this.getDaysUntilExpiry(expiryDate);
    return daysUntil !== null && daysUntil <= daysThreshold && daysUntil > 0;
  }

  static isExpired(expiryDate) {
    const daysUntil = this.getDaysUntilExpiry(expiryDate);
    return daysUntil !== null && daysUntil <= 0;
  }

  static getExpiryStatus(expiryDate) {
    if (!expiryDate) return 'unknown';
    
    const daysUntil = this.getDaysUntilExpiry(expiryDate);
    
    if (daysUntil === null) return 'unknown';
    if (daysUntil <= 0) return 'expired';
    if (daysUntil <= 30) return 'expiring';
    return 'valid';
  }

  static getExpiryColor(expiryDate) {
    const status = this.getExpiryStatus(expiryDate);
    
    switch (status) {
      case 'expired':
        return 'text-red-600 bg-red-100';
      case 'expiring':
        return 'text-yellow-600 bg-yellow-100';
      case 'valid':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  }

  static getStartOfDay(date = new Date()) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  static getEndOfDay(date = new Date()) {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  static getStartOfWeek(date = new Date()) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  }

  static getEndOfWeek(date = new Date()) {
    const start = this.getStartOfWeek(date);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return this.getEndOfDay(end);
  }

  static getStartOfMonth(date = new Date()) {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  static getEndOfMonth(date = new Date()) {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0);
  }

  static getStartOfYear(date = new Date()) {
    return new Date(date.getFullYear(), 0, 1);
  }

  static getEndOfYear(date = new Date()) {
    return new Date(date.getFullYear(), 11, 31);
  }

  static addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  static subtractDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() - days);
    return result;
  }

  static getRelativeTime(date) {
    const now = new Date();
    const past = new Date(date);
    const diffMs = now - past;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 60) return 'just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return this.formatDate(date, 'short');
  }
}
