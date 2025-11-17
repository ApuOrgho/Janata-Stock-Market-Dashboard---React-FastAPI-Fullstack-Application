import React, { useMemo } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  useTheme,
  alpha,
  Skeleton,
} from "@mui/material";
import { BarChart, ShowChart } from "@mui/icons-material";

/**
 * Enhanced Combined Bar + Line Chart Component
 * Bar chart shows Volume, Line chart shows Close Price
 * Modern design with better colors and tooltips
 */
const CombinedVolumeCloseChart = ({
  data = [],
  tradeCode = "All",
  loading = false,
}) => {
  const theme = useTheme();

  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    // Transform data for chart
    return data.map((item) => ({
      date: new Date(item.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      volume: parseInt(item.volume, 10),
      close: parseFloat(item.close),
      fullDate: item.date,
    }));
  }, [data]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Paper
          elevation={4}
          sx={{
            p: 2,
            backgroundColor: theme.palette.mode === "dark" 
              ? alpha(theme.palette.background.paper, 0.95)
              : "white",
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 2,
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
            {label}
          </Typography>
          {payload.map((entry, index) => (
            <Typography
              key={index}
              variant="body2"
              sx={{
                color: entry.color,
                fontWeight: 600,
                mb: 0.5,
              }}
            >
              {entry.name}:{" "}
              {entry.dataKey === "volume"
                ? entry.value.toLocaleString()
                : `$${entry.value.toFixed(2)}`}
            </Typography>
          ))}
        </Paper>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Paper
        elevation={2}
        sx={{
          p: 3,
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ mb: 2 }}>
          <Skeleton variant="text" width="60%" height={32} />
          <Skeleton variant="text" width="40%" height={24} />
        </Box>
        <Skeleton variant="rectangular" width="100%" height={350} sx={{ borderRadius: 2 }} />
      </Paper>
    );
  }

  if (!chartData || chartData.length === 0) {
    return (
      <Paper
        elevation={2}
        sx={{
          p: 3,
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          minHeight: 400,
        }}
      >
        <Typography variant="h6" color="text.secondary" gutterBottom>
          No data available
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Select a trade code to view chart data
        </Typography>
      </Paper>
    );
  }

  const volumeColor = theme.palette.secondary.main;
  const priceColor = theme.palette.warning.main;

  return (
    <Paper
      elevation={2}
      sx={{
        p: { xs: 2, sm: 3 },
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
        transition: "all 0.3s ease",
        "&:hover": {
          boxShadow: theme.shadows[6],
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          mb: 3,
          flexWrap: "wrap",
        }}
      >
        <BarChart color="secondary" />
        <ShowChart color="warning" />
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Volume & Closing Price
        </Typography>
        <Box sx={{ ml: "auto", display: "flex", gap: 1 }}>
          <Typography
            variant="caption"
            sx={{
              px: 1.5,
              py: 0.5,
              borderRadius: 1,
              backgroundColor: alpha(theme.palette.secondary.main, 0.1),
              color: "secondary.main",
              fontWeight: 600,
            }}
          >
            Volume
          </Typography>
          <Typography
            variant="caption"
            sx={{
              px: 1.5,
              py: 0.5,
              borderRadius: 1,
              backgroundColor: alpha(theme.palette.warning.main, 0.1),
              color: "warning.main",
              fontWeight: 600,
            }}
          >
            Price
          </Typography>
        </Box>
      </Box>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={350}>
        <ComposedChart
          data={chartData}
          margin={{ top: 10, right: 20, left: 0, bottom: 60 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={theme.palette.divider}
            opacity={0.5}
          />
          <XAxis
            dataKey="date"
            angle={-45}
            textAnchor="end"
            height={80}
            tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
            stroke={theme.palette.text.secondary}
          />
          <YAxis
            yAxisId="left"
            label={{
              value: "Volume",
              angle: -90,
              position: "insideLeft",
              style: { textAnchor: "middle", fill: theme.palette.text.primary },
            }}
            tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
            stroke={theme.palette.text.secondary}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            label={{
              value: "Price ($)",
              angle: 90,
              position: "insideRight",
              style: { textAnchor: "middle", fill: theme.palette.text.primary },
            }}
            tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
            stroke={theme.palette.text.secondary}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ paddingTop: "20px" }}
            iconType="rect"
          />
          <Bar
            yAxisId="left"
            dataKey="volume"
            fill={volumeColor}
            name="Volume"
            radius={[4, 4, 0, 0]}
            animationDuration={1000}
            animationEasing="ease-out"
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="close"
            stroke={priceColor}
            strokeWidth={3}
            dot={{ fill: priceColor, r: 4 }}
            activeDot={{ r: 6, fill: priceColor }}
            name="Close Price"
            animationDuration={1000}
            animationEasing="ease-out"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </Paper>
  );
};

export default CombinedVolumeCloseChart;
