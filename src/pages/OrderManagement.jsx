import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  Paper, 
  Divider, 
  Button, 
  Grid, 
  Chip, 
  Avatar, 
  Slide, 
  Fade, 
  Stepper, 
  Step,
  StepLabel,
  CircularProgress,
  Modal,
  Collapse
} from '@mui/material';
import { Check, LocalShipping, Inventory, Close, AccessTime } from '@mui/icons-material';
import { motion } from 'framer-motion';
import ReusableTable from '../components/Table/ReusableTable';
import { fetchOrderDetails, acceptOrder, cancelOrder } from '../api/ordersApi';
import { useAuth } from '../contexts/AuthContext';
import './OrderManagement.css';

const OrderManagement = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [orderData, setOrderData] = useState({
    items: [],
    store: {},
    status: {},
    created_at: '',
    final_total: 0,
    id: ''
  });
  const [loading, setLoading] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});

  const modalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
    p: 3,
    borderRadius: '16px',
    border: 'none',
    outline: 'none',
    maxHeight: '90vh',
    overflowY: 'auto'
  };

  const handleProductClick = async (productId) => {
    navigate(`products/${productId}`);
  };

  const handleOfferClick = async (offerId) => {
    navigate(`offers/${offerId}`);
  };

  const handleVariantClick = (variant) => {
    setSelectedVariant(variant);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedVariant(null);
  };

  useEffect(() => {
    const loadOrderDetails = async () => {
      try {
        const response = await fetchOrderDetails(token, orderId);
        setOrderData({
          ...response.data,
          items: response.data.items || []
        });
      } catch (error) {
        console.error('Error loading order details:', error);
      } finally {
        setLoading(false);
      }
    };

    loadOrderDetails();
  }, [orderId, token]);

  const currentStatus = orderData.status?.name_en || 'In process';

  const statusSteps = [
    { label: 'قيد المعالجة', icon: <AccessTime />, completed: currentStatus !== 'In process' },
    { label: 'قيد التغليف', icon: <Inventory />, completed: ['Packaging in progress', 'Delivery is in progress', 'Delivered'].includes(currentStatus) },
    { label: 'قيد التوصيل', icon: <LocalShipping />, completed: ['Delivery is in progress', 'Delivered'].includes(currentStatus) },
    { label: 'تم التسليم', icon: <Check />, completed: currentStatus === 'Delivered' },
    { label: 'تم الإلغاء', icon: <Close /> }
  ];

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-sy', {
        style: 'decimal',
        maximumFractionDigits: 0
    }).format(amount) + ' ل.س';
  };

  const getStatusColor = (status , isChip) => {
    const colors = 
    isChip?
    {
      'In process': { text: '#ffffff', background: '#6c757d' },
      'Packaging in progress': { text: '#ffffff', background: '#17a2b8' },
      'Delivery is in progress': { text: '#ffffff', background: '#fd7e14' },
      'Delivered': { text: '#ffffff', background: '#28a745' },
      'canceled': { text: '#ffffff', background: '#dc3545' }
    }:
    {
      'قيد المعالجة': { text: '#ffffff', background: '#6c757d' },
      'قيد التغليف': { text: '#ffffff', background: '#17a2b8' },
      'قيد التوصيل': { text: '#ffffff', background: '#fd7e14' },
      'تم التسليم': { text: '#ffffff', background: '#28a745' },
      'تم الإلغاء': { text: '#ffffff', background: '#dc3545' }
    };
    return colors[status] || { text: '#000000', background: '#f8f9fa' };
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleStatusChange = async (newStatus) => {
    setIsAnimating(true);
    try {
      if (newStatus === 'canceled') {
        await cancelOrder(token, orderId);
      } else if (newStatus === 'Packaging in progress') {
        await acceptOrder(token, orderId);
      }
      
      const response = await fetchOrderDetails(token, orderId);
      setOrderData({
        ...response.data,
        items: response.data.items || []
      });
    } catch (error) {
      console.error('Error updating order status:', error);
    } finally {
      setIsAnimating(false);
    }
  }
  const getItemName = (item) => {
    if (item.offer_id !== null) {
      return item.offer?.name || 'Offer';
    } else if (item.product_variant_id !== null) {
      return `${item.variant?.product?.name || 'Product'}`;
    } else {
      return item.product?.name || 'Product';
    }
  };

  const getItemImage = (item) => {
    if (item.offer_id !== null) {
      return item.offer?.image || '';
    } else if (item.product_variant_id !== null) {
      return item.variant?.product?.image || '';
    } else {
      return item.product?.image || '';
    }
  };

  const itemsColumns = [
    {
      field: 'image',
      headerName: 'الصورة',
      renderCell: (row) => {
        return (
          <motion.div whileHover={{ scale: 1.05 }}>
            <Avatar 
              src={getItemImage(row)} 
              alt={getItemName(row)} 
              className="product-avatar"
            />
          </motion.div>
        );
      },
      width: 100
    },
    { 
      field: 'name', 
      headerName: 'العنصر',
      renderCell: (row) => (
        <Typography className="product-name">
          {getItemName(row)}
        </Typography>
      ),
      width: 200
    },
    { 
      field: 'amount', 
      headerName: 'الكمية',
      renderCell: (row) => (
        <Chip 
          label={row.quantity} 
          className="amount-chip"
        />
      ),
      width: 100
    },
    { 
      field: 'price', 
      headerName: 'السعر',
      renderCell: (row) => (
        <Typography className="product-price">
          {formatPrice(row.price || 0)}
        </Typography>
      ),
      width: 100
    },
    
    {
      field: 'total',
      headerName: 'المجموع',
      renderCell: (row) => {
        const price = parseFloat(row.price) || 0;
        const quantity = row.quantity || 0;
        return (
          <Typography className="product-total">
            {formatPrice(price * quantity)}
          </Typography>
        );
      },
      width: 100
    },
    {
      field: 'actions',
      headerName: 'التفاصيل',
      renderCell: (row) => (
        <Button
          variant="outlined"
          size="small"
          onClick={() => {
            if (row.variant_attributes) {
          
              handleVariantClick(row.variant_attributes);
            } else {
              console.log("id id id id ",row)
              if(row.product_id === null){
                handleOfferClick(row.offer_id);
              }else{
                handleProductClick(row.product_id);
              }

          }
        }
        }
          sx={{
            textTransform: 'none',
            fontWeight: 500
          }}
        >
          {row.variant_attributes ? 'عرض المتغير' : 'عرض التفاصيل'}
        </Button>
      ),
      width: 120
    }
  ];

  const renderItemDetails = (item) => {
    if (item.variant_attributes) {
      return null; 
    } else if (item.offer_id !== null) {
      return (
        <Box sx={{ p: 2, backgroundColor: '#f9f9f9', borderRadius: '8px', mt: 1 }}>
          <Typography variant="subtitle2">تفاصيل العرض:</Typography>
          <Typography variant="body2">{item.offer?.description || 'لا توجد تفاصيل إضافية متاحة'}</Typography>
        </Box>
      );
    } else {
      return (
        <Box sx={{ p: 2, backgroundColor: '#f9f9f9', borderRadius: '8px', mt: 1 }}>
          <Typography variant="subtitle2">تفاصيل المنتج:</Typography>
          <Typography variant="body2">{item.product?.description || 'لا توجد تفاصيل إضافية متاحة'}</Typography>
        </Box>
      );
    }
  };

  const activeStep = statusSteps.findIndex(step => step.label === currentStatus);
  const isCanceled = currentStatus === 'canceled';

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!orderData) {
    return <div>الطلب غير موجود</div>;
  }

  return (
    <Fade in={true} timeout={500}>
      <Box className="order-management-container">
        <Modal
          open={openModal}
          onClose={handleCloseModal}
          aria-labelledby="variant-attributes-modal"
          aria-describedby="variant-attributes-description"
          className="variant-modal"
        >
          <Box sx={modalStyle} className="variant-modal-content">
            <Typography variant="h6" component="h2" className="variant-modal-title">
              خصائص المتغير
            </Typography>
            
            {selectedVariant && (
              <Box sx={{ width: '100%' }}>
                <Box sx={{ mb: 2 }}>
                  <Typography 
                    className="variant-attribute-label"
                    sx={{
                      fontWeight: 600,
                      color: '#2c3e50',
                      mb: 1
                    }}
                  >
                    الحجم:
                  </Typography>
                  <Typography
                    className="variant-attribute-value"
                    sx={{
                      fontWeight: 500,
                      color: 'rgba(0, 0, 0, 0.8)',
                      pl: 2
                    }}
                  >
                    {selectedVariant.Size}
                  </Typography>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography 
                    className="variant-attribute-label"
                    sx={{
                      fontWeight: 600,
                      color: '#2c3e50',
                      mb: 1
                    }}
                  >
                    اللون:
                  </Typography>
                  <Box sx={{ pl: 2 }}>
                    <Box 
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        mb: 1,
                        gap: '8px'
                      }}
                    >
                      <Box
                        sx={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          border: '2px solid rgba(0, 0, 0, 0.2)',
                          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                          background: selectedVariant.Color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative',
                          '&::after': {
                            content: '""',
                            position: 'absolute',
                            top: '-4px',
                            left: '-4px',
                            right: '-4px',
                            bottom: '-4px',
                            borderRadius: '50%',
                            border: '1px solid rgba(0, 0, 0, 0.1)',
                            pointerEvents: 'none'
                          }
                        }}
                      />
                      <Typography
                        className="variant-attribute-value"
                        sx={{
                          fontWeight: 500,
                          color: 'rgba(0, 0, 0, 0.8)',
                          ml: 0.5
                        }}
                      >
                        {selectedVariant.Color}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            )}

            <Button 
              onClick={handleCloseModal}
              variant="contained"
              className="modal-close-button"
              sx={{ 
                mt: 2,
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '8px',
                padding: '8px 24px',
                background: 'linear-gradient(135deg, #1976d2 0%, #0d47a1 100%)',
                color: 'white',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
                }
              }}
            >
              إغلاق
            </Button>
          </Box>
        </Modal>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Button
            variant="contained"
            onClick={handleBack}
            className="back-button"
          >
            العودة إلى الطلبات
          </Button>
        </motion.div>

     
        <Grid item xs={12} md={6}>
          <Slide direction="right" in={!isAnimating} mountOnEnter unmountOnExit>
            <Paper className="store-info-paper">
              <Typography variant="h5" className="section-title">
                معلومات المتجر
              </Typography>
              <Divider className="section-divider" />
              <Box className="store-info-content">
                <Typography className="info-text"><strong>اسم المتجر:</strong> {orderData.store?.name || 'غير متوفر'}</Typography>
                <Typography className="info-text"><strong>العنوان:</strong> {orderData.store?.address || 'غير متوفر'}</Typography>
                <Typography className="info-text"><strong>الهاتف:</strong> {orderData.store?.phone1 || 'غير متوفر'}</Typography>
                <Typography className="info-text"><strong>معلومات إضافية:</strong> {orderData.store?.additional_info || 'غير متوفر'}</Typography>
                <Typography className="info-text"><strong>تاريخ الطلب:</strong> {new Date(orderData.created_at).toLocaleDateString()}</Typography>
                <Typography className="info-text"><strong>رقم الطلب:</strong> #{orderData.id}</Typography>
              </Box>
            </Paper>
          </Slide>
        </Grid>

       
        <Grid item xs={12} md={6}>
          <Slide direction="left" in={!isAnimating} mountOnEnter unmountOnExit>
            <Paper className="status-paper">
              <Box className="status-header">
                <Typography variant="h5" className="section-title">
                  خط زمني لحالة الطلب
                </Typography>
                <Chip 
                  label={currentStatus} 
                  className="status-chip"
                  style={{ 
                    backgroundColor: getStatusColor(currentStatus , true).background,
                    color: getStatusColor(currentStatus, true).text
                  }}
                />
              </Box>
              <Divider className="section-divider" />

              <Stepper activeStep={isCanceled ? -1 : activeStep} orientation="vertical" className="status-stepper">
  {statusSteps.filter(step => step.label !== 'canceled').map((step, index) => (
    <Step key={step.label} completed={step.completed}>
      <StepLabel
  icon={
    <Avatar
      className="status-avatar"
      style={{
        backgroundColor: isCanceled ? '#dc3545' : getStatusColor(step.label , false).background,
        color: getStatusColor(step.label , false).text
      }}
    >
      {step.completed ? <Check /> : step.icon}
    </Avatar>
  }
>
  <Box sx={{ 
    marginRight: 3, 
    textAlign: 'right' 
  }}>
    <Typography className="status-label">
      {step.label}
    </Typography>
  </Box>
</StepLabel>
    </Step>
  ))}
