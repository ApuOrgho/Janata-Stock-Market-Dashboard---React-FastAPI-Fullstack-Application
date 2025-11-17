import React, { useMemo } from "react";
import {
  LineChart,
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
import { TrendingUp } from "@mui/icons-material";

/**
 * Top Trade Codes Chart - Shows closing prices for top 10-20 trade codes
 */
const TopTradeCodesChart = ({ data = [], loading = false, topN = 10, selectedCodes = [] }) => {
  const theme = useTheme();

  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    // Group data by trade code and calculate average close price
    const codeData = {};
    data.forEach((item) => {
      const code = item.trade_code;
      if (!codeData[code]) {
        codeData[code] = { sum: 0, count: 0, dates: [] };
      }
      codeData[code].sum += parseFloat(item.close) || 0;
      codeData[code].count += 1;
      codeData[code].dates.push({
        date: item.date,
        close: parseFloat(item.close) || 0,
      });
    });

    // Calculate average and get codes
    let topCodes;
    if (selectedCodes.length > 0) {
      // Show only selected codes in the order they were selected
      topCodes = selectedCodes
        .filter(code => codeData[code]) // Only include codes that exist in data
        .map(code => ({
          code,
          avgClose: codeData[code].sum / codeData[code].count,
          data: codeData[code].dates.sort((a, b) => new Date(a.date) - new Date(b.date)),
        }));
    } else {
      // Get top N by average close price
      topCodes = Object.entries(codeData)
        .map(([code, info]) => ({
          code,
          avgClose: info.sum / info.count,
          data: info.dates.sort((a, b) => new Date(a.date) - new Date(b.date)),
        }))
        .sort((a, b) => b.avgClose - a.avgClose)
        .slice(0, topN);
    }

    // Transform to chart format - group by date
    const dateMap = {};
    topCodes.forEach(({ code, data: codeDates }) => {
      codeDates.forEach(({ date, close }) => {
        const dateStr = typeof date === 'string' ? date : date.toString();
        if (!dateMap[dateStr]) {
          dateMap[dateStr] = { 
            date: new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
            fullDate: dateStr
          };
        }
        dateMap[dateStr][code] = close;
      });
    });

    return Object.values(dateMap).sort((a, b) => new Date(a.fullDate) - new Date(b.fullDate));
  }, [data, topN, selectedCodes]);

  const topCodes = useMemo(() => {
    if (!data || data.length === 0) return [];
    const codeData = {};
    data.forEach((item) => {
      const code = item.trade_code;
      if (!codeData[code]) {
        codeData[code] = { sum: 0, count: 0 };
      }
      codeData[code].sum += parseFloat(item.close) || 0;
      codeData[code].count += 1;
    });
    
    if (selectedCodes.length > 0) {
      // Return selected codes in order
      return selectedCodes.filter(code => codeData[code]);
    }
    
    // Return top N codes
    return Object.entries(codeData)
      .map(([code, info]) => ({
        code,
        avgClose: info.sum / info.count,
      }))
      .sort((a, b) => b.avgClose - a.avgClose)
      .slice(0, topN)
      .map((item) => item.code);
  }, [data, topN, selectedCodes]);

  const COLORS = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.error.main,
    theme.palette.info.main,
    "#9c27b0",
    "#00bcd4",
    "#ff5722",
    "#795548",
    "#607d8b",
    "#e91e63",
    "#3f51b5",
    "#009688",
    "#ffc107",
    "#8bc34a",
    "#ff9800",
    "#2196f3",
    "#f44336",
    "#673ab7",
    "#d32f2f", // Add extra unique color if not present
    "#1976d2"  // And one more just in case
  ];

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
              {entry.dataKey}: ${entry.value?.toFixed(2) || "0.00"}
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

  if (!chartData || chartData.length === 0 || topCodes.length === 0) {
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

  console.log('TopTradeCodesChart: unique trade codes:', [...new Set(data.map(d => d.trade_code))]);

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
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          mb: 3,
        }}
      >
        <TrendingUp color="primary" />
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {selectedCodes.length === 0 
            ? `Top ${topN} Trade Codes`
            : selectedCodes.length === 1
            ? selectedCodes[0]
            : `${selectedCodes.length} Selected Trade Codes`}
        </Typography>
      </Box>

      <ResponsiveContainer width="100%" height={400}>
        <LineChart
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
            tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
            stroke={theme.palette.text.secondary}
          />
          <YAxis
            label={{
              value: "Price ($)",
              angle: -90,
              position: "insideLeft",
              style: { textAnchor: "middle", fill: theme.palette.text.primary },
            }}
            tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
            stroke={theme.palette.text.secondary}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ paddingTop: "20px" }}
            iconType="line"
          />
          {topCodes.map((code, index) => (
            <Line
              key={code}
              type="monotone"
              dataKey={code}
              stroke={COLORS[index % COLORS.length]}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              name={code}
              animationDuration={1000}
              animationEasing="ease-out"
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Paper>
  );
};

export default TopTradeCodesChart;

