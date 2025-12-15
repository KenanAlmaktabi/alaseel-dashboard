import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grow,
  Divider,
  TextField,
  Menu,
  MenuItem,
  IconButton,
  CircularProgress,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ReusableTable from '../components/Table/ReusableTable';
import CardComponent from '../components/Card/CardComponent';
import Pagination from '../components/Pagination/PaginationComponent';
import { getClusters, createCluster, updateCluster } from '../api/clusterService';
import { getRegionsForCluster } from '../api/regionService';
import ModalFormComponent from '../components/Model/ModalFormComponent';
import AddButton  from '../components/Buttons/AddButton'
import IOSSwitch from '../components/Buttons/IOSSwitch';
import { FormControlLabel } from '@mui/material';
import { useSnackbar } from '../hooks/useSnackbar';
import './ClusterPage.css';
import {LoadingComponent} from "../components/Loading/LoadingComponent";
import ImageAvatar from "../components/ImageAvatar/ImageAvatar";
import ViewMoreButton from "../components/Buttons/ViewMoreButton";

const ClusterPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [regionsCurrentPage, setRegionsCurrentPage] = useState(1);
  const [regionsPageSize, setRegionsPageSize] = useState(10);
  const [clusters, setClusters] = useState([]);
  const [totalClusters, setTotalClusters] = useState(0);
  const [loading, setLoading] = useState(false);
  const [regions, setRegions] = useState([]);
  const [totalRegions, setTotalRegions] = useState(0);
  const [regionsLoading, setRegionsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedCluster, setSelectedCluster] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isAddingCluster, setIsAddingCluster] = useState(false);
  const [isUpdatingCluster, setIsUpdatingCluster] = useState(false);
  const { showSnackbar } = useSnackbar();

  const token = localStorage.getItem('token');


  const clusterColumns = [
    { field: 'name', headerName: 'الاسم' },
    { field: 'description', headerName: 'الوصف' },
    { field: 'status', headerName: 'الحالة' },
    {field: 'viewMore' , headerName: 'عرض المناطق',
      renderCell: (row) => (
          <ViewMoreButton title={"المناطق"} row={row} handleFun={handleClusterClick}/>
      )
    },
  ]

  const fetchClusters = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        size: pageSize,
        name: searchTerm || undefined,
        status: statusFilter !== null ? statusFilter : undefined,
      };

      const response = await getClusters(token, params);
      setClusters(response.data.items);
      setTotalClusters(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching clusters:', error);
      showSnackbar('حدث خطأ في جلب المجموعات', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchRegions = async (clusterId) => {
    setRegionsLoading(true);
    try {
      const params = {
        page: regionsCurrentPage,
        size: regionsPageSize,
        cluster_id: clusterId
      };

      const response = await getRegionsForCluster(token, params);
      setRegions(response.data.items);
      setTotalRegions(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching regions:', error);
      showSnackbar('حدث خطأ في جلب المناطق', 'error');
    } finally {
      setRegionsLoading(false);
    }
  };

  useEffect(() => {
    fetchClusters();
  }, [currentPage, pageSize, searchTerm, statusFilter]);

  useEffect(() => {
    if (expanded && selectedCluster) {
      fetchRegions(selectedCluster.id);
    }
  }, [regionsCurrentPage, regionsPageSize, expanded, selectedCluster]);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      setCurrentPage(1);
      fetchClusters();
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

  const handleClusterClick = async (cluster) => {
    setSelectedCluster(cluster);
    setExpanded(true);
    await fetchRegions(cluster.id);
  };

  const handleOpenEditModal = (cluster) => {
    setSelectedCluster(cluster);
    setShowEditModal(true)
  }

  const handleCloseExpanded = () => {
    setExpanded(false);
    setTimeout(() => setSelectedCluster(null), 300);
  };

  const handleRegionPageChange = (newPage) => {
    setRegionsCurrentPage(newPage);
  };

  const handleRegionPageSizeChange = (newSize) => {
    setRegionsPageSize(newSize);
    setRegionsCurrentPage(1);
  };

  const handleAddCluster = async (formData) => {
    setIsAddingCluster(true);
    try {
      const clusterData = {
        name: formData.name,
        description: formData.description,
        status: 1
      };

      const response = await createCluster(token, clusterData);
      if (response.status === 1) {
        showSnackbar("تمت إضافة المجموعة بنجاح", 'success');
        fetchClusters();
        setShowAddModal(false);
      } else {
        showSnackbar(response.message || "فشل في إنشاء المجموعة", 'error');
      }
    } catch (error) {
      console.error('Error creating cluster:', error);
      showSnackbar('حدث خطأ في إنشاء المجموعة', 'error');
    } finally {
      setIsAddingCluster(false);
    }
  };

  const handleEditCluster = async (formData) => {
    setIsUpdatingCluster(true);
    try {
      const clusterData = {
        name: formData.name,
        description: formData.description,
        status: selectedCluster.status ? 1 : 0
      };

      const response = await updateCluster(token, selectedCluster.id, clusterData);
      showSnackbar(response.message, 'success');
      fetchClusters();
      setSelectedCluster(response.data);
      setShowEditModal(false); 
    } catch (error) {
      console.error('Error updating cluster:', error);
      showSnackbar('حدث خطأ في تحديث المجموعة', 'error');
    } finally {
      setIsUpdatingCluster(false);
    }
  };

  const handleStatusToggle = async (cluster) => {
    setIsUpdatingCluster(true)
    try {
      const newStatus = !cluster.status;
      const response = await updateCluster(token, cluster.id, {
        name: cluster.name,
        description: cluster.description,
        status: newStatus
      });
      showSnackbar(response.message, 'success');
      fetchClusters();
    } catch (error) {
      console.error('Error toggling cluster status:', error);
      showSnackbar('حدث خطأ في تغيير حالة المجموعة', 'error');
    }finally {
      setIsUpdatingCluster(false)
    }
  };

  const regionColumns = [
    { field: 'id', headerName: 'المعرف', width: 80 },
    { field: 'name', headerName: 'الاسم' },
    { field: 'description', headerName: 'الوصف' },
  ];

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const addClusterFormConfig = {
    fields: [
      {
        name: 'name',
        label: 'الاسم',
        type: 'text',
        required: true
      },
      {
        name: 'description',
        label: 'الوصف',
        type: 'textarea'
      },
    ],
    submitText: 'إضافة مجموعة',
    isLoading: isAddingCluster
  };

  const editClusterFormConfig = {
    fields: [
      {
        name: 'name',
        label: 'الاسم',
        type: 'text',
        required: true
      },
      {
        name: 'description',
        label: 'الوصف',
        type: 'textarea'
      }
    ],
    submitText: 'تحديث المجموعة',
    isLoading: isUpdatingCluster
  };

  return (
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" gutterBottom>
            إدارة المجموعات
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <TextField
                variant="outlined"
                size="small"
                placeholder="البحث في المجموعات..."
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
            <AddButton onAdd={() => setShowAddModal(true)} />
          </Box>
        </Box>

        {loading ? (
            <Box sx={{ display: 'flex',alignItems:'center', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
        ) : clusters.length === 0 ? (
                <Box sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: '200px',
                  border: '1px dashed #ccc',
                  borderRadius: '4px'
                }}>
                  <Typography variant="h6" color="textSecondary">
                    لم يتم العثور على مجموعات!
                  </Typography>
                </Box>
            ) :(
            <>
              {!expanded && (
                  <>
                    <ReusableTable
                        title={'المجموعات'}
                        data={clusters}
                        columns={clusterColumns}
                        onToggleState={handleStatusToggle }
                        onEdit={handleOpenEditModal}
                    />
                    <Pagination
                        count={totalClusters}
                        page={currentPage}
                        onPageChange={handlePageChange}
                        pageSize={pageSize}
                        onPageSizeChange={handlePageSizeChange}
                        pageSizeOptions={[5, 10, 20]}
                        sx={{ mt: 3 }}
                    />
                  </>
              )}

              <Grow in={expanded} timeout={300}>
                <Box>
                  <Box sx={{
                    display: 'flex',
                    position: 'relative',
                    width: '100%',
                    mt: 3,
                    gap: 3
                  }}>
                    <Paper
                        elevation={3}
                        sx={{
                          flex: 0.3,
                          p: 3,
                          borderRadius: 2,
                          transform: expanded ? 'scale(1.05)' : 'scale(1)',
                          transition: 'transform 0.3s ease',
                          zIndex: 1,
                          backgroundColor: 'background.paper',
                          height: 'fit-content'
                        }}
                    >
                      <Box sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2
                      }}>
                        <Typography variant="h5">
                          {selectedCluster?.name}
                        </Typography>
                        <button
                            onClick={handleCloseExpanded}
                            className="close-button"
                        >
                          &times;
                        </button>
                      </Box>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="body1" sx={{ mb: 2 }}>
                        <strong>المعرف:</strong> {selectedCluster?.id}
                      </Typography>
                      <Typography variant="body1">
                        <strong>الوصف:</strong> {selectedCluster?.description}
                      </Typography>
                    </Paper>

                    <Box sx={{
                      flex: 0.7,
                      minWidth: 0,
                      display: 'flex',
                      flexDirection: 'column'
                    }}>
                      <ReusableTable
                          title={`المناطق في ${selectedCluster?.name}`}
                          data={regions}
                          columns={regionColumns}
                          loading={regionsLoading}
                          sx={{
                            width: '100%',
                            overflowX: 'auto'
                          }}
                      />
                    </Box>
                  </Box>
                </Box>
              </Grow>
              {expanded && (
                  <Pagination
                      count={totalRegions}
                      page={regionsCurrentPage}
                      onPageChange={handleRegionPageChange}
                      pageSize={regionsPageSize}
                      onPageSizeChange={handleRegionPageSizeChange}
                      pageSizeOptions={[5, 10, 20]}
                      sx={{ mt: 3 }}
                  />
              )}
            </>
        )}

        {showAddModal && (
            <ModalFormComponent
                onClose={() => setShowAddModal(false)}
                onSubmit={handleAddCluster}
                formConfig={addClusterFormConfig}
                title="إضافة مجموعة جديدة"
            />
        )}

        {showEditModal && selectedCluster && (
            <ModalFormComponent
                onClose={() => setShowEditModal(false)}
                onSubmit={handleEditCluster}
                formConfig={editClusterFormConfig}
                initialData={{
                  name: selectedCluster.name,
                  description: selectedCluster.description
                }}
                title={`تعديل المجموعة: ${selectedCluster.name}`}
            />
        )}
        {(isAddingCluster || isUpdatingCluster) && (
            <LoadingComponent />
        )}
      </Box>

  );
};

export default ClusterPage;