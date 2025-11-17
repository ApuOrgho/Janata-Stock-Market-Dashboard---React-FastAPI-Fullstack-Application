import React, { useState, useMemo, useCallback } from "react";
import {
  Container,
  Box,
  Paper,
  Typography,
  TextField,
  TablePagination,
  CircularProgress,
  Alert,
} from "@mui/material";
import StockDataTable from "../components/StockDataTable";
import {
  filterBySearch,
  sortBy,
  paginate,
  getPaginationInfo,
} from "../utils/dataUtils";

/**
 * JSON Model Dashboard (Step 1)
 * Static JSON data with client-side pagination, search, and sorting
 */
const JSONModelDashboard = ({ data = [] }) => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({
    field: "date",
    order: "desc",
  });
  const [loading, setLoading] = useState(false);

  // Process data with search, sort, and pagination
  const processedData = useMemo(() => {
    if (!data || data.length === 0) return [];

    // Filter
    let filtered = filterBySearch(data, searchTerm, [
      "date",
      "trade_code",
      "close",
      "volume",
    ]);

    // Sort
    filtered = sortBy(filtered, sortConfig.field, sortConfig.order);

    // Pagination
    const { pages } = getPaginationInfo(filtered.length, pageSize);

    return {
      items: paginate(filtered, page, pageSize),
      total: filtered.length,
      pages,
    };
  }, [data, page, pageSize, searchTerm, sortConfig]);

  const handleSearch = useCallback((e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  }, []);

  const handleSort = useCallback((field) => {
    setSortConfig((prev) => ({
      field,
      order: prev.field === field && prev.order === "asc" ? "desc" : "asc",
    }));
    setPage(1);
  }, []);

  // Mock CRUD for JSON model (no actual API calls)
  const handleEdit = useCallback(async (id, editData) => {
    // In a real app, this would call an API
    console.log("Edit:", id, editData);
  }, []);

  const handleDelete = useCallback(async (id) => {
    // In a real app, this would call an API
    console.log("Delete:", id);
  }, []);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Stock Market Dashboard - JSON Model
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Client-side only: Search, sort, and pagination with static JSON data
        </Typography>
      </Box>

      {/* Info Alert */}
      <Alert severity="info" sx={{ mb: 3 }}>
        📌 This is Step 1 (JSON Model) - Data is loaded from static JSON. No
        backend required. Upgrade to SQL Model for CRUD operations.
      </Alert>

      {/* Search Box */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          placeholder="Search by trade code, date, or price..."
          variant="outlined"
          size="small"
          fullWidth
          value={searchTerm}
          onChange={handleSearch}
        />
        <Typography
          variant="caption"
          color="textSecondary"
          sx={{ mt: 1, display: "block" }}
        >
          Found {processedData.total} records
        </Typography>
      </Paper>

      {/* Data Table */}
      <Paper sx={{ p: 3 }}>
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <StockDataTable
              data={processedData.items}
              loading={loading}
              total={processedData.total}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onSearch={handleSearch}
            />
          </>
        )}
      </Paper>
    </Container>
  );
};

export default JSONModelDashboard;
