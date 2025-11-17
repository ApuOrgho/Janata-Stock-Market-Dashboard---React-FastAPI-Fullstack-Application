import { useQuery, useMutation, useQueryClient } from "react-query";
import { stockDataService } from "../services/api";

/**
 * Custom hook to fetch stock data with pagination
 */
export const useStockData = (page = 1, pageSize = 50, filters = {}) => {
  return useQuery(
    ["stockData", page, pageSize, filters],
    () => stockDataService.getAll(page, pageSize, filters),
    {
      keepPreviousData: true,
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 10, // 10 minutes
      retry: 2, // Retry failed requests 2 times
      retryDelay: 1000, // Wait 1 second between retries
      onError: (error) => {
        console.error("Error fetching stock data:", error);
      },
    }
  );
};

/**
 * Custom hook to fetch single stock record
 */
export const useStockDataById = (id) => {
  return useQuery(["stockData", id], () => stockDataService.getById(id), {
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

/**
 * Custom hook to fetch trade codes
 */
export const useTradeCodes = () => {
  return useQuery(
    ["tradeCodes"], 
    () => stockDataService.getTradeCodesAsync(), 
    {
      staleTime: 1000 * 60 * 60, // 1 hour
      retry: 2,
      retryDelay: 1000,
      onError: (error) => {
        console.error("Error fetching trade codes:", error);
      },
    }
  );
};

/**
 * Custom hook to fetch chart data
 */
export const useChartData = (tradeCode, limit = 365) => {
  return useQuery(
    ["chartData", tradeCode, limit],
    () => stockDataService.getChartData(tradeCode, limit),
    {
      enabled: !!tradeCode,
      staleTime: 1000 * 60 * 30, // 30 minutes
      retry: 2,
      retryDelay: 1000,
      onError: (error) => {
        console.error("Error fetching chart data:", error);
      },
    }
  );
};

/**
 * Custom hook to create stock data
 */
export const useCreateStockData = () => {
  const queryClient = useQueryClient();

  return useMutation((data) => stockDataService.create(data), {
    onSuccess: () => {
      queryClient.invalidateQueries("stockData");
      queryClient.invalidateQueries("tradeCodes");
    },
  });
};

/**
 * Custom hook to update stock data
 */
export const useUpdateStockData = () => {
  const queryClient = useQueryClient();

  return useMutation(({ id, data }) => stockDataService.update(id, data), {
    onSuccess: (response, { id }) => {
      queryClient.invalidateQueries(["stockData", id]);
      queryClient.invalidateQueries("stockData"); // ensure ALL table data refreshes
    },
    onError: (error) => {
      console.error('Stock update failed:', error);
    }
  });
};

/**
 * Custom hook to delete stock data
 */
export const useDeleteStockData = () => {
  const queryClient = useQueryClient();

  return useMutation((id) => stockDataService.delete(id), {
    onSuccess: () => {
      queryClient.invalidateQueries("stockData");
      queryClient.invalidateQueries("tradeCodes");
    },
  });
};
