import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategories, addCategory, updateCategory } from '../api/categoryApi';
import Pagination from '../components/Pagination/PaginationComponent';
import {
  Box,
  Typography,
  TextField,
  Menu,
  MenuItem,
  IconButton,
  CircularProgress,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AddButton from '../components/Buttons/AddButton';
import { useSnackbar } from '../hooks/useSnackbar';
import ModalFormComponent from '../components/Model/ModalFormComponent';
import {LoadingComponent} from "../components/Loading/LoadingComponent";
import {IMAGE_URL} from "../config/server_config";
import ReusableTable from "../components/Table/ReusableTable";
import ImageAvatar from "../components/ImageAvatar/ImageAvatar";
import ViewMoreButton from "../components/Buttons/ViewMoreButton";

const CategoryPage = () => {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalCategories, setTotalCategories] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [isUpdatingCategory , setIsUpdatingCategory] = useState(false)
  const [isAddingCategory , setIsAddingCategory] = useState(false)
  const token = localStorage.getItem('token');

  const categoryColumns = [
    { field: 'image',
      headerName: 'الصورة',
      renderCell: (row) => {
        const categoryImage = row.image || 'No image';
        return (
            <ImageAvatar image={categoryImage}  name={row.name}/>
        )
      }
    },
    { field: 'name', headerName: 'الاسم' },
    { field: 'description', headerName: 'الوصف' },
    { field: 'status', headerName: 'الحالة' },
    {field: 'viewMore' , headerName: 'المنتجات',
      renderCell: (row) => (
          <ViewMoreButton title={"المنتجات"} row={row} handleFun={handleViewMore}/>
      )
    },
  ]

  const fetchCategories = async () => {
    if (!token) return;
    
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        size: pageSize,
        name: searchTerm || undefined,
        status: statusFilter !== null ? statusFilter : undefined,
      };

      const response = await getCategories(token, params);
      setCategories(response.data.items);
      setTotalCategories(response.data.pagination.total);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      showSnackbar('خطأ في جلب الفئات', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [currentPage, pageSize, searchTerm, statusFilter]);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      setCurrentPage(1);
      fetchCategories();
    }
  };

  const handleStatusMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleStatusMenuClose = () => {
    setAnchorEl(null);
  };

  const handleStatusFilter = (status) => {
    setStatusFilter(status === null ? null : Number(status));
    setCurrentPage(1);
    handleStatusMenuClose();
  };

  const handleViewMore = (category) => {
    const categoryId = category.id
    navigate(`/dashboard/categories/${categoryId}/products`);
  };

  const handleStatusToggle = async (category) => {
    setIsUpdatingCategory(true)
    try {
      const newStatus = !category.status;
      const response = await updateCategory(token, category.id, {
        ...category,
        status: newStatus ?1:0
      });
      
      if (response.status === 1) {
        showSnackbar('تم تحديث الحالة بنجاح', 'success');
        fetchCategories()
      } else {
        showSnackbar(response.message || 'فشل في تحديث الحالة', 'error');
      }
    } catch (error) {
      console.error('Error toggling category status:', error);
      showSnackbar('خطأ في تغيير حالة الفئة', 'error');
    }finally {
      setIsUpdatingCategory(false)
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const handleAddCategory = async (formData) => {
    setIsAddingCategory(true)
    try {
      const categoryData = {
        ...formData,
        status: 1
      };

      const response = await addCategory(token, categoryData);
      if (response.status === 1) {
        showSnackbar('تمت إضافة الفئة بنجاح', 'success');
        fetchCategories();
        setShowAddForm(false);
      } else {
        showSnackbar(response.message || 'فشل في إضافة الفئة', 'error');
      }
    } catch (error) {
      console.error('Error adding category:', error);
      showSnackbar('خطأ في إضافة الفئة', 'error');
    }finally{
      setIsAddingCategory(false)
    }
  };

  const handleEditCategory = async (formData) => {
    setIsUpdatingCategory(true)
    try {
      const categoryData = {
        name: formData.name,
        description: formData.description,
        status: editingCategory.status
      };

      if (formData.image) {
        categoryData.image = formData.image;
      }
      console.log("categort data",categoryData)
      const response = await updateCategory(token, editingCategory.id, categoryData);
      if (response.status === 1) {
        showSnackbar('تم تحديث الفئة بنجاح', 'success');
        fetchCategories();
        setShowEditForm(false);
      } else {
        showSnackbar(response.message || 'فشل في تحديث الفئة', 'error');
      }
    } catch (error) {
      console.error('Error updating category:', error);
      showSnackbar('خطأ في تحديث الفئة', 'error');
    }
    finally{
      setIsUpdatingCategory(false)
    }
  };

  const handleOpenEditModal = (category) => {
    setEditingCategory(category)
    setShowEditForm(true)
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        mb: 3 
      }}>
        <Typography variant="h4" gutterBottom>
          إدارة الفئات
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <TextField
            variant="outlined"
            size="small"
            placeholder="البحث في الفئات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleSearch}
            sx={{ width: 300 }}
          />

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
          <AddButton onAdd={() => setShowAddForm(true)} />
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          p: 4 
        }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <ReusableTable
              title={'الفئات'}
              data={categories}
              columns={categoryColumns}
              onToggleState={handleStatusToggle }
              onEdit={handleOpenEditModal}
              onViewMore={handleViewMore}
          />
          <Pagination
            count={totalCategories}
            page={currentPage}
            onPageChange={handlePageChange}
            pageSize={pageSize}
            onPageSizeChange={handlePageSizeChange}
            pageSizeOptions={[5, 10, 20]}
            sx={{ mt: 3 }}
          />
        </>
      )}

      {showAddForm && (
        <ModalFormComponent
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddCategory}
          title="إضافة فئة جديدة"
          formConfig={{
            hasImage: true,
            submitText: "إضافة الفئة",
            fields: [
              {
                name: 'name',
                label: 'اسم الفئة',
                type: 'text',
                required: true,
                errorMessage: "اسم الفئة مطلوب"
              },
              {
                name: 'description',
                label: 'الوصف',
                type: 'textarea',
                required: true,
                errorMessage: "الوصف مطلوب"
              }
            ],
            isLoading:isAddingCategory
          }}
        />
      )}

    
      {showEditForm && editingCategory && (
  <ModalFormComponent
    onClose={() => setShowEditForm(false)}
    onSubmit={handleEditCategory}
    title="تعديل الفئة"
    initialData={{
      name: editingCategory.name,
      description: editingCategory.description,
      status: editingCategory.status? 1: 0,
      image: editingCategory.image ? `${IMAGE_URL}/${editingCategory.image}` : null
    }}
    formConfig={{
      hasImage: true,
      submitText: "تحديث الفئة",
      fields: [
        {
          name: 'name',
          label: 'اسم الفئة',
          type: 'text',
          required: true,
          errorMessage: "اسم الفئة مطلوب"
        },
        {
          name: 'description',
          label: 'الوصف',
          type: 'textarea',
          required: true,
          errorMessage: "الوصف مطلوب"
        },
      ],
      isLoading:isUpdatingCategory,
    }}
  />
)}

{(isAddingCategory || isUpdatingCategory)&&(
  <LoadingComponent />
)}
    </Box>
  );
};

export default CategoryPage;