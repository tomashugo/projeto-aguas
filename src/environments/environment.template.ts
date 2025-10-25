// Template file - Copy this to environment.development.ts and environment.ts
// NEVER commit your actual API keys to the repository!

export const environment = {
  production: false, // Set to true for production environment
  API_URL: 'http://localhost:5050/api',
  API_OSRM: 'http://localhost:5000/route/v1/driving',
  API_VROOM: 'http://localhost:3000',
  COMPANY: 'CompanyName',
  GOOGLE_MAPS_API_KEY: 'YOUR_GOOGLE_MAPS_API_KEY_HERE',
};
