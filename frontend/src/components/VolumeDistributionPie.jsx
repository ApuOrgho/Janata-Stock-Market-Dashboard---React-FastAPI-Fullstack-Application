import React, { useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Paper,
  Typography,
  CircularProgress,
  Box,
  useTheme,
  alpha,
  Skeleton,
  Chip,
} from "@mui/material";
import { PieChart as PieChartIcon } from "@mui/icons-material";

/**
 * Enhanced Pie Chart Component - Volume Distribution by Trade Code
 * Modern design with better colors, tooltips, and responsive layout
 */
const VolumeDistributionPie = ({ data = [], loading = false }) => {
  const theme = useTheme();

  // Modern color palette that works in both light and dark modes
  const COLORS = useMemo(() => {
    if (theme.palette.mode === "dark") {
      return [
        "#90caf9", // Light blue
        "#81c784", // Light green
        "#ffb74d", // Light orange
        "#f48fb1", // Light pink
        "#ba68c8", // Light purple
        "#4db6ac", // Teal
        "#ffd54f", // Yellow
        "#ef5350", // Red
        "#64b5f6", // Blue
        "#aed581", // Green
      ];
    }
    return [
      "#1976d2", // Blue
      "#388e3c", // Green
      "#f57c00", // Orange
      "#c2185b", // Pink
      "#7b1fa2", // Purple
      "#00796b", // Teal
      "#fbc02d", // Yellow
      "#d32f2f", // Red
      "#0288d1", // Light blue
      "#689f38", // Light green
    ];
  }, [theme.palette.mode]);

  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    // Group data by trade code and calculate average close
    const closeByCode = {};
    const countByCode = {};
    data.forEach((item) => {
      const code = item.trade_code;
      closeByCode[code] = (closeByCode[code] || 0) + (parseFloat(item.close) || 0);
      countByCode[code] = (countByCode[code] || 0) + 1;
    });
    // Calculate average close for each code
    const avgCloseCodes = Object.keys(closeByCode).map((code) => ({
      name: code,
      avgClose: closeByCode[code] / countByCode[code],
    }));
    // Take top 20 by avg close
    const topCodes = avgCloseCodes.sort((a, b) => b.avgClose - a.avgClose).slice(0, 20);
    return topCodes.map((item) => ({
      name: item.name,
      value: item.avgClose,
    }));
  }, [data]);

  const totalVolume = useMemo(
    () => chartData.reduce((sum, d) => sum + d.value, 0),
    [chartData]
  );

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      const percent = ((data.value / totalVolume) * 100).toFixed(2);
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
            {data.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Volume: {data.value.toLocaleString()}
          </Typography>
          <Typography variant="body2" color="primary.main" sx={{ fontWeight: 600 }}>
            {percent}% of total
          </Typography>
        </Paper>
      );
    }
    return null;
  };

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
    if (percent < 0.05) return null; // Don't show label for small slices
    
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill={theme.palette.text.primary}
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        fontSize={12}
        fontWeight={600}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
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
        <Skeleton variant="rectangular" width="100%" height={400} sx={{ borderRadius: 2 }} />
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
          Data will appear here once records are loaded
        </Typography>
      </Paper>
    );
  }

  console.log('VolumeDistributionPie: unique trade codes:', [...new Set(data.map(d => d.trade_code))]);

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
        <PieChartIcon color="primary" />
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Top 20 Trade Codes
        </Typography>
        <Box sx={{ ml: "auto" }}>
          <Chip
            label={`${chartData.length} trade codes`}
            size="small"
            color="primary"
            variant="outlined"
          />
        </Box>
      </Box>
      <Typography
        variant="caption"
        color="text.secondary"
        display="block"
        mb={3}
      >
        Top 20 trade codes by highest average closing price
      </Typography>

      {/* Chart */}
      <Box sx={{ mb: 3 }}>
        <ResponsiveContainer width="100%" height={350}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderCustomLabel}
              outerRadius={120}
              fill="#8884d8"
              dataKey="value"
              animationDuration={1000}
              animationEasing="ease-out"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: "20px" }}
              iconType="circle"
              formatter={(value) => (
                <span style={{ color: theme.palette.text.primary }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </Box>

      {/* Statistics Table */}
      <Box
        sx={{
          mt: 3,
          overflowX: "auto",
        }}
      >
        <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
          Volume Statistics
        </Typography>
        <Box
          component="table"
          sx={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "0.875rem",
            "& th, & td": {
              border: `1px solid ${theme.palette.divider}`,
              p: 1.5,
              textAlign: "left",
            },
            "& th": {
              backgroundColor: theme.palette.mode === "dark"
                ? alpha(theme.palette.background.paper, 0.5)
                : alpha(theme.palette.primary.main, 0.05),
              fontWeight: 600,
              color: "text.primary",
            },
            "& tr": {
              transition: "background-color 0.2s ease",
              "&:hover": {
                backgroundColor: theme.palette.mode === "dark"
                  ? alpha(theme.palette.primary.main, 0.1)
                  : alpha(theme.palette.primary.main, 0.05),
              },
            },
            "& td": {
              color: "text.secondary",
            },
          }}
        >
          <thead>
            <tr>
              <th>Trade Code</th>
              <th>Avg Close</th>
              <th>% of Max</th>
            </tr>
          </thead>
          <tbody>
            {chartData.map((item, index) => (
              <tr key={item.name}>
                <td>
                  <Chip
                    label={item.name}
                    size="small"
                    sx={{
                      backgroundColor: alpha(COLORS[index % COLORS.length], 0.2),
                      color: COLORS[index % COLORS.length],
                      fontWeight: 600,
                    }}
                  />
                </td>
                <td>{item.value.toFixed(2)}</td>
                <td>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      color: COLORS[index % COLORS.length],
                    }}
                  >
                    {((item.value / (chartData[0]?.value || 1)) * 100).toFixed(2)}%
                  </Typography>
                </td>
              </tr>
            ))}
          </tbody>
        </Box>
      </Box>
    </Paper>
  );
};

export default VolumeDistributionPie;
