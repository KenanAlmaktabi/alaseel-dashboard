import React, { useState, useEffect } from "react";
import ReusableTable from "../components/Table/ReusableTable";
import { getCoupons, createCoupon, updateCoupon } from "../api/prizeApi";
import { 
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  IconButton,
  Box,
  Typography,
  InputAdornment,
  CircularProgress,
  Menu,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AddButton from "../components/Buttons/AddButton";
import { useAuth } from "../contexts/AuthContext";
import { useSnackbar } from "../hooks/useSnackbar";
import Pagination from "../components/Pagination/PaginationComponent";
import ModalFormComponent from "../components/Model/ModalFormComponent";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {formatDateTime} from "../helpers/HelperFunctions";
import {LoadingComponent} from "../components/Loading/LoadingComponent";

export default function PrizesPage() {
  const { token } = useAuth();
  const { showSnackbar } = useSnackbar();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showAddForm, setShowAddForm] = useState(false);
  const [totalCoupons, setTotalCoupons] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState('code');
  const [statusFilter, setStatusFilter] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  
  const [formData, setFormData] = useState({
    code: '',
    discount_amount: '',
    reward_points: '',
    is_active: true,
    starts_at: null,
    expires_at: null
  });

  const handleAddPrize = () => {
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setEditingCoupon(null);
    setFormData({
      code: '',
      discount_amount: '',
      reward_points: '',
      is_active: true,
      starts_at: null,
      expires_at: null
    });
  };

  const handleSubmitPrize = async (data) => {
    try {
      setLoading(true);
      
     
      if (new Date(data.starts_at) >= new Date(data.expires_at)) {
        showSnackbar("يجب أن يكون تاريخ الانتهاء بعد تاريخ البداية", 'error');
        return;
      }
  
      const couponData = {
        code: data.code.trim(),
        discount_amount: Number(data.discount_amount),
        reward_points: Number(data.reward_points),
        is_active: true, 
        starts_at: new Date(data.starts_at).toISOString(),
        expires_at: new Date(data.expires_at).toISOString()
      };
  
      console.log("Submitting coupon data:", couponData);
  
      let response;
      if (editingCoupon) {
        response = await updateCoupon(token, editingCoupon.id, couponData);
      } else {
        response = await createCoupon(token, couponData);
      }
  
      if (response.status === 1) {
        showSnackbar(response.message || "تم حفظ الكوبون بنجاح!", 'success');
        await fetchCoupons();
        handleCloseModal();
      } else {
        showSnackbar(response.message || "فشل في حفظ الكوبون", 'error');
      }
    } catch (error) {
      console.error('Error saving coupon:', error);
      console.error('Error details:', error.response?.data);
      showSnackbar(
        error.response?.data?.message || error.message || "فشل في حفظ الكوبون",
        'error'
      );
    } finally {
      setLoading(false);
    }
  };
  

  const handleEditCoupon = (coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      discount_amount: coupon.discount_amount,
      reward_points: coupon.reward_points,
      is_active: coupon.is_active,
      starts_at: formatDateTime(coupon.starts_at),
      expires_at: formatDateTime(coupon.expires_at)
    });
    setOpenModal(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).replace(/(\d+)\/(\d+)\/(\d+), (\d+:\d+:\d+)/, '$3-$1-$2 $4');
  };

  const couponsColumns = [
    { field: 'code', headerName: 'الكود', cellStyle: { fontWeight: '600' } },
    { 
        field: 'discount_amount', 
        headerName: 'مقدار الخصم', 
        renderCell: (row) => `${row.discount_amount}%`,
        cellStyle: { color: 'primary.main', fontWeight: '600' } 
    },
    { field: 'reward_points', headerName: 'نقاط المكافأة' },
    { field: 'is_active', headerName: 'الحالة' },
    { 
        field: 'starts_at', 
        headerName: 'يبدأ في',
        renderCell: (row) => formatDate(row.starts_at)
    },
    { 
        field: 'expires_at', 
        headerName: 'ينتهي في',
        renderCell: (row) => formatDate(row.expires_at)
    },
];
  const fetchCoupons = async () => {
    try {
      setLoading(true);
      console.log("llll",statusFilter)
      const params = {
        page: currentPage,
        size: pageSize,
        [searchField]: searchQuery || undefined,
        is_active: statusFilter
      };
  
      const response = await getCoupons(token, params);
      setCoupons(response.data.items);
      setTotalCoupons(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching coupons:', error);
      showSnackbar('حدث خطأ في جلب الكوبونات', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [currentPage, pageSize, searchQuery, statusFilter]);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      setCurrentPage(1);
      fetchCoupons();
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  
  const handleStatusMenuClose = () => {
    setAnchorEl(null);
  };
 
  const handleStatusMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  
  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    setCurrentPage(1);
    handleStatusMenuClose();
    fetchCoupons();
  };

  const handleToggleState = async (row) => {
    try {
      setLoading(true);
      
      const response = await updateCoupon(token, row.id, {is_active: !row.is_active,});
      
      if (response.status === 1) {
        showSnackbar(response.message || "تم تحديث حالة الكوبون بنجاح!", 'success');
        await fetchCoupons();
      } else {
        showSnackbar(response.message || "فشل في تحديث الحالة", 'error');
      }
    } catch (error) {
      console.error("Failed to toggle status:", error);
      showSnackbar(
        error.response?.data?.message || error.message || "فشل في تحديث الحالة",
        'error'
      );
    } finally {
      setLoading(false);
    }
  };
  const couponFormConfig = {
    submitText:editingCoupon?'تحديث':'إضافة',
    fields: [
      
      {
        name: 'code',
        label: 'كود الكوبون',
        type: 'text',
        required: true,
        errorMessage: "كود الكوبون مطلوب",
        validation: (value) => value && value.length >= 3
      },
      {
        name: 'discount_amount',
        label: 'مقدار الخصم (%)',
        type: 'number',
        required: true,
        errorMessage: "مقدار الخصم مطلوب",
        validation: (value) => value > 0,
        InputProps: {
            endAdornment: <InputAdornment position="end">%</InputAdornment>,
        }
    },
      {
        name: 'reward_points',
        label: 'نقاط المكافأة',
        type: 'number',
        required: true,
        errorMessage: "نقاط المكافأة مطلوبة",
        validation: (value) => value >= 0
      },
      {
        name: 'starts_at',
        label: 'تاريخ ووقت البداية',
        type: 'datetime-local',
        required: true,
        errorMessage: "تاريخ البداية مطلوب",
        validation: (value, formData) => {
          if (!value) return false;
          if (formData?.expires_at && new Date(value) > new Date(formData.expires_at)) {
            return "يجب أن يكون تاريخ البداية قبل تاريخ الانتهاء";
          }
          return true;
        }
      },
      {
        name: 'expires_at',
        label: 'تاريخ ووقت الانتهاء',
        type: 'datetime-local',
        required: true,
        errorMessage: "تاريخ الانتهاء مطلوب",
        validation: (value, formData) => {
          if (!value) return false;
          if (formData?.starts_at && new Date(value) < new Date(formData.starts_at)) {
            return "يجب أن يكون تاريخ الانتهاء بعد تاريخ البداية";
          }
          return true;
        }
      }
      
    ]
  };

 
  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          إدارة الكوبونات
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
                <MenuItem value="code">الكود</MenuItem>
                <MenuItem value="starts_at">يبدأ في</MenuItem>
                <MenuItem value="expires_at">ينتهي في</MenuItem>
              </Select>
            </FormControl>
            <TextField
              variant="outlined"
              size="small"
              placeholder={`ابحث حسب ${searchField}...`}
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

          
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton onClick={handleStatusMenuOpen}>
              <MoreVertIcon />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleStatusMenuClose}
            >
              <MenuItem onClick={() => handleStatusFilter(null)}>جميع الحالات</MenuItem>
              <MenuItem onClick={() => handleStatusFilter(1)}>نشط</MenuItem>
              <MenuItem onClick={() => handleStatusFilter(0)}>غير نشط</MenuItem>
            </Menu>
          </Box>

          <AddButton onAdd={handleAddPrize} />
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ): (
          coupons.length === 0 ? (
              <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '200px',
                border: '1px dashed #ccc',
                borderRadius: '4px'
              }}>
                <Typography variant="h6" color="textSecondary">
                  لم يتم العثور على كوبونات!
                </Typography>
              </Box>
          ) : (
              <>
          <ReusableTable
            title="الكوبونات"
            data={coupons}
            columns={couponsColumns}
            loading={loading}
            onEdit={handleEditCoupon}
            onToggleState={handleToggleState}
          />
          <Pagination
            count={totalCoupons}
            page={currentPage}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            pageSize={pageSize}
            pageSizeOptions={[5, 10, 20]}
          />
        </>
          )
      )}

      {(openModal || editingCoupon) && (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <ModalFormComponent
            open={openModal || Boolean(editingCoupon)}
            onClose={handleCloseModal}
            onSubmit={handleSubmitPrize}
            title={editingCoupon ? "تعديل الكوبون" : "إضافة كوبون جديد"}
            formConfig={couponFormConfig}
            initialData={formData}
          />
        </LocalizationProvider>
      )}

      {loading && (
          <LoadingComponent />
      )}

    </Box>
  );
}