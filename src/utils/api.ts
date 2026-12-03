export function isApiAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  // Static `vite preview` (port 4173) serves only static dist/ without the Express API
  if (window.location.port === '4173') return false;
  return true;
}
