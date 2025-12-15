import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    TextField,
    IconButton,
    Menu,
    MenuItem,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Grid,
    InputAdornment,
    Chip,
    Divider,
    Card,
    CardContent,
    Accordion,
    AccordionSummary,
    AccordionDetails, FormControl, InputLabel, Select
} from '@mui/material';
import { Visibility, MoreVert, Store, Search,
    ArrowDropDown, Receipt, ExpandMore } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getDriverReports } from '../api/driverReportService';
import ReusableTable from '../components/Table/ReusableTable';
import Pagination from '../components/Pagination/PaginationComponent';
import { useSnackbar } from '../hooks/useSnackbar';
import SearchIcon from "@mui/icons-material/Search";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AddButton from "../components/Buttons/AddButton";

const DriverReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [searchField, setSearchField] = useState('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(null);
  const { token } = useAuth();
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        size: pageSize,
        search: searchTerm || undefined,
      };

      const response = await getDriverReports(token, params);
      setReports(response.data.items || []);
      setTotal(response.data.pagination?.total || 0);
    } catch (error) {
      console.error('Error fetching reports:', error);
      showSnackbar('حدث خطأ في جلب تقارير السائقين', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [currentPage, pageSize, searchTerm]);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      setCurrentPage(1);
      fetchReports();
    }
  };

  const handleStatusMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleStatusMenuClose = () => {
    setAnchorEl(null);
  };

    const handleStatusFilter = (status) => {
        setStatusFilter(status);
        setCurrentPage(1);
        handleStatusMenuClose();
    };


    const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

    const getUniqueStores = (report) => {
        if (!report.split_orders || report.split_orders.length === 0) return [];

        const storesMap = new Map();

        report.split_orders.forEach(order => {
            const storeId = order.order?.store_id;
            if (storeId && !storesMap.has(storeId)) {
                storesMap.set(storeId, {
                    id: storeId,
                    orders: report.split_orders.filter(o => o.order?.store_id === storeId),
                    hasSplitOrders: report.split_orders.some(o =>
                        o.order?.store_id === storeId && o.is_split === 1
                    )
                });
            }
        });

        return Array.from(storesMap.values());
    };

  // const formatTime = (dateString) => {
  //   if (!dateString) return 'Not specified';
  //
  //   const date = new Date(dateString);
  //   return date.toLocaleTimeString('en-GB', {
  //     hour: '2-digit',
  //     minute: '2-digit',
  //     hour12: false
  //   });
  // };
  //
  // const formatDateTime = (dateString) => {
  //   if (!dateString) return 'Not specified';
  //
  //   const date = new Date(dateString);
  //   const formattedDate = date.toLocaleDateString('en-GB', {
  //     year: 'numeric',
  //     month: '2-digit',
  //     day: '2-digit'
  //   });
  //   const formattedTime = date.toLocaleTimeString('en-GB', {
  //     hour: '2-digit',
  //     minute: '2-digit',
  //     hour12: false
  //   });
  //
  //   return `${formattedDate} ${formattedTime}`;
  // };
  
  const formatDuration = (startedAt, endedAt) => {
    if (!startedAt || !endedAt) return 'Not specified';
    
    const start = new Date(startedAt);
    const end = new Date(endedAt);
    const durationMs = end - start;
    
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours === 0) {
      return `${minutes}m`;
    } else if (minutes === 0) {
      return `${hours}h`;
    } else {
      return `${hours}h ${minutes}m`;
    }
  };
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SYP'
    }).format(amount || 0);
  };

  const handleViewOrderDetails = (orderId) => {
    navigate(`${orderId}`);
  };

  const handleViewStoreDetails = (storeId) => {
    navigate(`store/${storeId}`);
  };

  const handleOpenDetails = (report) => {
    setSelectedReport(report);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedReport(null);
  };

  const columns = [
    {
      field: 'id',
      headerName: 'رقم الرحلة',
      cellStyle: { fontWeight: 'bold' }
    },
    {
      field: 'driver',
      headerName: 'السائق',
      renderCell: (row) => row.admin?.name || 'Not specified'
    },
    {
      field: 'car',
      headerName: 'الشاحنة',
      renderCell: (row) => row.car?.name || 'Not specified'
    },
    {
      field: 'cluster',
      headerName: 'التجمع',
      renderCell: (row) => {
        const clusters = row.car?.clusters || [];
        return clusters.length > 0 
          ? clusters.map(cluster => cluster.name).join(', ') 
          : 'Not specified';
      }
    },
    {
      field: 'start_date',
      headerName: 'تاريخ بدء الرحلة',
      renderCell: (row) => formatDate(row.started_at)
    },
   
    {
      field: 'end_date',
      headerName: 'تاريخ انتهاء الرحلة',
      renderCell: (row) => formatDate(row.ended_at)
    },
   
    {
      field: 'duration',
      headerName: 'المدة المستغرقة',
      renderCell: (row) => formatDuration(row.started_at, row.ended_at)
    },
    {
      field: 'orders_count',
      headerName: 'عدد الطلبات',
      renderCell: (row) => {
        const ordersCount = row.split_orders?.length || 0;
        
        return (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0.5,
              cursor: 'pointer',
              transition: 'all 0.2s ease-in-out',
              p: 1,
              borderRadius: 2,
              '&:hover': {
                backgroundColor: 'primary.light',
                '& .order-count': {
                  color: 'white',
                  transform: 'scale(1.05)'
                },
                '& .order-label': {
                  color: 'white'
                }
              }
            }}
            onClick={() => handleOpenDetails(row)}
          >
          
            <Box
              className="order-count"
              sx={{
                position: 'relative',
                width: 40,
                height: 40,
                backgroundColor: ordersCount > 0 ? 'primary.main' : 'grey.400',
                color: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                fontWeight: 'bold',
                boxShadow: ordersCount > 0 ? '0 4px 8px rgba(25, 118, 210, 0.3)' : 'none',
                transition: 'all 0.2s ease-in-out'
              }}
            >
              {ordersCount}
            
              {ordersCount > 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    width: 8,
                    height: 8,
                    backgroundColor: 'success.main',
                    borderRadius: '50%',
                    border: '2px solid white'
                  }}
                />
              )}
            </Box>
            
           
            <Typography
              className="order-label"
              variant="caption"
              sx={{
                color: ordersCount > 0 ? 'primary.main' : 'grey.600',
                fontWeight: 'medium',
                fontSize: '11px',
                transition: 'all 0.2s ease-in-out',
                textAlign:'center'
              }}
            >
              {ordersCount > 0 ? 'رؤية تفاصيل الطلب' : 'لاتوجد طلبات'}
            </Typography>
          </Box>
        );
      }
    },
   
  ];
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f7fa', minHeight: '100vh' }}>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4" gutterBottom>
                تقارير السائقين
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <FormControl sx={{ minWidth: 120, mr: 1 }} size="small">
                        <InputLabel>البحث حسب</InputLabel>
                        <Select
                            value={searchField}
                            onChange={(e) => setSearchField(e.target.value)}
                            label="البحث حسب"
                        >
                            <MenuItem value="name">الاسم</MenuItem>
                            {/*<MenuItem value="type">نوع العرض</MenuItem>*/}
                        </Select>
                    </FormControl>
                    {searchField === 'type' && (
                        <FormControl sx={{ minWidth: 120, mr: 1 }} size="small">
                            <InputLabel>تصفية النوع</InputLabel>
                            <Select
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                label="البحث حسب"
                            >
                                <MenuItem value="discount">خصم</MenuItem>
                                <MenuItem value="package">باقة</MenuItem>
                            </Select>
                        </FormControl>
                    )}
                    {searchField === 'name' && (<TextField
                        variant="outlined"
                        size="small"
                        placeholder={`ابحث حسب ${searchField}...`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleSearch}
                        sx={{width: 300}}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon/>
                                </InputAdornment>
                            ),
                        }}
                    />)}
                </Box>

                <IconButton onClick={handleStatusMenuOpen}>
                    <MoreVertIcon />
                </IconButton>
                <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleStatusMenuClose}
                >
                    <MenuItem onClick={() => handleStatusFilter(null)}>جميع الرحلات</MenuItem>
                    <MenuItem onClick={() => handleStatusFilter(1)}>الرحلات النشطة</MenuItem>
                    <MenuItem onClick={() => handleStatusFilter(0)}>الرحلات المكتملة</MenuItem>
                </Menu>
            </Box>
        </Box>

     
      <ReusableTable
        title="رحلات السائقين"
        data={reports}
        columns={columns}
        loading={loading}
        customHeader={
          <Chip 
            label={`إجمالي الرحلات: ${total}`} 
            color="primary" 
            variant="outlined"
            sx={{ 
              fontWeight: 'bold',
              fontSize: '0.9rem'
            }}
          />
        }
      />
      {total > 0 && (
        <Pagination
          count={total}
          page={currentPage}
          onPageChange={handlePageChange}
          pageSize={pageSize}
          onPageSizeChange={handlePageSizeChange}
          pageSizeOptions={[5, 10, 25, 50]}
          showFirstLastButtons={true}
          showPageSize={true}
          showCount={true}
          sx={{ mt: 3 }}
        />
      )}


        <Dialog
            open={openDialog}
            onClose={handleCloseDialog}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: 'hidden'
                }
            }}
        >
            <DialogTitle sx={{
                backgroundColor: 'primary.main',
                color: 'white',
                textAlign: 'center',
                py: 2
            }}>
                <Typography variant="h5" fontWeight="bold">
                    تفاصيل الطلبات - الرحلة #{selectedReport?.id}
                </Typography>
            </DialogTitle>

            <DialogContent sx={{ p: 3 }}>
                {selectedReport && (
                    <Box sx={{ mt: 2 }}>
                        {/* قسم المتاجر الفريدة */}
                        {selectedReport.split_orders?.length > 0 && (
                            <Card sx={{
                                mb: 3,
                                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                                borderRadius: 2,
                                overflow: 'hidden'
                            }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                                        المتاجر في هذه الرحلة
                                    </Typography>

                                    {getUniqueStores(selectedReport).map((store, index) => (
                                        <Accordion key={store.id} sx={{ mb: 1, borderRadius: 1 }}>
                                            <AccordionSummary expandIcon={<ExpandMore />}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                                    <Typography variant="subtitle1">
                                                        المتجر #{store.id}
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <Chip
                                                            label={`${store.orders.length} طلب`}
                                                            size="small"
                                                            color="primary"
                                                            variant="outlined"
                                                        />
                                                        {store.hasSplitOrders && (
                                                            <Chip
                                                                label="يحتوي على طلبات جزئية"
                                                                size="small"
                                                                color="warning"
                                                                variant="outlined"
                                                            />
                                                        )}
                                                    </Box>
                                                </Box>
                                            </AccordionSummary>
                                            <AccordionDetails>
                                                <Box sx={{ mb: 2 }}>
                                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                                        عدد الطلبات لهذا المتجر: {store.orders.length}
                                                    </Typography>
                                                    <Button
                                                        variant="outlined"
                                                        startIcon={<Store />}
                                                        onClick={() => handleViewStoreDetails(store.id)}
                                                        sx={{
                                                            borderRadius: 2,
                                                            mt: 1,
                                                            fontWeight: 'bold'
                                                        }}
                                                    >
                                                        الذهاب إلى المتجر
                                                    </Button>
                                                </Box>

                                                <Divider sx={{ my: 1 }} />
                                            </AccordionDetails>
                                        </Accordion>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
        {selectedReport.split_orders?.length > 0 && (
          <Card sx={{ 
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            borderRadius: 2,
            overflow: 'hidden'
          }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ 
                fontWeight: 'bold',
                mb: 3,
                textAlign: 'center',
                borderBottom: '2px solid',
                borderColor: 'primary.light',
                pb: 1
              }}>
                معلومات الفاتورة الإجمالية للرحلة
              </Typography>
              
          
              {(() => {
                const totalOrders = selectedReport.split_orders?.length || 0;
                const totalPriceSum = selectedReport.split_orders?.reduce((sum, order) => 
                  sum + (parseFloat(order.order?.total_price) || 0), 0);
                const finalTotalSum = selectedReport.split_orders?.reduce((sum, order) => 
                  sum + (parseFloat(order.order?.final_total) || 0), 0);
                const hasCoupon = selectedReport.split_orders?.some(order => order.order?.coupon_id);
                
                return (
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ 
                        p: 2, 
                        backgroundColor: 'grey.50', 
                        borderRadius: 2,
                        height: '100%',
                        textAlign: 'center'
                      }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          عدد الطلبات:
                        </Typography>
                        <Typography variant="h5" fontWeight="bold" color="primary">
                          {totalOrders}
                        </Typography>
                      </Box>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Box sx={{ 
                        p: 2, 
                        backgroundColor: 'success.light', 
                        borderRadius: 2,
                        color: 'white',
                        height: '100%',
                        textAlign: 'center'
                      }}>
                        <Typography variant="body2" gutterBottom>
                          إجمالي المبلغ:
                        </Typography>
                        <Typography variant="h5" fontWeight="bold">
                          {formatCurrency(totalPriceSum)}
                        </Typography>
                      </Box>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Box sx={{ 
                        p: 2, 
                        backgroundColor: 'primary.light', 
                        borderRadius: 2,
                        color: 'white',
                        height: '100%',
                        textAlign: 'center'
                      }}>
                        <Typography variant="body2" gutterBottom>
                          إجمالي المبلغ النهائي:
                        </Typography>
                        <Typography variant="h5" fontWeight="bold">
                          {formatCurrency(finalTotalSum)}
                        </Typography>
                      </Box>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Box sx={{ 
                        p: 2, 
                        backgroundColor: 'error.light', 
                        borderRadius: 2,
                        color: 'white',
                        height: '100%',
                        textAlign: 'center'
                      }}>
                        <Typography variant="body2" gutterBottom>
                          الفرق بسبب الخصومات:
                        </Typography>
                        <Typography variant="h5" fontWeight="bold">
                          {formatCurrency(totalPriceSum - finalTotalSum)}
                        </Typography>
                      </Box>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Divider sx={{ my: 2 }} />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'center', 
                        alignItems: 'center',
                        flexDirection: 'column',
                        gap: 1
                      }}>
                        <Typography variant="body2">
                          احتوى على قسائم:
                        </Typography>
                        <Chip 
                          label={hasCoupon ? 'نعم' : 'لا'} 
                          color={hasCoupon ? "success" : "default"} 
                          sx={{ 
                            fontWeight: 'bold',
                            fontSize: '1rem',
                            px: 2,
                            py: 1
                          }} 
                        />
                      </Box>
                    </Grid>
                  </Grid>
                );
              })()}
            </CardContent>
          </Card>
        )}
      

<Card sx={{ 
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
  borderRadius: '12px',
  overflow: 'hidden'
}}>
  <CardContent sx={{ p: 3 }}>
    <Typography 
      variant="h5" 
      gutterBottom 
      sx={{ 
        fontWeight: 'bold',
        color: 'primary.main',
        mb: 3,
        textAlign: 'center',
        borderBottom: '2px solid',
        borderColor: 'primary.light',
        pb: 1
      }}
    >
      قائمة الطلبات ({selectedReport.split_orders?.length || 0})
    </Typography>
    
    {selectedReport.split_orders?.length === 0 ? (
      <Box sx={{ 
        textAlign: 'center', 
        py: 4,
        color: 'text.secondary'
      }}>
        <Receipt sx={{ fontSize: 48, mb: 1, opacity: 0.5 }} />
        <Typography variant="body1">لا توجد طلبات لعرضها</Typography>
      </Box>
    ) : (
      selectedReport.split_orders?.map((order, index) => (
        <Box 
          key={order.id} 
          sx={{ 
            mb: 3, 
            p: 3, 
            border: '1px solid', 
            borderColor: 'grey.200',
            borderRadius: 2,
            backgroundColor: 'background.paper',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.08)',
              borderColor: 'primary.light'
            }
          }}
        >
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            mb: 2,
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2
          }}>
              { order.is_split ? <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                     الجزء #{order.id} من الطلب # {order.order_id} :
                  </Typography>:
                  <Typography variant="h6" sx={{fontWeight: 'bold'}}>
                      الطلب #{order.order_id} :
                  </Typography>}
            <Button
              variant="contained"
              size="medium"
              startIcon={<Receipt />}
              onClick={() => handleViewOrderDetails(order.order_id)}
              sx={{
                borderRadius: 2,
                px: 3,
                fontWeight: 'bold',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.12)'
              }}
            >
              تفاصيل الطلب
            </Button>
          </Box>
          
          <Grid container spacing={2}>
            <Grid item xs={12} md={6} lg={3}>
              <Box sx={{ 
                p: 1.5, 
                backgroundColor: 'grey.50', 
                borderRadius: 2,
                height: '100%'
              }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  معرف الطلب:
                </Typography>
                <Typography variant="body1" fontWeight="medium">
                  {order.order_id}
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6} lg={3}>
              <Box sx={{ 
                p: 1.5, 
                backgroundColor: 'grey.50', 
                borderRadius: 2,
                height: '100%'
              }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  الحجم:
                </Typography>
                <Typography variant="body1" fontWeight="medium">
                  {order.total_volume} م³
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6} lg={3}>
              <Box sx={{ 
                p: 1.5, 
                backgroundColor: 'success.light', 
                borderRadius: 2,
                color: 'white',
                height: '100%'
              }}>
                <Typography variant="body2" gutterBottom>
                  المبلغ الإجمالي:
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {formatCurrency(order.order?.total_price)}
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6} lg={3}>
              <Box sx={{ 
                p: 1.5, 
                backgroundColor: 'primary.light', 
                borderRadius: 2,
                color: 'white',
                height: '100%'
              }}>
                <Typography variant="body2" gutterBottom>
                  المبلغ النهائي:
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {formatCurrency(order.order?.final_total)}
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6} lg={3}>
              <Box sx={{ 
                p: 1.5, 
                backgroundColor: 'error.light', 
                borderRadius: 2,
                color: 'white',
                height: '100%'
              }}>
                <Typography variant="body2" gutterBottom>
                  الخصم:
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {formatCurrency((order.order?.total_price || 0) - (order.order?.final_total || 0))}
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6} lg={3}>
              <Box sx={{ 
                p: 1.5, 
                backgroundColor: 'warning.light', 
                borderRadius: 2,
                color: 'white',
                height: '100%'
              }}>
                <Typography variant="body2" gutterBottom>
                  القسيمة:
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {order.order?.coupon_id || 'لا يوجد'}
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6} lg={3}>
              <Box sx={{ 
                p: 1.5, 
                backgroundColor: 'grey.50', 
                borderRadius: 2,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                height: '100%'
              }}>
                {/*<Typography variant="body2" color="text.secondary" gutterBottom>*/}
                {/*  الحالة:*/}
                {/*</Typography>*/}
                {/*<Chip */}
                {/*  label="مكتمل" */}
                {/*  color="success" */}
                {/*  sx={{ */}
                {/*    fontWeight: 'bold',*/}
                {/*    width: 'fit-content'*/}
                {/*  }} */}
                {/*/>*/}
              </Box>
            </Grid>
          </Grid>
        </Box>
      ))
    )}
  </CardContent>
</Card>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="primary">
            إغلاق
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DriverReportsPage;