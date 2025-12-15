import React, { useState, useEffect } from 'react';
import AddButton from "../components/Buttons/AddButton";
import CardComponent from '../components/Card/CardComponent';
import ModalFormComponent from "../components/Model/ModalFormComponent";
import {getTrucks, addTruck, updateTruck} from '../api/truckApi';
import './TruckPage.css';
import {
  TextField,
  Menu,
  MenuItem,
  IconButton,
  Box,
  Typography,
  InputAdornment,
  Select,
  FormControl,
  InputLabel, FormControlLabel, CircularProgress
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SearchIcon from '@mui/icons-material/Search';
import Pagination from  '../components/Pagination/PaginationComponent'
import { useAuth } from '../contexts/AuthContext';
import { useSnackbar } from '../hooks/useSnackbar';
import {getClusters} from "../api/clusterService";
import IOSSwitch from "../components/Buttons/IOSSwitch";
import {extractErrorMessages, getImageFileFromUrl} from "../helpers/HelperFunctions";
import {getUsers} from "../api/usersService";
import {LoadingComponent} from "../components/Loading/LoadingComponent";
import {IMAGE_URL} from "../config/server_config";
import ImageAvatar from "../components/ImageAvatar/ImageAvatar";
import ViewMoreButton from "../components/Buttons/ViewMoreButton";
import ReusableTable from "../components/Table/ReusableTable";

export default function TruckPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [clusterPage, setClusterPage] = useState(1);
  const [clusterPageSize] = useState(6);
  const [loadingCluster, setLoadingCluster] = useState(true);
  const [clustersList , setClustersList] = useState([]);
  const [totalClusters, setTotalClusters] = useState(0);
  const [driverPage, setDriverPage] = useState(1);
  const [driverPageSize, setDriverPageSize] = useState(10);
  const [loadingDrivers, setLoadingDrivers] = useState(true);
  const [driversList , setDriversList] = useState([]);
  const [totalDrivers, setTotalDrivers] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [truckList, setTruckList] = useState([]);
  const [totalTrucks, setTotalTrucks] = useState(0);
  const [selectedTruck , setSelectedTruck] = useState(null)
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState('name');
  const [statusFilter, setStatusFilter] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isAddingTruck, setIsAddingTruck] = useState(false);
  const [isUpdatingTruck, setIsUpdatingTruck] = useState(false);
  const { token } = useAuth();
  const { showSnackbar } = useSnackbar();

  const truckColumns = [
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
    { field: 'license_plate', headerName: 'رقم اللوحة'
   
    ,headerClassName: 'license-plate-header',
     },
    
    { field: 'weight_capacity', headerName: 'الوزن' },
    { field: 'volume_capacity', headerName: 'الحجم' },
    { field: 'cluster_id', headerName: 'المجموعة' , renderCell: (row) => {
        const name = row.clusters[0]?.id ? row.clusters[0]?.name : 'غير معين'
        return <p> {name} </p>
      }},
    { field: 'admin_id', headerName: 'السائق' , renderCell: (row) => {
        const name = driversList.find(d => d.id === row.admin_id)?.name || 'غير معين'
        return <p> {name} </p>
      }},
    { field: 'status', headerName: 'الحالة' },
  ]

  const fetchTrucks = async () => {
    try {
      setLoading(true);

      let params = {
        page: currentPage,
        size: pageSize,
        status: statusFilter !== null ? statusFilter : undefined,
      };

      if (searchField === 'admin_id' && searchQuery.trim() !== '') {
        const driver = driversList.find(d => d.name.toLowerCase().includes(searchQuery.toLowerCase()));
        if (!driver && searchQuery.trim() !== '') {
          setTruckList([]);
          setTotalTrucks(0);
          setLoading(false);
          return;
        }
        params.admin_id = driver?.id;
      } else {
        params[searchField] = searchQuery || undefined;
      }

      const response = await getTrucks(token, params);
      setTruckList(response.data.items);
      setTotalTrucks(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching trucks:', error);
      showSnackbar('حدث خطأ في جلب الشاحنات', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrucks();
  }, [currentPage, pageSize, searchQuery, searchField, statusFilter]);

  const fetchClusters = async () => {
    setLoadingCluster(true);
    try {
      const params = {
        page: clusterPage,
        size: clusterPageSize,
        status: 1,
      };

      const response = await getClusters(token, params);
      setClustersList(response.data.items);
      setTotalClusters(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching clusters:', error);
      showSnackbar('حدث خطأ في جلب المجموعات', 'error');
    } finally {
      setLoadingCluster(false);
    }
  };

  useEffect(() => {
    fetchClusters();
  },[clusterPage, clusterPageSize])

  const fetchDrivers = async () => {
    try {
      setLoadingDrivers(true);
      const params = {
        Page:driverPage,
        size: driverPageSize,
        role_id: 4,
      };

      const response = await getUsers(token, params);
      setDriversList(response.data.items);
      setTotalDrivers(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching Drivers:', error);
      showSnackbar('حدث خطأ في جلب السائقين', 'error');
    } finally {
      setLoadingDrivers(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, [driverPage,driverPageSize]);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      setCurrentPage(1);
      fetchTrucks();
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

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const handleOpenEditModal = (truck) =>{
    setSelectedTruck(truck)
    setShowEditModal(true)
  }


  const handleAddTruck = async (newTruck) => {
    setIsAddingTruck(true);
    try {
      const truckData = {
        ...newTruck,
        admin_id: newTruck.admin_id ? parseInt(newTruck.admin_id) : undefined,
        cluster_id: parseInt(newTruck.cluster_id),
        status: 1
      };

      if (!truckData.admin_id) {
        delete truckData.admin_id;
      }

      console.log("truck", truckData);
      const response = await addTruck(token, truckData);
      setLoading(true);
      if (response.status === 1) {
        showSnackbar('تمت إضافة الشاحنة بنجاح', 'success');
        setLoading(false);
        fetchTrucks();
        setShowAddForm(false);
      } else {
        showSnackbar(response.message || 'فشل في إضافة الشاحنة', 'error');
        setLoading(false);
      }
    } catch (error) {
      console.error('Error adding truck:', error);
      showSnackbar(error.message || 'حدث خطأ أثناء إضافة الشاحنة', 'error');
    } finally {
      setIsAddingTruck(false);
    }
  };

  const handleEditTruck = async (formData) => {
    setIsUpdatingTruck(true);
    try {
      const clusterId = selectedTruck.clusters[0].id
      console.log("fff",clusterId)
      const truckData = new FormData();

      truckData.append('name', formData.name || selectedTruck.name);
      truckData.append('license_plate', formData.license_plate || selectedTruck.license_plate);
      truckData.append('weight_capacity', formData.weight_capacity || selectedTruck.weight_capacity);
      truckData.append('volume_capacity', formData.volume_capacity || selectedTruck.volume_capacity);
      truckData.append('cluster_id', formData.cluster_id || clusterId);

      if (formData.image && formData.image instanceof File) {
        truckData.append('image', formData.image);
        console.log("here 1")
      } 

      truckData.append('status', selectedTruck.status ? 1 : 0);

      const adminId = formData.admin_id !== undefined ? formData.admin_id : selectedTruck.admin_id;
      if (adminId) {
        truckData.append('admin_id', adminId);
      }
      truckData.append('_method', 'PUT');
      console.log("image   " , formData.image)
      const response = await updateTruck(token, selectedTruck.id, truckData);
      showSnackbar(response.message, 'success');
      await fetchTrucks();
      setShowEditModal(false);
    } catch (error) {
      console.error('Error updating truck:', error);
      showSnackbar('حدث خطأ أثناء تحديث الشاحنة', 'error');
    } finally {
      setIsUpdatingTruck(false);
    }
  };

  const handleStatusToggle = async (truck) => {
    setIsUpdatingTruck(true);
    try {
      const newStatus = truck.status ? 0 : 1;
      const clusterId = truck.clusters[0].id;
      const truckData = new FormData();

      truckData.append('name', truck.name);
      truckData.append('license_plate', truck.license_plate);
      truckData.append('weight_capacity', truck.weight_capacity);
      truckData.append('volume_capacity', truck.volume_capacity);
      truckData.append('cluster_id', clusterId);
      truckData.append('status', newStatus);
      truckData.append('_method', 'PUT');

      const adminId = truck.admin_id;
      if (adminId) {
        truckData.append('admin_id', adminId);
      }

      const response = await updateTruck(token, truck.id, truckData);
      showSnackbar(response.message, 'success');
      await fetchTrucks();
    } catch (error) {
      console.error('Error toggling truck status:', error);
      const errorMessage = error
          ? extractErrorMessages(error)
          : error.message || 'حدث خطأ أثناء محاولة تحديث حالة الشاحنة';

      showSnackbar(errorMessage, 'error');
    } finally {
      setIsUpdatingTruck(false);
    }
  };

  const addTruckFormConfig = {
    hasImage: true,
    fields: [
      {
        name: 'name',
        label: 'اسم الشاحنة',
        type: 'text',
        required: true,
        errorMessage: "اسم الشاحنة مطلوب"
      },
      {
        name: 'license_plate',
        label: 'رقم اللوحة',
        type: 'text',
        required: true,
        errorMessage: "رقم اللوحة مطلوب"
      },
      {
        name: 'weight_capacity',
        label: 'سعة الوزن (كجم)',
        type: 'number',
        inputMode: 'numeric',
        required: true,
        errorMessage: "سعة الوزن مطلوبة",
        validation: (value) => value > 0,
        validationMessage: "يجب أن تكون سعة الوزن أكبر من 0"
      },
      {
        name: 'volume_capacity',
        label: 'سعة الحجم (م³)',
        type: 'number',
        inputMode: 'numeric',
        required: true,
        errorMessage: "سعة الحجم مطلوبة",
        validation: (value) => value > 0,
        validationMessage: "يجب أن تكون سعة الحجم أكبر من 0"
      },
      {
        name: 'admin_id',
        label: 'السائق',
        type: 'select',
        isLoadingGroup: loadingDrivers,
        options: [
          { value: '', label: 'لا يوجد سائق معين' }, 
          ...driversList.map(driver => ({
            value: driver.id,
            label: `${driver.name} (ID: ${driver.id})`
          }))
        ]
      },
      {
        name: 'cluster_id',
        label: 'المجموعة',
        type: 'checkbox-group',
        required: true,
        errorMessage: "يرجى اختيار مجموعة",
        multiple: false,
        isLoadingGroup : loadingCluster,
        options: clustersList.map(cluster => ({
          value: cluster.id,
          label: cluster.name
        })),
        pagination: {
          page: clusterPage,
          totalPages: totalClusters ,
          pageSize: clusterPageSize,
          onChange: (e, page) => setClusterPage(page)
        }
      }
    ],
    submitText: 'إضافة شاحنة',
    isLoading: isAddingTruck
  };

  const editTruckFormConfig = {
    hasImage: true,
    fields: [
      {
        name: 'name',
        label: 'اسم الشاحنة',
        type: 'text',
        required: true,
        errorMessage: "اسم الشاحنة مطلوب"
      },
      {
        name: 'license_plate',
        label: 'رقم اللوحة',
        type: 'text',
        required: true,
        errorMessage: "رقم اللوحة مطلوب"
      },
      {
        name: 'weight_capacity',
        label: 'سعة الوزن (كجم)',
        type: 'number',
        inputMode: 'numeric',
        required: true,
        errorMessage: "سعة الوزن مطلوبة",
        validation: (value) => value > 0,
        validationMessage: "يجب أن تكون سعة الوزن أكبر من 0"
      },
      {
        name: 'volume_capacity',
        label: 'سعة الحجم (م³)',
        type: 'number',
        inputMode: 'numeric',
        required: true,
        errorMessage: "سعة الحجم مطلوبة",
        validation: (value) => value > 0,
        validationMessage: "يجب أن تكون سعة الحجم أكبر من 0"
      },
      {
        name: 'admin_id',
        label: 'السائق',
        type: 'select',
        isLoadingGroup: loadingDrivers,
        options: [
          { value: '', label: 'لا يوجد سائق معين' }, 
          ...driversList.map(driver => ({
            value: driver.id,
            label: `${driver.name} (ID: ${driver.id})`
          }))
        ]
      },
      {
        name: 'cluster_id',
        label: 'المجموعة',
        type: 'checkbox-group',
        errorMessage: "يرجى اختيار مجموعة",
        multiple: false,
        isLoadingGroup : loadingCluster,
        options: clustersList.map(cluster => ({
          value: cluster.id,
          label: cluster.name
        })),
        pagination: {
          page: clusterPage,
          totalPages: totalClusters ,
          pageSize: clusterPageSize,
          onChange: (e, page) => setClusterPage(page)
        }
      }
    ],
    submitText: 'تحديث الشاحنة',
    isLoading: isUpdatingTruck
  };
  return (
    
      <Box sx={{ p: 3 }}>
        <Box sx={{  display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" gutterBottom>
            إدارة الشاحنات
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
                  <MenuItem value="license_plate">رقم اللوحة</MenuItem>
                  <MenuItem value="admin_id">اسم السائق</MenuItem>
                </Select>
              </FormControl>
              <TextField
                  variant="outlined"
                  size="small"
                  placeholder={`البحث عن ${getArabicFieldName(searchField)}...`}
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
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
        ) : (
            truckList.length === 0 ? (
                <Box sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: '200px',
                  border: '1px dashed #ccc',
                  borderRadius: '4px'
                }}>
                  <Typography variant="h6" color="textSecondary">
                    لم يتم العثور على شاحنات!
                  </Typography>
                </Box>
            ) :  (
        <>
          <ReusableTable
              title={'الشاحنات'}
              data={truckList}
              columns={truckColumns}
              onToggleState={handleStatusToggle }
              onEdit={handleOpenEditModal}
          />


          <Pagination
              count={totalTrucks}
              page={currentPage}
              onPageChange={handlePageChange}
              pageSize={pageSize}
              onPageSizeChange={handlePageSizeChange}
              sx={{ mt: 3 }}
          />
        </> )
      )}

      {showAddForm && (
        <ModalFormComponent
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddTruck}
          title="إضافة شاحنة جديدة"
          formConfig={ addTruckFormConfig}
        />
      )}

        {showEditModal && (
            <ModalFormComponent
                onClose={() => setShowEditModal(false)}
                onSubmit={handleEditTruck}
                formConfig={editTruckFormConfig}
                initialData={{
                  name: selectedTruck.name,
                  license_plate: selectedTruck.license_plate,
                  image: selectedTruck.image ,
                  weight_capacity:selectedTruck.weight_capacity,
                  volume_capacity:selectedTruck.volume_capacity,
                  cluster_id:selectedTruck.clusters[0].id,
                  admin_id: selectedTruck.admin_id,
                  status: selectedTruck.status ? 1 : 0,
                }}
                title={`تعديل الشاحنة: ${selectedTruck.name}`}
            />
        )}
        {(isAddingTruck || isUpdatingTruck) && (
            <LoadingComponent />
        )}
      </Box>


  );
}

const getArabicFieldName = (field) => {
  const fieldTranslations = {
    'name': 'اسم السائق',
    'license_plate': 'رقم اللوحة',
    'admin_id': 'اسم السائق',
 
  };
  
  return fieldTranslations[field] || field;
};