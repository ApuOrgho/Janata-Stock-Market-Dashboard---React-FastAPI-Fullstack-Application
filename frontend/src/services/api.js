import axios from "axios";

// Helper to join base URL and endpoint safely
function joinUrl(base, path) {
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

// Sanitize API base URL (remove trailing slash if present)
// In development, use relative URLs to leverage Vite proxy
// In production, use full URL from environment variable
const API_BASE_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/+$/, "")
  : ""; // Empty string means use relative URLs (proxy will handle it)

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // Increased timeout for slow connections
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`[API] ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("[API Error]", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * Stock Data API Service
 * All API endpoints for stock data operations
 */
export const stockDataService = {
  /**
   * Get paginated stock data with optional filters
   */
  getAll: (page = 1, pageSize = 50, filters = {}) => {
    return apiClient.get("/api/v1/data/", {
      params: {
        page,
        page_size: pageSize,
        ...filters,
      },
    });
  },

  /**
   * Get single stock record by ID
   */
  getById: (id) => {
    return apiClient.get(`/api/v1/data/${id}`);
  },

  /**
   * Create new stock data record
   */
  create: (data) => {
    return apiClient.post("/api/v1/data/", data);
  },

  /**
   * Update stock data record
   */
  update: (id, data) => {
    return apiClient.put(`/api/v1/data/${id}`, data);
  },

  /**
   * Delete stock data record
   */
  delete: (id) => {
    return apiClient.delete(`/api/v1/data/${id}`);
  },

  /**
   * Get all unique trade codes
   */
  getTradeCodesAsync: () => {
    return apiClient.get("/api/v1/data/trade-codes/list");
  },

  /**
   * Get chart data for specific trade code
   */
  getChartData: (tradeCode, limit = 365) => {
    return apiClient.get(`/api/v1/data/chart-data/${tradeCode}`, {
      params: { limit },
    });
  },
};

export default apiClient;
