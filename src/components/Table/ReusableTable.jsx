import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Divider,
    Button,
    CircularProgress,
    Box, Typography
} from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';
import AddButton from '../Buttons/AddButton';
import React from "react";

const ReusableTable = ({
  title,
  hideTitle = false,
  data,
  columns,
  onAdd,
  onEdit,
  onDelete,
  headerStyle = {},
  bodyStyle = {},
  onToggleState,
  columnWidths = {},
  onViewMore ,
  loading = false,
  customHeader,
}) => {
  const renderCellContent = (row, column) => {
    if (column.renderCell) {
      return column.renderCell(row);
    }
    if (column.field === 'status' || 'is_active' && typeof row[column.field] === 'boolean') {
      return (
        <Button
          variant="contained"
          size="small"
          sx={{
            backgroundColor: row.status ||row.is_active? '#32ce56' : 'grey.500',
            '&:hover': {
              backgroundColor: row.status ||row.is_active? '#28a745' : 'grey.600',
            },
            textTransform: 'none',
            fontWeight: 'bold',
            borderRadius: 2,
            px: 2,
            py: 0.5
          }}
          disabled={loading}
          onClick={() => onToggleState && onToggleState(row)}
        >
          {row.status ||row.is_active ? 'Active' : 'Inactive'}
        </Button>
      );
    }

  
    if (column.field === 'viewMore' && onViewMore) {
      return (
        <Button
          variant="outlined"
          size="small"
          sx={{
            textTransform: 'none',
            fontWeight: 'bold',
            borderRadius: 2,
            px: 2,
            py: 0.5,
            borderColor: 'primary.main',
            color: 'primary.main',
            '&:hover': {
              color : 'white',
              backgroundColor: 'primary.light',
              borderColor: 'primary.dark'
            }
          }}
          onClick={() => onViewMore(row)}
        >
          {row[column.field]}
        </Button>
      );
    }

    return row[column.field];
  };

  return (
    <TableContainer component={Paper} sx={{ mb: 3, p: 3, boxShadow: "2px 5px 8px gray", borderRadius: 5 }}>
      {!hideTitle && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <p style={{ fontWeight: "600", padding: "10px", fontSize: "20px", color: "black" }}>
                {title}
              </p>
              {customHeader}
            </div>
            {onAdd && <AddButton onAdd={onAdd} />}
          </div>
          <Divider sx={{ bgcolor: "rgb(204, 203, 203)", height: 2, my: 0.5 }} />
        </>
      )}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) :data.length === 0 ? (
          <Box sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: '200px',
              border: '1px dashed #ccc',
              borderRadius: '4px'
          }}>
              <Typography variant="h6" color="textSecondary">
                  No Items found!
              </Typography>
          </Box>
      ) : (
        <Table sx={{
          '& .MuiTableRow-root': {
            '&:not(:last-child)': { borderBottom: 'none' }
          },
          '& .MuiTableCell-root': {
            borderBottom: 'none',
            padding: '8px 16px',
            whiteSpace: 'normal',
            wordWrap: 'break-word',
          },
          tableLayout: 'fixed'
        }}>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell
                key={column.field}
                sx={{
                  color: 'rgb(153, 150, 150)',
                  fontSize: "17px",
                  width: columnWidths[column.field] || 'auto',
                  ...headerStyle
                }}
              >
                {column.headerName}
              </TableCell>
            ))}
            {(onEdit || onDelete || onToggleState) && <TableCell sx={{ width: '120px' }}></TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((row, rowIndex) => (
            <TableRow key={row.id || rowIndex} hover sx={{ '&:hover': { backgroundColor: 'action.hover' } }}>
              {columns.map((column) => (
                <TableCell
                  key={column.field}
                  sx={{
                    color: 'rgb(0, 0, 0)',
                    fontSize: "15px",
                    fontWeight: '500',
                    width: columnWidths[column.field] || 'auto',
                    ...(typeof column.cellStyle === 'function' ? column.cellStyle(row) : column.cellStyle || {}),
                    ...bodyStyle
                  }}
                >
                  {renderCellContent(row, column)}
                </TableCell>
              ))}
              {(onEdit || onDelete) && (
                <TableCell sx={{ width: '120px' }}>
                  {onEdit && <IconButton onClick={() => onEdit(row)}><Edit /></IconButton>}
                  {onDelete && <IconButton sx={{ color: "rgb(238, 49, 49)" }} onClick={() => onDelete(row)}><Delete /></IconButton>}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
        </Table>
      )}
    </TableContainer>
  );
};

export default ReusableTable;