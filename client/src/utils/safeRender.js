/**
 * Utility functions to safely render data and prevent React object rendering errors
 */

/**
 * Safely render a value, converting objects to strings if needed
 * @param {any} value - The value to render
 * @param {string} fallback - Fallback value if the input is null/undefined
 * @returns {string} - Safe string representation
 */
export const safeRender = (value, fallback = 'N/A') => {
  if (value === null || value === undefined) {
    return fallback;
  }
  
  if (typeof value === 'object') {
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    // For objects, try to extract meaningful data
    if (value.city && value.state) {
      return `${value.city}, ${value.state}`;
    }
    if (value.name) {
      return value.name;
    }
    if (value.title) {
      return value.title;
    }
    // Last resort - stringify the object (but truncate if too long)
    const str = JSON.stringify(value);
    return str.length > 100 ? `${str.substring(0, 100)}...` : str;
  }
  
  return String(value);
};

/**
 * Safely render location data
 * @param {object|string} location - Location data (object or string)
 * @returns {string} - Formatted location string
 */
export const safeRenderLocation = (location) => {
  if (!location) {
    return 'Location not provided';
  }
  
  if (typeof location === 'string') {
    return location;
  }
  
  if (typeof location === 'object') {
    const parts = [];
    if (location.city) parts.push(location.city);
    if (location.state) parts.push(location.state);
    if (location.country) parts.push(location.country);
    return parts.length > 0 ? parts.join(', ') : 'Location not provided';
  }
  
  return String(location);
};

/**
 * Safely render user name
 * @param {object} user - User object
 * @returns {string} - Formatted name
 */
export const safeRenderUserName = (user) => {
  if (!user) {
    return 'Unknown User';
  }
  
  if (user.fullName) {
    return user.fullName;
  }
  
  if (user.firstName && user.lastName) {
    return `${user.firstName} ${user.lastName}`;
  }
  
  if (user.firstName) {
    return user.firstName;
  }
  
  if (user.name) {
    return user.name;
  }
  
  return 'Unknown User';
};

/**
 * Safely render array data
 * @param {array} arr - Array to render
 * @param {string} separator - Separator for joining
 * @returns {string} - Joined array or fallback
 */
export const safeRenderArray = (arr, separator = ', ') => {
  if (!Array.isArray(arr) || arr.length === 0) {
    return 'None';
  }
  
  return arr.map(item => safeRender(item)).join(separator);
};