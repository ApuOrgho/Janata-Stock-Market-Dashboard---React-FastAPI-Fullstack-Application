import React from "react";
import { QueryClient, QueryClientProvider } from "react-query";
import { ThemeContextProvider } from "./contexts/ThemeContext";
import Dashboard from "./pages/Dashboard";

// Create query client with better defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

/**
 * Main App Component
 * Sets up providers (Theme, React Query) and renders main dashboard
 */
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeContextProvider>
        <Dashboard />
      </ThemeContextProvider>
    </QueryClientProvider>
  );
}

export default App;
