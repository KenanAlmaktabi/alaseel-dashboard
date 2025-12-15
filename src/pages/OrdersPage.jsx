import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import ReusableTable from "../components/Table/ReusableTable";
import { 
  Button, 
  MenuItem, 
  Select, 
  Box, 
  TextField,
  Typography,
  IconButton,
  InputAdornment,
  CircularProgress,
  Popover,
  Chip
} from "@mui/material";
import { fetchOrders } from "../api/ordersApi";
import { useAuth } from "../contexts/AuthContext";
import FilterListIcon from '@mui/icons-material/FilterList';
import SearchIcon from '@mui/icons-material/Search';
import PaginationComponent from "../components/Pagination/PaginationComponent";
import {
  AccessTime as InProcessIcon,
  Inventory as PackagingIcon,
  LocalShipping as DeliveryIcon,
  Check as DeliveredIcon,
  Close as CanceledIcon
} from '@mui/icons-material';

export default function OrdersPage() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [totalOrders, setTotalOrders] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState('user_name');
  const [statusFilter, setStatusFilter] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);

  const statusOptions = [
    { id: 1, name_en: "In process", name_ar: "قيد المعالجة" },
    { id: 2, name_en: "Packaging in progress", name_ar: "قيد التغليف" },
    { id: 3, name_en: "Delivery is in progress", name_ar: "قيد التوصيل" },
    { id: 4, name_en: "Delivered", name_ar: "تم التسليم" },
    { id: 5, name_en: "canceled", name_ar: "تم الإلغاء" },
  ];

  const getArabicStatus = (statusEn) => {
    const statusMap = {
      'In process': 'قيد المعالجة',
      'Packaging in progress': 'قيد التغليف',
      'Delivery is in progress': 'قيد التوصيل',
      'Delivered': 'تم التسليم',
      'canceled': 'تم الإلغاء'
    };
    return statusMap[statusEn] || statusEn;
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, searchQuery, statusFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        size: pageSize,
        status_id: statusFilter || undefined,
      };
  
      if (searchQuery) {
        if (searchField === 'user_name') {
          params.user_search = searchQuery;
        } else if (searchField === 'store_name') {
          params.store_search = searchQuery;
        }
      }
  
      const response = await fetchOrders(token, params);
      setOrders(response.data.items);
      setTotalOrders(response.data.pagination.total);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-sy', {
      style: 'decimal',
      maximumFractionDigits: 0
    }).format(amount) + ' ل.س';
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      setCurrentPage(1);
      fetchData();
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const handleStatusMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleStatusMenuClose = () => {
    setAnchorEl(null);
  };

  const handleStatusFilter = (statusId) => {
    setStatusFilter(statusId);
    setCurrentPage(1);
    handleStatusMenuClose();
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter(null);
    setCurrentPage(1);
  };

  const getStatusColor = (status) => {
    const statusData = {
      'قيد المعالجة': { 
        text: '#ffffff', 
        background: '#343a40',
        icon: <InProcessIcon fontSize="small" />
      },
      'قيد التغليف': { 
        text: '#ffffff', 
        background: '#17a2b8',
        icon: <PackagingIcon fontSize="small" />
      },
      'قيد التوصيل': { 
        text: '#ffffff', 
        background: '#fd7e14',
        icon: <DeliveryIcon fontSize="small" />
      },
      'تم التسليم': { 
        text: '#ffffff', 
        background: '#28a745',
        icon: <DeliveredIcon fontSize="small" />
      },
      'تم الإلغاء': { 
        text: '#ffffff', 
        background: '#dc3545', 
        icon: <CanceledIcon fontSize="small" />
      }
    };
    return statusData[status] || { text: '#000000', background: '#f8f9fa', icon: null };
  };

  const ordersData = orders.map(order => ({
    id: order.id,
    storeName: order.store.name,
    userName: order.user.name,
    status: getArabicStatus(order.status.name_en), 
    totalPrice: formatPrice(order.total_price),
    finalTotal: formatPrice(order.final_total),
    createdAt: new Date(order.created_at).toLocaleDateString(),
    viewMore: 'التفاصيل'
  }));

  const ordersColumns = [
    { field: 'storeName', headerName: 'المتجر', cellStyle: { fontWeight: '600' } },
    { field: 'userName', headerName: 'العميل' },
    { 
      field: 'status', 
      headerName: 'الحالة',
      renderCell: (row) => {
        const colors = getStatusColor(row.status);
        return (
          <Chip
            label={row.status}
            icon={colors.icon}
            sx={{
              backgroundColor: colors.background,
              color: colors.text,
              fontWeight: 'bold',
              minWidth: '120px',
              '& .MuiChip-icon': {
                color: colors.text,
                marginLeft: '8px'
              }
            }}
          />
        );
      }
    },
    { field: 'totalPrice', headerName: 'السعر الإجمالي' },
    { field: 'finalTotal', headerName: 'المجموع النهائي' },
    { field: 'createdAt', headerName: 'التاريخ' },
    { 
      field: 'viewMore', 
      headerName: 'التفاصيل',
      renderCell: (row) => (
        <Button 
          variant="outlined"
          onClick={() => navigate(`/dashboard/orders/${row.id}`)}
        >
          التفاصيل
        </Button>
      )
    },
  ];

  const handleViewMore = (row) => {
    navigate(`/dashboard/orders/${row.id}`);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          إدارة الطلبات
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Select
              value={searchField}
              onChange={(e) => setSearchField(e.target.value)}
              size="small"
              sx={{ minWidth: 120, mr: 1 }}
            >
              <MenuItem value="user_name">العميل</MenuItem>
              <MenuItem value="store_name">المتجر</MenuItem>
            </Select>
            <TextField
              variant="outlined"
              size="small"
              placeholder={`البحث حسب ${searchField === 'user_name' ? 'العميل' : 'المتجر'}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              sx={{ width: 300 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          <IconButton onClick={handleStatusMenuClick}>
            <FilterListIcon />
          </IconButton>
          <Popover
            open={Boolean(anchorEl)}
            anchorEl={anchorEl}
            onClose={handleStatusMenuClose}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
          >
            <Box sx={{ p: 2 }}>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>تصفية حسب الحالة</Typography>
              <Button 
                fullWidth 
                onClick={() => handleStatusFilter(null)}
                sx={{ justifyContent: 'flex-start' }}
              >
                جميع الحالات
              </Button>
              {statusOptions.map(option => (
                <Button 
                  key={option.id}
                  fullWidth 
                  onClick={() => handleStatusFilter(option.id)}
                  sx={{ justifyContent: 'flex-start' }}
                >
                  {option.name_ar} 
                </Button>
              ))}
            </Box>
          </Popover>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <ReusableTable
            title="الطلبات"
            data={ordersData}
            columns={ordersColumns}
            loading={loading}
            onViewMore={handleViewMore}  
          />
          <PaginationComponent
            count={totalOrders}
            page={currentPage}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            pageSize={pageSize}
            pageSizeOptions={[10, 15, 25, 50]}
          />
        </>
      )}
    </Box>
  );
}