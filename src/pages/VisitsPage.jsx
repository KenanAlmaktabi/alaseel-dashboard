import React, { useState, useEffect } from "react";
import ReusableTable from "../components/Table/ReusableTable";
import Pagination from "../components/Pagination/PaginationComponent";
import { getVisits } from "../api/visitService";
import {
  Box,
  Typography,
  Paper,
  useTheme,
  TextField,
  InputAdornment,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton
} from "@mui/material";
import { LoadingComponent } from "../components/Loading/LoadingComponent";
import { Search, Close } from "@mui/icons-material";

export default function VisitsPage() {
  const theme = useTheme();
  const [visitsCurrentPage, setVisitsCurrentPage] = useState(1);
  const [visitsPageSize, setVisitsPageSize] = useState(10);
  const [visitsData, setVisits] = useState([]);
  const [totalVisits, setTotalVisits] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [rejectionDialogOpen, setRejectionDialogOpen] = useState(false);
  const [selectedRejectionReason, setSelectedRejectionReason] = useState('');
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchVisits();
  }, [visitsCurrentPage, visitsPageSize, token]);

  const fetchVisits = async () => {
    try {
      setLoading(true);
      const response = await getVisits(token, {
        page: visitsCurrentPage,
        size: visitsPageSize,
        search: searchTerm || undefined,
      });

      const responseData = response.data || response;
      const items = responseData.items || responseData.data || [];
      const pagination = responseData.pagination || { total: 0 };

      if (!Array.isArray(items)) {
        throw new Error("Expected array of visits");
      }

      const transformedData = items.map(item => ({
        id: item.id,
        name: item.name || 'No Name',
        address: item.address || 'No Address',
        decision: item.decision || 'N/A',
        next_step: item.next_step || 'N/A',
        regionName: item.region?.name || 'N/A',
        sellerName: item.seller?.name || 'N/A',
        storeName: item.store?.name || 'N/A',
        createdAt: item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A',
        rejection_reason: item.rejection_reason || 'لم يتم تقديم سبب' 
      }));

      setVisits(transformedData);
      setTotalVisits(pagination.total || 0);
    } catch (error) {
      console.error("Failed to fetch visits:", error);
      setVisits([]);
      setTotalVisits(0);
    } finally {
      setLoading(false);
    }
  };

  const handleRejectionClick = (reason) => {
    setSelectedRejectionReason(reason);
    setRejectionDialogOpen(true);
  };

  const handleCloseRejectionDialog = () => {
    setRejectionDialogOpen(false);
    setSelectedRejectionReason('');
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      setVisitsCurrentPage(1);
      fetchVisits();
    }
  };

  const visitColumns = [
    { 
      field: 'id', 
      headerName: 'رقم الزيارة',
      cellStyle: { fontWeight: 'bold' }
    },
    { 
      field: 'name', 
      headerName: 'اسم العميل',
      cellStyle: { fontWeight: 'medium' }
    },
    { 
      field: 'address', 
      headerName: 'العنوان',
      cellStyle: { color: 'text.secondary' }
    },
    
    { 
      field: 'next_step', 
      headerName: 'النتيجة',
      renderCell: (row) => {
        const chipStyle = {
          fontWeight: 'bold',
          borderWidth: '2px',
          minWidth: '110px',
          height: '32px',
          fontSize: '0.8125rem',
        };
        
        if (row.decision === 'accepted') {
          let arabicResult = 'تمت الزيارة';
          
          if (row.next_step) {
            const resultMap = {
              'store_created': 'تم إنشاء متجر',
              'order_created': 'تم إنشاء طلب',
              'order_requested': 'تم إنشاء طلب' 
            };
            
            arabicResult = resultMap[row.next_step] || row.next_step;
          }
          
          return (
            <Chip 
              label={arabicResult}
              color="success"
              variant="outlined"
              sx={{ 
                ...chipStyle,
                backgroundColor: 'success.light',
                color: 'success.dark'
              }}
            />
          );
        } 
        
        else if (row.decision === 'rejected') {
          return (
            <Box sx={{ textAlign: 'center' }}>
              <Chip 
                label="مرفوض"
                color="error"
                sx={{ 
                  ...chipStyle,
                  cursor: 'pointer'
                }}
                onClick={() => handleRejectionClick(row.rejection_reason)}
              />
            </Box>
          );
        }
      
        else {
          return (
            <Typography 
              variant="body2" 
              color="text.secondary"
              sx={{ fontStyle: 'italic' }}
            >
              لم يتم تحديد النتيجة
            </Typography>
          );
        }
      }
    },
    { 
      field: 'regionName', 
      headerName: 'المنطقة',
      cellStyle: { color: 'text.secondary' }
    },
    { 
      field: 'sellerName', 
      headerName: 'مندوب المبيعات',
      cellStyle: { fontWeight: 'medium' }
    },
    { 
      field: 'createdAt', 
      headerName: 'تاريخ الزيارة',
      cellStyle: { color: 'text.secondary', fontStyle: 'italic' }
    }
  ];

  const handleVisitPageChange = (newPage) => {
    setVisitsCurrentPage(newPage);
  };

  const handleVisitPageSizeChange = (newSize) => {
    setVisitsPageSize(newSize);
    setVisitsCurrentPage(1);
  };

  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f7fa', minHeight: '100vh' }}>
    
      <Paper 
        elevation={0}
        sx={{ 
          p: 3, 
          mb: 3, 
          borderRadius: 3,
          background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)',
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap',
          gap: 2
        }}>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 'bold',
              color: 'primary.main',
              textShadow: '0 1px 2px rgba(0,0,0,0.1)'
            }}
          >
            إدارة الزيارات
          </Typography>
          
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 2,
            flexWrap: 'wrap'
          }}>
            <TextField
              variant="outlined"
              size="small"
              placeholder="البحث في الزيارات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleSearch}
              sx={{ 
                width: 300,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  backgroundColor: 'white',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        </Box>
      </Paper>

  
      <ReusableTable
        title="الزيارات"
        data={visitsData}
        columns={visitColumns}
        loading={loading}
       
        sx={{
          '& .MuiTableCell-root': {
            py: 1.5,
            fontSize: '0.875rem'
          },
          '& .MuiTableHead-root': {
            '& .MuiTableCell-root': {
              fontSize: '0.9rem',
              fontWeight: 600,
              backgroundColor: 'grey.50'
            }
          }
        }}
      />

      {totalVisits > 0 && (
        <Pagination
          count={totalVisits}
          page={visitsCurrentPage}
          onPageChange={handleVisitPageChange}
          pageSize={visitsPageSize}
          onPageSizeChange={handleVisitPageSizeChange}
          pageSizeOptions={[5, 10, 25, 50]}
          showFirstLastButtons={true}
          showPageSize={true}
          showCount={true}
          sx={{ 
            mt: 3,
            '& .MuiPaginationItem-root': {
              fontSize: '0.875rem'
            }
          }}
        />
      )}

    
      <Dialog 
        open={rejectionDialogOpen} 
        onClose={handleCloseRejectionDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Typography variant="h6" component="div">
              سبب الرفض
            </Typography>
            <IconButton onClick={handleCloseRejectionDialog}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mt: 2 }}>
            {selectedRejectionReason}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseRejectionDialog} color="primary">
            إغلاق
          </Button>
        </DialogActions>
      </Dialog>

      {loading && <LoadingComponent />}
    </Box>
  );
}