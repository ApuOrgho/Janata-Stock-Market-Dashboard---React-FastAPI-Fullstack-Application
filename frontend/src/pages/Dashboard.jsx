import React, { useState, useCallback, useEffect } from "react";
import {
  Container,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Typography,
  Alert,
  Snackbar,
  AppBar,
  Toolbar,
  Chip,
  Grid,
  Card,
  CardContent,
  useTheme,
  useMediaQuery,
  Skeleton,
} from "@mui/material";
import {
  TrendingUp,
  Assessment,
  TableChart,
  FilterList,
} from "@mui/icons-material";
import {
  useStockData,
  useChartData,
  useTradeCodes,
  useUpdateStockData,
  useDeleteStockData,
} from "../hooks/useStockData";
import { useQueryClient } from "react-query";
import StockDataTable from "../components/StockDataTable";
import CloseLineChart from "../components/CloseLineChart";
import CombinedVolumeCloseChart from "../components/CombinedVolumeCloseChart";
import VolumeDistributionPie from "../components/VolumeDistributionPie";
import TopTradeCodesChart from "../components/TopTradeCodesChart";
import ThemeToggle from "../components/ThemeToggle";

/**
 * Main Dashboard Page
 * Enhanced with modern UI/UX, dark mode, responsive design
 */
