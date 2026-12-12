// src/lib/http.ts

const API_BASE_URL = 'https://gnews.io/api/v4';
const API_TOKEN = 'db0fc9ae3e077f0f7d5d1577029795a6';

export { API_BASE_URL, API_TOKEN };
export const API_URL = {
  getData: `${API_BASE_URL}/top-headlines?category=general&lang=en&country=in&apikey=${API_TOKEN}`,
};