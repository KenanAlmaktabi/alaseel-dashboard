import React, { useState, useEffect, useCallback } from "react";
import ReusableTable from "../components/Table/ReusableTable";
import { getPoints, addPoint, updatePoint } from "../api/pointApi";
import {
  Box,
  MenuItem,
  Typography,
  IconButton,
  TextField,
  Menu,
  CircularProgress,
  InputAdornment,
} from "@mui/material";
import SearchIcon from '@mui/icons-material/Search';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AddButton from "../components/Buttons/AddButton";
import { useSnackbar } from "../hooks/useSnackbar";
import Pagination from "../components/Pagination/PaginationComponent";
import ModalFormComponent from "../components/Model/ModalFormComponent";
import { useAuth } from "../contexts/AuthContext";

export default function PointsPage() {
  const { token } = useAuth();
  const { showSnackbar } = useSnackbar();
  const [pointsData, setPointsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPoints, setTotalPoints] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [anchorEl, setAnchorEl] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [editingPoint, setEditingPoint] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shouldRefresh, setShouldRefresh] = useState(false);
  
  const [formData, setFormData] = useState({
    from_amount: '',
    to_amount: '',
    points: ''
  });

  const fetchPoints = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getPoints(token, {
        status: statusFilter,
        page: currentPage,
        size: pageSize,
      });
      
      setPointsData(response.data.items);
      setTotalPoints(response.data.pagination.total);
    } catch (error) {
      showSnackbar(error.message || "فشل في جلب النقاط", 'error');
    } finally {
      setLoading(false);
      setShouldRefresh(false);
    }
  }, [token, statusFilter, currentPage, pageSize, showSnackbar]);

  const getLastToAmount = async () => {
    try {
      const response = await getPoints(token, {
        status: 'all',
        page: 1,
        size: 1,
        sort: 'created_at:desc'
      });
      
      if (response.data.items.length > 0) {

        const lastToAmount = response.data.items[0].to_amount;
        return Math.round(Number(lastToAmount));
      }
      return 0;
    } catch (error) {
      showSnackbar("فشل في الحصول على آخر قيمة نقطة", 'error');
      return 0;
    }
  };

  useEffect(() => {
    fetchPoints();
  }, [fetchPoints, shouldRefresh]);

  const handleAddPoint = async () => {
    const lastToAmount = await getLastToAmount();
    
    setOpenModal(true);
    setEditingPoint(null);
    setFormData({
      from_amount: (lastToAmount + 1).toString(), 
      to_amount: '',
      points: ''
    });
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setEditingPoint(null);
  };

  const handleSubmitPoint = async (data) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    
    try {
      const fromAmount = Number(data.from_amount);
      const toAmount = Number(data.to_amount);
      
      if (fromAmount >= toAmount) {
        showSnackbar("يجب أن يكون المبلغ إلى أكبر من المبلغ من", 'error');
        return;
      }
  
      const pointData = {
        from_amount: fromAmount,
        to_amount: toAmount,
        points: Number(data.points)
      };
  
      console.log("Submitting point data:", pointData); 
  
      let response;
      if (editingPoint) {
        response = await updatePoint(token, editingPoint.id, pointData);
      } else {
        response = await addPoint(token, pointData);
      }
  
      if (response.status === 1) {
        showSnackbar(response.message || "تم حفظ قاعدة النقاط بنجاح!", 'success');
        handleCloseModal();
        setShouldRefresh(true);
      } else {
        showSnackbar(response.message || "فشل في حفظ قاعدة النقاط", 'error');
      }
    } catch (error) {
      console.error("Error submitting point:", error);
      showSnackbar(
        error.response?.data?.message || error.message || "فشل في حفظ قاعدة النقاط",
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleEditPoint = (point) => {
    setEditingPoint(point);
    setFormData({
      from_amount: point.from_amount.toString(),
      to_amount: point.to_amount.toString(),
      points: point.points.toString()
    });
    setOpenModal(true);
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
    setShouldRefresh(true);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
    setShouldRefresh(true);
  };
  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-sy', {
        style: 'decimal',
        maximumFractionDigits: 0
    }).format(amount) + ' ل.س';
};

  const pointsColumns = [
    { field: 'id', headerName: 'المعرف', cellStyle: { fontWeight: '600' } },
    { 
        field: 'points', 
        headerName: 'النقاط', 
        cellStyle: { color: 'primary.main', fontWeight: '600' } 
    },
    { 
        field: 'from_amount', 
        headerName: 'المبلغ من', 
        renderCell: (row) => formatPrice(row.from_amount)
    },
    { 
        field: 'to_amount', 
        headerName: 'المبلغ إلى', 
        renderCell: (row) => formatPrice(row.to_amount)
    },
 
];


  const pointFormConfig = {
    fields: [
      {
        name: 'from_amount',
        label: 'المبلغ من',
        type: 'number',
        required: true,
        errorMessage: "المبلغ من مطلوب",
        validation: (value, formData) => {
          if (!value) return false;
          if (formData?.to_amount && Number(value) >= Number(formData.to_amount)) {
            return "يجب أن يكون المبلغ من أقل من المبلغ إلى";
          }
          return true;
        }
      },
      {
        name: 'to_amount',
        label: 'المبلغ إلى',
        type: 'number',
        required: true,
        errorMessage: "المبلغ إلى مطلوب",
        validation: (value, formData) => {
          if (!value) return false;
          if (formData?.from_amount && Number(value) <= Number(formData.from_amount)) {
            return "يجب أن يكون المبلغ إلى أكبر من المبلغ من";
          }
          return true;
        }
      },
      {
        name: 'points',
        label: 'النقاط',
        type: 'number',
        required: true,
        errorMessage: "النقاط مطلوبة",
        validation: (value) => value > 0
      }
    ]
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          إدارة النقاط
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <TextField
            variant="outlined"
            size="small"
            placeholder="بحث..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ width: 300 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />

          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton onClick={handleStatusMenuOpen}>
              <MoreVertIcon />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleStatusMenuClose}
            >
              <MenuItem onClick={() => handleStatusFilter('all')}>جميع الحالات</MenuItem>
              <MenuItem onClick={() => handleStatusFilter('active')}>نشط</MenuItem>
              <MenuItem onClick={() => handleStatusFilter('inactive')}>غير نشط</MenuItem>
            </Menu>
          </Box>

          <AddButton onAdd={handleAddPoint} />
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <ReusableTable
            data={pointsData}
            columns={pointsColumns}
            loading={loading}
            onEdit={handleEditPoint}
          />
          <Pagination
            count={totalPoints}
            page={currentPage}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            pageSize={pageSize}
            pageSizeOptions={[5, 10, 20]}
          />
        </>
      )}

      {openModal && (
        <ModalFormComponent
          open={openModal}
          onClose={handleCloseModal}
          onSubmit={handleSubmitPoint}
          title={editingPoint ? "تعديل قاعدة النقاط" : "إضافة قاعدة نقاط جديدة"}
          formConfig={pointFormConfig}
          initialData={formData}
          isSubmitting={isSubmitting}
        />
      )}
    </Box>
  );
}