// Single source of truth for the WildRoute AI Assist backend URL.
// Uses Render backend by default (no dependency on expiring wildroute.app domain).
export const API_URL = (
  import.meta.env.VITE_API_URL || 'https://wildroute-pwa.onrender.com'
).replace(/\/$/, '');
