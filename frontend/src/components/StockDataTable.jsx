import React, { useState, useCallback, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  TablePagination,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  TableSortLabel,
  Chip,
  Skeleton,
  Typography,
  useTheme,
  alpha,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Close as CloseIcon,
  Search as SearchIcon,
  ArrowUpward,
  ArrowDownward,
} from "@mui/icons-material";
import { formatDate, formatPrice } from "../utils/dataUtils";

/**
 * Enhanced Editable Stock Data Table Component
 * Features:
 * - Sortable columns
 * - Inline editing
 * - Pagination
 * - Search/filter
 * - Responsive design
 * - Modern styling with hover effects
 */
const StockDataTable = ({
  data = [],
  loading = false,
  total = 0,
  page = 1,
  pageSize = 50,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete,
  onSearch,
}) => {
  const theme = useTheme();
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [sortConfig, setSortConfig] = useState({
    field: "id",
    order: "asc",
  });
  const [editError, setEditError] = useState(null);

  // Handle sorting
  const handleSort = useCallback((field) => {
    setSortConfig((prev) => ({
      field,
      order:
        prev.field === field && prev.order === "asc" ? "desc" : "asc",
    }));
  }, []);

  // Sort and filter data
  const sortedData = useMemo(() => {
    if (!data.length) return [];
    
    // First apply search filter
    let filtered = data;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = data.filter((item) => {
        return (
          String(item.id).toLowerCase().includes(term) ||
          String(item.date).toLowerCase().includes(term) ||
          String(item.trade_code).toLowerCase().includes(term) ||
          String(item.open).toLowerCase().includes(term) ||
          String(item.high).toLowerCase().includes(term) ||
          String(item.low).toLowerCase().includes(term) ||
          String(item.close).toLowerCase().includes(term) ||
          String(item.volume).toLowerCase().includes(term)
        );
      });
    }
    
    // Then sort
    const sorted = [...filtered].sort((a, b) => {
      const aVal = a[sortConfig.field];
      const bVal = b[sortConfig.field];
      const multiplier = sortConfig.order === "asc" ? 1 : -1;

      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      if (typeof aVal === "string") {
        return aVal.localeCompare(bVal) * multiplier;
      }
      return (aVal - bVal) * multiplier;
    });
    return sorted;
  }, [data, sortConfig, searchTerm]);

  // Handle edit start
  const handleEditStart = useCallback((row) => {
    console.log('StockDataTable: Editing row:', row);
    setEditingId(row.id);
    setEditData(row);
  }, []);

  // Handle edit cancel
  const handleEditCancel = useCallback(() => {
    setEditingId(null);
    setEditData({});
  }, []);

  // Handle field change in edit mode
  const handleFieldChange = useCallback((field, value) => {
    setEditData((prev) => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  // Handle edit save
  const handleSave = useCallback(async () => {
    setSaveLoading(true);
    try {
      // Only send allowed fields for update (do NOT include id)
      const { date, trade_code, open, high, low, close, volume } = editData;
      const cleanedEditData = { date, trade_code, open, high, low, close, volume };
      const result = await onEdit(editingId, cleanedEditData);
      console.log('StockDataTable: Edit result:', result);
      setEditingId(null);
      setEditData({});
      setEditError(null);
    } catch (error) {
      console.error('Error saving data:', error);
      setEditError(error?.message || 'Failed to edit record');
    } finally {
      setSaveLoading(false);
    }
  }, [editingId, editData, onEdit]);

  // Handle search
  const handleSearch = useCallback(
    (e) => {
      const term = e.target.value;
      setSearchTerm(term);
      onSearch?.(term);
    },
    [onSearch]
  );

  // Handle delete confirmation
  const handleDeleteConfirm = useCallback(async () => {
    setSaveLoading(true);
    try {
      await onDelete(deleteConfirmId);
      setDeleteConfirmId(null);
    } catch (error) {
      console.error("Error deleting data:", error);
    } finally {
      setSaveLoading(false);
    }
  }, [deleteConfirmId, onDelete]);

  const columns = [
    { field: "id", label: "ID", width: 80, sortable: true },
    { field: "date", label: "Date", width: 120, sortable: true },
    { field: "trade_code", label: "Trade Code", width: 140, sortable: true },
    { field: "open", label: "Open", width: 100, sortable: true },
    { field: "high", label: "High", width: 100, sortable: true },
    { field: "low", label: "Low", width: 100, sortable: true },
    { field: "close", label: "Close", width: 100, sortable: true },
    { field: "volume", label: "Volume", width: 120, sortable: true },
    { field: "actions", label: "Actions", width: 120, sortable: false },
  ];

  const SortIcon = ({ direction }) => {
    if (!direction) return null;
    return direction === "asc" ? (
      <ArrowUpward fontSize="small" />
    ) : (
      <ArrowDownward fontSize="small" />
    );
  };

  return (
    <Box sx={{ width: "100%" }}>
      {/* Enhanced Search Bar */}
      <Box
        sx={{
          mb: 3,
          position: "relative",
        }}
      >
        <TextField
          placeholder="Search by trade code, date, or any field..."
          variant="outlined"
          size="medium"
          fullWidth
          value={searchTerm}
          onChange={handleSearch}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: "text.secondary" }} />,
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
              transition: "all 0.3s ease",
              "&:hover": {
                boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.2)}`,
              },
              "&.Mui-focused": {
                boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.3)}`,
              },
            },
          }}
        />
      </Box>

      {/* Enhanced Table */}
      {editError && (
        <Box sx={{ mb: 2 }}>
          <Typography color="error" variant="body2">Edit error: {editError}</Typography>
        </Box>
      )}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`,
          overflow: "auto",
          maxHeight: "70vh",
        }}
      >
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell
                  key={col.field}
                  sx={{
                    width: col.width,
                    fontWeight: 700,
                    backgroundColor: theme.palette.mode === "dark" 
                      ? alpha(theme.palette.background.paper, 0.8)
                      : alpha(theme.palette.primary.main, 0.05),
                    color: "text.primary",
                    borderBottom: `2px solid ${theme.palette.divider}`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {col.sortable ? (
                    <TableSortLabel
                      active={sortConfig.field === col.field}
                      direction={
                        sortConfig.field === col.field
                          ? sortConfig.order
                          : "asc"
                      }
                      onClick={() => handleSort(col.field)}
                      sx={{
                        "& .MuiTableSortLabel-icon": {
                          opacity: sortConfig.field === col.field ? 1 : 0.5,
                        },
                        "&:hover": {
                          color: "primary.main",
                        },
                      }}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <TableRow key={idx}>
                  {columns.map((col) => (
                    <TableCell key={col.field}>
                      <Skeleton variant="text" width="100%" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : sortedData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  align="center"
                  sx={{ py: 6 }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <Typography variant="h6" color="text.secondary">
                      No data found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Try adjusting your search or filters
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              sortedData.map((row, idx) => (
                <TableRow
                  key={row.id}
                  sx={{
                    "&:nth-of-type(even)": {
                      backgroundColor:
                        theme.palette.mode === "dark"
                          ? alpha(theme.palette.background.paper, 0.3)
                          : alpha(theme.palette.primary.main, 0.02),
                    },
                    transition: "background-color 0.2s ease",
                    "&:hover": {
                      backgroundColor:
                        theme.palette.mode === "dark"
                          ? alpha(theme.palette.primary.main, 0.1)
                          : alpha(theme.palette.primary.main, 0.05),
                    },
                  }}
                >
                  {/* ID */}
                  <TableCell>
                    <Chip
                      label={row.id}
                      size="small"
                      variant="outlined"
                      sx={{ fontWeight: 500 }}
                    />
                  </TableCell>

                  {/* Date */}
                  <TableCell>
                    {editingId === row.id ? (
                      <TextField
                        type="date"
                        size="small"
                        value={editData.date || ""}
                        onChange={(e) =>
                          handleFieldChange("date", e.target.value)
                        }
                        InputLabelProps={{ shrink: true }}
                        sx={{ width: "100%" }}
                      />
                    ) : (
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {formatDate(row.date)}
                      </Typography>
                    )}
                  </TableCell>

                  {/* Trade Code */}
                  <TableCell>
                    {editingId === row.id ? (
                      <TextField
                        size="small"
                        value={editData.trade_code || ""}
                        onChange={(e) =>
                          handleFieldChange("trade_code", e.target.value)
                        }
                        sx={{ width: "100%" }}
                      />
                    ) : (
                      <Chip
                        label={row.trade_code}
                        size="small"
                        color="primary"
                        variant="outlined"
                        sx={{ fontWeight: 600 }}
                      />
                    )}
                  </TableCell>

                  {/* Open */}
                  <TableCell>
                    {editingId === row.id ? (
                      <TextField
                        type="number"
                        size="small"
                        inputProps={{ step: "0.01" }}
                        value={editData.open || ""}
                        onChange={(e) =>
                          handleFieldChange("open", parseFloat(e.target.value))
                        }
                        sx={{ width: "100%" }}
                      />
                    ) : (
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {formatPrice(row.open)}
                      </Typography>
                    )}
                  </TableCell>

                  {/* High */}
                  <TableCell>
                    {editingId === row.id ? (
                      <TextField
                        type="number"
                        size="small"
                        inputProps={{ step: "0.01" }}
                        value={editData.high || ""}
                        onChange={(e) =>
                          handleFieldChange("high", parseFloat(e.target.value))
                        }
                        sx={{ width: "100%" }}
                      />
                    ) : (
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          color: theme.palette.success.main,
                        }}
                      >
                        {formatPrice(row.high)}
                      </Typography>
                    )}
                  </TableCell>

                  {/* Low */}
                  <TableCell>
                    {editingId === row.id ? (
                      <TextField
                        type="number"
                        size="small"
                        inputProps={{ step: "0.01" }}
                        value={editData.low || ""}
                        onChange={(e) =>
                          handleFieldChange("low", parseFloat(e.target.value))
                        }
                        sx={{ width: "100%" }}
                      />
                    ) : (
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          color: theme.palette.error.main,
                        }}
                      >
                        {formatPrice(row.low)}
                      </Typography>
                    )}
                  </TableCell>

                  {/* Close */}
                  <TableCell>
                    {editingId === row.id ? (
                      <TextField
                        type="number"
                        size="small"
                        inputProps={{ step: "0.01" }}
                        value={editData.close || ""}
                        onChange={(e) =>
                          handleFieldChange("close", parseFloat(e.target.value))
                        }
                        sx={{ width: "100%" }}
                      />
                    ) : (
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {formatPrice(row.close)}
                      </Typography>
                    )}
                  </TableCell>

                  {/* Volume */}
                  <TableCell>
                    {editingId === row.id ? (
                      <TextField
                        type="number"
                        size="small"
                        value={editData.volume || ""}
                        onChange={(e) =>
                          handleFieldChange(
                            "volume",
                            parseInt(e.target.value, 10)
                          )
                        }
                        sx={{ width: "100%" }}
                      />
                    ) : (
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {row.volume.toLocaleString()}
                      </Typography>
                    )}
                  </TableCell>

                  {/* Actions */}
                  <TableCell align="right">
                    <Box sx={{ display: "flex", gap: 1 }}>
                      {editingId === row.id ? (
                        <>
                          <Tooltip title="Save">
                            <IconButton
                              size="small"
                              onClick={handleSave}
                              disabled={saveLoading}
                              color="primary"
                            >
                              <SaveIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Cancel">
                            <IconButton
                              size="small"
                              onClick={handleEditCancel}
                              disabled={saveLoading}
                              color="error"
                            >
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
                      ) : (
                        <>
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              onClick={() => handleEditStart(row)}
                              disabled={saveLoading}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              onClick={() => setDeleteConfirmId(row.id)}
                              disabled={saveLoading}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Enhanced Pagination */}
      <TablePagination
        rowsPerPageOptions={[10, 25, 50, 100]}
        component="div"
        count={total}
        rowsPerPage={pageSize}
        page={page - 1}
        onPageChange={(e, newPage) => onPageChange?.(newPage + 1)}
        onRowsPerPageChange={(e) =>
          onPageSizeChange?.(parseInt(e.target.value, 10))
        }
        sx={{
          mt: 2,
          "& .MuiTablePagination-toolbar": {
            flexWrap: "wrap",
            gap: 1,
          },
        }}
      />

      {/* Enhanced Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmId !== null}
        onClose={() => setDeleteConfirmId(null)}
        PaperProps={{
          sx: {
            borderRadius: 2,
            minWidth: { xs: "90%", sm: 400 },
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Delete Record</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this record? This action cannot be
            undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 1 }}>
          <Button
            onClick={() => setDeleteConfirmId(null)}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={saveLoading}
            sx={{ borderRadius: 2 }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StockDataTable;