</Stepper>

              {!isCanceled && currentStatus === 'In process' && (
                <Box className="status-actions">
                  <Typography variant="subtitle1" className="action-title">
                    تحديث الحالة:
                  </Typography>
                  <Box className="status-buttons">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        variant="contained"
                        startIcon={<Check />}
                        onClick={() => handleStatusChange('Packaging in progress')}
                        className="status-button"
                        style={{
                          backgroundColor: getStatusColor('Packaging in progress',true).background,
                          color: getStatusColor('Packaging in progress',true).text
                        }}
                      >
                        قبول الطلب
                      </Button>
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        variant="contained"
                        startIcon={<Close />}
                        onClick={() => handleStatusChange('canceled')}
                        className="status-button"
                        style={{
                          backgroundColor: getStatusColor('canceled',true).background,
                          color: getStatusColor('canceled',true).text
                        }}
                      >
                        إلغاء الطلب
                      </Button>
                    </motion.div>
                  </Box>
                </Box>
              )}
            </Paper>
          </Slide>
        </Grid>

     
        <Slide direction="up" in={!isAnimating} mountOnEnter unmountOnExit>
          <Paper className="items-paper">
            <Typography variant="h5" className="section-title">
              عناصر الطلب
            </Typography>
            <Divider className="section-divider" />
            <ReusableTable
              data={orderData.items}
              columns={itemsColumns}
              hideTitle={true}
              className="items-table"
              renderRowDetails={(row) => (
                <Collapse in={expandedRows[row.id]} timeout="auto" unmountOnExit>
                  {renderItemDetails(row)}
                </Collapse>
              )}
            />
            
          
            <Box className="order-summary" sx={{ mt: 3 }}>
              <Typography className="items-count">
                {orderData.items.length} عناصر في المجموع
              </Typography>
              <Typography className="total-price">
               المجموع: {formatPrice(orderData.final_total)}
              </Typography>
            </Box>
          </Paper>
        </Slide>
      </Box>
    </Fade>
  );
};

export default OrderManagement;