const Dashboard = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.down("md"));
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [selectedTradeCodes, setSelectedTradeCodes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // Fetch data
  const {
    data: stockDataResponse,
    isLoading: loadingTable,
    error: stockDataError,
  } = useStockData(
    page,
    pageSize,
    selectedTradeCodes.length === 1 ? { trade_code: selectedTradeCodes[0] } : {}
  );

  // Fetch larger dataset for charts (ensures Top 20 isn't limited by table pagination)
  const {
    data: chartSourceResponse,
    isLoading: loadingChartSource,
    error: chartSourceError,
  } = useStockData(
    1,
    5000,
    {} // Always fetch all data for charts, filter in frontend
  );

  // Fetch trade codes
  const {
    data: tradeCodesResponse,
    isLoading: loadingTradeCodes,
    error: tradeCodesError,
  } = useTradeCodes();

  // Fetch chart data for first selected code (if single selection)
  const {
    data: chartDataResponse,
    isLoading: loadingChartData,
    error: chartDataError,
  } = useChartData(selectedTradeCodes.length === 1 ? selectedTradeCodes[0] : "", 365);

  // Mutations
  const updateMutation = useUpdateStockData();
  const deleteMutation = useDeleteStockData();

  // Extract data safely
  const tradeCodes = tradeCodesResponse?.data || [];
  const tableData = stockDataResponse?.data?.data || [];
  const totalRecords = stockDataResponse?.data?.total || 0;
  const chartData = chartDataResponse?.data || [];
  const chartSourceData = chartSourceResponse?.data?.data || [];
  // Filter chart data based on selected trade codes
  const filteredChartData = React.useMemo(() => {
    if (selectedTradeCodes.length === 0) {
      return chartSourceData.length ? chartSourceData : tableData;
    }
    const dataSource = chartSourceData.length ? chartSourceData : tableData;
    return dataSource.filter((item) => selectedTradeCodes.includes(item.trade_code));
  }, [chartSourceData, tableData, selectedTradeCodes]);
  
  const topChartData = filteredChartData;
  const hasTopChartData = topChartData.length > 0;
  const topChartsLoading = !hasTopChartData && (loadingChartSource || loadingTable);

  // Debug: Log unique trade codes in chart data
  React.useEffect(() => {
    if (topChartData.length > 0) {
      const uniqueCodes = [...new Set(topChartData.map(d => d.trade_code))];
      console.log(`Dashboard: Found ${uniqueCodes.length} unique trade codes in chart data:`, uniqueCodes);
    }
  }, [topChartData]);

  // Calculate stats - use full chart data for accurate unique codes count
  const stats = React.useMemo(() => {
    const dataForStats = topChartData.length > 0 ? topChartData : tableData;
    if (!dataForStats.length) return null;
    const prices = dataForStats.map((d) => d.close).filter((p) => p > 0);
    const volumes = dataForStats.map((d) => d.volume).filter((v) => v > 0);
    return {
      avgPrice: prices.length ? (prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2) : 0,
      totalVolume: volumes.reduce((a, b) => a + b, 0),
      uniqueCodes: new Set(dataForStats.map((d) => d.trade_code)).size,
    };
  }, [topChartData, tableData]);

  // Show error messages
  useEffect(() => {
    if (stockDataError) {
      console.error("Stock data error:", stockDataError);
      setSnackbar({
        open: true,
        message: `Failed to load stock data: ${stockDataError.message || "Unknown error"}`,
        severity: "error",
      });
    }
    if (tradeCodesError) {
      console.error("Trade codes error:", tradeCodesError);
    }
    if (chartDataError) {
      console.error("Chart data error:", chartDataError);
    }
    if (chartSourceError) {
      console.error("Top chart source error:", chartSourceError);
    }
  }, [stockDataError, tradeCodesError, chartDataError, chartSourceError]);

  // Handle edit
  const handleEdit = useCallback(
    async (id, data) => {
      try {
        await updateMutation.mutateAsync({ id, data });
        setSnackbar({
          open: true,
          message: "Record updated successfully",
          severity: "success",
        });
        // Invalidate all stockData queries to force table refresh
        queryClient.invalidateQueries("stockData");
      } catch (error) {
        setSnackbar({
          open: true,
          message: error?.message || "Failed to update record",
          severity: "error",
        });
        throw error;
      }
    },
    [updateMutation, queryClient]
  );

  // Handle delete
  const handleDelete = useCallback(
    async (id) => {
      try {
        await deleteMutation.mutateAsync(id);
        setSnackbar({
          open: true,
          message: "Record deleted successfully",
          severity: "success",
        });
      } catch (error) {
        setSnackbar({
          open: true,
          message: "Failed to delete record",
          severity: "error",
        });
        throw error;
      }
    },
    [deleteMutation]
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: "background.default",
        transition: "background-color 0.3s ease",
      }}
    >
      {/* App Bar */}
      <AppBar
        position="sticky"
        elevation={2}
        sx={{
          backgroundColor: "background.paper",
          color: "text.primary",
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Toolbar>
          <TrendingUp sx={{ mr: 2, color: "primary.main" }} />
          <Typography
            variant="h6"
            component="div"
            sx={{ flexGrow: 1, fontWeight: 600 }}
          >
            Janata Wifi Stock Market
          </Typography>
          <ThemeToggle />
        </Toolbar>
      </AppBar>

      <Container
        maxWidth="xl"
        sx={{
          py: { xs: 3, sm: 4, md: 5 },
          px: { xs: 2, sm: 3 },
        }}
      >
        {/* Header Section */}
        <Box sx={{ mb: 4, fadeIn: true }}>
          <Typography
            variant={isMobile ? "h5" : "h4"}
            component="h1"
            gutterBottom
            sx={{ fontWeight: 700, mb: 1 }}
          >
            Stock Market Dashboard
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mb: 2 }}
          >
            Real-time stock data visualization, analysis, and management
          </Typography>

          {/* Stats Cards */}
          {stats && (
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={4}>
                <Card
                  sx={{
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                    color: "white",
                    transition: "transform 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-4px)",
                    },
                  }}
                >
                  <CardContent>
                    <Typography variant="caption" sx={{ opacity: 0.9 }}>
                      Average Price
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 700, mt: 0.5 }}>
                      ${stats.avgPrice}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Card
                  sx={{
                    background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
                    color: "white",
                    transition: "transform 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-4px)",
                    },
                  }}
                >
                  <CardContent>
                    <Typography variant="caption" sx={{ opacity: 0.9 }}>
                      Total Volume
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 700, mt: 0.5 }}>
                      {stats.totalVolume.toLocaleString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Card
                  sx={{
                    background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
                    color: "white",
                    transition: "transform 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-4px)",
                    },
                  }}
                >
                  <CardContent>
                    <Typography variant="caption" sx={{ opacity: 0.9 }}>
                      Unique Trade Codes
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 700, mt: 0.5 }}>
                      {stats.uniqueCodes}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </Box>

        {/* Filter Section */}
        <Paper
          elevation={2}
          sx={{
            p: { xs: 2, sm: 3 },
            mb: 3,
            borderRadius: 2,
            transition: "all 0.3s ease",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <FilterList color="primary" />
            <FormControl
              sx={{
                minWidth: { xs: "100%", sm: 300 },
                flexGrow: { xs: 1, sm: 0 },
              }}
            >
              <InputLabel>Select Trade Codes</InputLabel>
              <Select
                multiple
                value={selectedTradeCodes}
                label="Select Trade Codes"
                onChange={(e) => {
                  const value = typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value;
                  setSelectedTradeCodes(value);
                  setPage(1);
                }}
                disabled={loadingTradeCodes}
                sx={{ borderRadius: 2 }}
                renderValue={(selected) => {
                  if (selected.length === 0) return "All Trade Codes";
                  if (selected.length === 1) return selected[0];
                  return `${selected.length} codes selected`;
                }}
              >
                {tradeCodes.map((code) => (
                  <MenuItem key={code} value={code}>
                    {code}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {selectedTradeCodes.length > 0 && (
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {selectedTradeCodes.map((code) => (
                  <Chip
                    key={code}
                    label={code}
                    onDelete={() => {
                      setSelectedTradeCodes(selectedTradeCodes.filter((c) => c !== code));
                      setPage(1);
                    }}
                    color="primary"
                    variant="outlined"
                  />
                ))}
                <Chip
                  label="Clear All"
                  onClick={() => {
                    setSelectedTradeCodes([]);
                    setPage(1);
                  }}
                  color="secondary"
                  variant="outlined"
                  sx={{ cursor: "pointer" }}
                />
              </Box>
            )}
            {totalRecords > 0 && (
              <Chip
                label={`${totalRecords.toLocaleString()} records`}
                color="info"
                variant="outlined"
                sx={{ ml: "auto" }}
              />
            )}
          </Box>
        </Paper>

        {/* Charts Section */}
        <Box sx={{ mb: 4 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              mb: 3,
            }}
          >
            <Assessment color="primary" />
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Analytics & Visualization
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {/* Top Trade Codes Chart - Always show */}
            <Grid item xs={12}>
              <TopTradeCodesChart
                data={topChartData}
                loading={topChartsLoading}
                topN={selectedTradeCodes.length === 0 ? 20 : selectedTradeCodes.length}
                selectedCodes={selectedTradeCodes}
              />
            </Grid>

            {/* Individual Trade Code Charts - Only show when single code selected */}
            {selectedTradeCodes.length === 1 && (
              <>
                <Grid item xs={12}>
                  <CloseLineChart
                    data={chartData}
                    tradeCode={selectedTradeCodes[0]}
                    loading={loadingChartData}
                  />
                </Grid>
                <Grid item xs={12}>
                  <CombinedVolumeCloseChart
                    data={chartData}
                    tradeCode={selectedTradeCodes[0]}
                    loading={loadingChartData}
                  />
                </Grid>
              </>
            )}
          </Grid>
        </Box>

        {/* Pie Chart Section - Show when no codes selected or multiple selected */}
        {selectedTradeCodes.length === 0 && (
          <Box sx={{ mb: 4 }}>
            <VolumeDistributionPie data={topChartData} loading={topChartsLoading} />
          </Box>
        )}

        {/* Data Table Section */}
        <Paper
          elevation={2}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 2,
            transition: "all 0.3s ease",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              mb: 3,
            }}
          >
            <TableChart color="primary" />
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Stock Data Table
            </Typography>
          </Box>
          <StockDataTable
            data={tableData}
            loading={loadingTable}
            total={totalRecords}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSearch={setSearchTerm}
          />
        </Paper>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          sx={{
            "& .MuiSnackbarContent-root": {
              borderRadius: 2,
            },
          }}
        >
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            variant="filled"
            sx={{
              borderRadius: 2,
              boxShadow: theme.shadows[4],
            }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default Dashboard;
