import React, { useState ,useEffect } from 'react';
import Pagination from '../components/Pagination/PaginationComponent';
import {
    Box,
    CircularProgress,
    IconButton,
    Menu,
    MenuItem,
    Typography
} from '@mui/material';
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AddButton from "../components/Buttons/AddButton";
import TitlebarImageList from "../components/ImageList/TitlebarImageList";
import {createSlider, deleteSlider, getSliders, updateSlider} from "../api/slidersService";
import {useSnackbar} from "../hooks/useSnackbar";
import ModalFormComponent from "../components/Model/ModalFormComponent";
import {LoadingComponent} from "../components/Loading/LoadingComponent";


export default  function SlidersPage() {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);
    const [sliders, setSliders] = useState([]);
    const [totalSliders, setTotalSliders] = useState(0);
    const [loading, setLoading] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [statusFilter, setStatusFilter] = useState(null);
    const [isAddingSlider, setIsAddingSlider] = useState(false);
    const [isUpdatingSlider, setIsUpdatingSlider] = useState(false);
    const [isDeletingSlider, setIsDeletingSlider] = useState(false);
    const { showSnackbar } = useSnackbar();
    const token = localStorage.getItem('token');

    const fetchSliders = async () => {
        setLoading(true);
        try {
            const params = {
                page: page,
                size: pageSize,
                status: statusFilter !== null ? statusFilter : undefined,
            };

            const response = await getSliders(token, params);
            setSliders(response.data.items);
            setTotalSliders(response.data.pagination.total);
        } catch (error) {
            console.error('Error fetching sliders:', error);
            showSnackbar('حدث خطأ في جلب السلايدرات', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() =>{
         fetchSliders();
    }, [ page, pageSize, statusFilter]);

    const handleAddSlider = async (newSlider) => {
        setIsAddingSlider(true);
        try {
            const sliderData = {
                ...newSlider,
                status: 1
            };

            const response = await createSlider(token, sliderData);
            setLoading(true);
            if (response.status === 1) {
                showSnackbar('تمت إضافة السلايدر بنجاح', 'success');
                setLoading(false);
                await fetchSliders();
                setShowAddModal(false);
            } else {
                showSnackbar(`فشل في إضافة السلايدر :${response.data}`, 'error');
                setLoading(false);
            }
        } catch (error) {
            console.error('Error adding slider:', error);
            showSnackbar(`حدث خطأ في إضافة السلايدر ${error.response.data.data.image}`, 'error');
        } finally {
            setIsAddingSlider(false);
        }
    };

    const handleStatusToggle = async (slider) => {
        setIsUpdatingSlider(true)
        try {
            const newStatus = !slider.status;
            console.log("status new" , newStatus ," ,old",slider.status, ", id:" , slider.id)
            const response = await updateSlider(token, slider.id, {
                status: newStatus ? 1 : 0
            });
            showSnackbar(response.message, 'success');
            await fetchSliders();
        } catch (error) {
            console.error('Error toggling slider status:', error);
            showSnackbar('حدث خطأ في تغيير حالة السلايدر', 'error');
        }
        finally {
            setIsUpdatingSlider(false)
        }
    };

    const handleDeleteSlider = async (slider) => {
        setIsDeletingSlider(true)
        try {

            console.log( ", id:" , slider.id)
            const response = await deleteSlider(token, slider.id);
            showSnackbar(response.message, 'success');
            await fetchSliders();
        } catch (error) {
            console.error('Error deleting slider :', error);
            showSnackbar('حدث خطأ في حذف السلايدر ', 'error');
        }
        finally {
            setIsDeletingSlider(false)
        }
    };

    const handlePageChange = (newPage) => setPage(newPage);

    const handlePageSizeChange = (newSize) => {
        setPageSize(newSize);
        setPage(1);
    };

    const handleStatusMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleStatusMenuClose = () => {
        setAnchorEl(null);
    };

    const handleStatusFilter = (filter) => {
        setStatusFilter(filter);
        setPage(1);
        handleStatusMenuClose();
    };

    const addSliderFormConfig = {
        hasImage:true,
        submitText: 'إضافة سلايدر',
        isLoading: isAddingSlider
    };


    return (
        <Box sx={{ p: 3 , }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" gutterBottom>
                    إدارة السلايدرات
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <IconButton onClick={handleStatusMenuOpen}>
                        <MoreVertIcon />
                    </IconButton>
                    <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleStatusMenuClose}>
                        <MenuItem onClick={() => handleStatusFilter(null)}>جميع الحالات</MenuItem>
                        <MenuItem onClick={() => handleStatusFilter(true)}>نشط</MenuItem>
                        <MenuItem onClick={() => handleStatusFilter(false)}>غير نشط</MenuItem>
                    </Menu>
                    <AddButton onAdd={() => setShowAddModal(true)} />
                </Box>
            </Box>

            {loading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
                    <CircularProgress />
                </Box>
            ) : (
                sliders.length === 0 ? (
                    <Box sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '200px',
                        border: '1px dashed #ccc',
                        borderRadius: '4px'
                    }}>
                        <Typography variant="h6" color="textSecondary">
                            لم يتم العثور على سلايدرات!
                        </Typography>
                    </Box>
                ) : (
                    <>
                        <TitlebarImageList
                            sliders={sliders}
                            onToggleStatus={handleStatusToggle}
                            onDelete={handleDeleteSlider}
                        />
                        <Pagination
                            count={totalSliders}
                            page={page}
                            onPageChange={handlePageChange}
                            pageSize={pageSize}
                            onPageSizeChange={handlePageSizeChange}
                        />
                    </>
                )
            )}

            {showAddModal && (
                <ModalFormComponent
                    onClose={() => setShowAddModal(false)}
                    onSubmit={handleAddSlider}
                    formConfig={addSliderFormConfig}
                    title="إضافة سلايدر جديد"
                />
            )}

            {(isAddingSlider || isUpdatingSlider || isDeletingSlider) && (
               <LoadingComponent />
            )}
        </Box>
    );
};