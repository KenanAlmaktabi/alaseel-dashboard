import React, { useState, useEffect } from "react";
import ReusableTable from "../components/Table/ReusableTable";
import Pagination from "../components/Pagination/PaginationComponent";
import { getRegions, createRegion, updateRegion, getRegionsForCluster } from "../api/regionService";
import { getClusters } from "../api/clusterService";
import {TextField, Menu, MenuItem, IconButton, Box, Chip, Stack, Typography, CircularProgress} from "@mui/material";
import { Search, MoreVert, ExpandMore, ExpandLess } from "@mui/icons-material";
import ModalFormComponent from "../components/Model/ModalFormComponent";
import { useSnackbar } from '../hooks/useSnackbar';
import {LoadingComponent} from "../components/Loading/LoadingComponent";

export default function RegionPage() {
  const { showSnackbar } = useSnackbar();
  const [regionsCurrentPage, setRegionsCurrentPage] = useState(1);
  const [regionsPageSize, setRegionsPageSize] = useState(10);
  const [regionsData, setRegions] = useState([]);
  const [totalRegions, setTotalRegions] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRegion, setEditingRegion] = useState(null);
  const [clusters, setClusters] = useState([]);
  const [showClusters, setShowClusters] = useState(false);
  const [selectedClusterId, setSelectedClusterId] = useState(null);
  const [isAddingRegion , setIsAddingRegoin] = useState(false);
  const [isUpdatingRegion , setIsUpdatingRegoin] = useState(false);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchClusters();
    fetchRegions();
  }, [regionsCurrentPage, regionsPageSize, searchQuery, statusFilter, token, selectedClusterId]);

  const fetchClusters = async () => {
    try {
      const response = await getClusters(token, {
        page: 1,
        size: 100,
        status: 1
      });
      setClusters(response.data.items);
    } catch (error) {
      console.error("Failed to fetch clusters:", error);
    }
  };

  const fetchRegions = async () => {
    try {
      setLoading(true);
      let response;

      if (selectedClusterId) {
        response = await getRegionsForCluster(token, {
          page: regionsCurrentPage,
          size: regionsPageSize,
          status: statusFilter,
          cluster_id: selectedClusterId
        });
      } else {
        response = await getRegions(token, {
          page: regionsCurrentPage,
          size: regionsPageSize,
          status: statusFilter,
          name: searchQuery,
        });
      }

      const transformedData = response.data.items.map(item => ({
        id: item.id,
        name: item.name,
        description: item.description,
        clusterId: item.cluster_id,
        status: item.status === 1
      }));

      setRegions(transformedData);
      setTotalRegions(response.data.pagination.total);
    } catch (error) {
      console.error("Failed to fetch regions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClusterClick = (clusterId) => {
    setSelectedClusterId(clusterId === selectedClusterId ? null : clusterId);
    setRegionsCurrentPage(1);
  };

  const handleAddRegion = async (formData) => {
    setIsAddingRegoin(true)
    try {
      const regionData = {
        name: formData.name,
        description: formData.description,
        cluster_id: parseInt(formData.clusterId),
        status: 1
      };

      const response = await createRegion(token, regionData);

      if (response.status === 1) {
        showSnackbar(response.message || "تم إنشاء المنطقة بنجاح!", 'success');
        await fetchRegions();
        setShowAddForm(false);
      } else {
        showSnackbar(response.message || "فشل في إنشاء المنطقة", 'error');
      }
    } catch (error) {
      console.error("Failed to create region:", error);
      showSnackbar(
        error.response?.data?.message || error.message || "فشل في إنشاء المنطقة",
        'error'
      );
    } finally {
      setIsAddingRegoin(false)
    }
  };


  const regionColumns = [
    { field: 'id', headerName: 'المعرف', width: 80 },
    { field: 'name', headerName: 'الاسم' },
    { field: 'description', headerName: 'الوصف' },
    { field: 'clusterId', headerName: 'معرف المجموعة' },
    { field: 'status', headerName: 'الحالة' },
  ];

  const regionColumnsWidth = {
    id: '10%',
    name: '20%',
    description: '35%',
    clusterId: '15%',
    status: '20%'
  };

  const handleToggleState = async (row) => {
    setIsUpdatingRegoin(true)
    try {
      const regionData = {
        name: row.name,
        description: row.description,
        cluster_id: parseInt(row.clusterId),
        status: !row.status
      };

      const response = await updateRegion(
        token,
        row.id,
        regionData
      );

      if (response.status === 1) {
        showSnackbar(response.message || "تم تحديث حالة المنطقة بنجاح!", 'success');
        await fetchRegions();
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
      setIsUpdatingRegoin(false)
    }
  };

  const handleEditRegion = (region) => {
    setEditingRegion(region);
  };

  const handleUpdateRegion = async (formData) => {
    setIsUpdatingRegoin(true)
    try {
      const regionData = {
        name: formData.name,
        description: formData.description,
        cluster_id: parseInt(formData.clusterId),
        status: editingRegion.status
      };

      const response = await updateRegion(
        token,
        editingRegion.id,
        regionData
      );

      if (response.status === 1) {
        showSnackbar(response.message || "تم تحديث المنطقة بنجاح!", 'success');
        await fetchRegions();
        setEditingRegion(null);
      } else {
        showSnackbar(response.message || "فشل في تحديث المنطقة", 'error');
      }
    } catch (error) {
      console.error("Failed to update region:", error);
      showSnackbar(
        error.response?.data?.message || error.message || "فشل في تحديث المنطقة",
        'error'
      );
    } finally {
      setIsUpdatingRegoin(false)
    }
  };

  const editRegionFormConfig = {
    hasImage: false,
    submitText: "تحديث المنطقة",
    fields: [
      {
        name: 'name',
        label: 'الاسم',
        type: 'text',
        required: true,
        errorMessage: "اسم المنطقة مطلوب"
      },
      {
        name: 'description',
        label: 'الوصف',
        type: 'textarea',
        required: true,
        errorMessage: "الوصف مطلوب",
        height: '80px'
      },
      {
        name: 'clusterId',
        label: 'المجموعة',
        type: 'select',
        required: true,
        errorMessage: "المجموعة مطلوبة",
        options: [
          { value: null, label: "اختر مجموعة" },
          ...clusters.map(cluster => ({
            value: cluster.id,
            label: `${cluster.name} (ID: ${cluster.id})`
          }))
        ]
      }
    ]
  };

  const regionFormConfig = {
    hasImage: false,
    submitText: "إضافة منطقة",
    fields: [
      {
        name: 'name',
        label: 'الاسم',
        type: 'text',
        required: true,
        errorMessage: "اسم المنطقة مطلوب"
      },
      {
        name: 'description',
        label: 'الوصف',
        type: 'textarea',
        required: true,
        errorMessage: "الوصف مطلوب",
        height: '80px'
      },
      {
        name: 'clusterId',
        label: 'المجموعة',
        type: 'select',
        required: true,
        errorMessage: "المجموعة مطلوبة",
        options: [
          ...clusters.map(cluster => ({
            value: cluster.id,
            label: `${cluster.name} (ID: ${cluster.id})`
          }))
        ]
      },
    ]
  };

  const handleRegionPageChange = (newPage) => {
    setRegionsCurrentPage(newPage);
  };

  const handleRegionPageSizeChange = (newSize) => {
    setRegionsPageSize(newSize);
    setRegionsCurrentPage(1);
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      setRegionsCurrentPage(1);
      fetchRegions()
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
    setRegionsCurrentPage(1);
    handleStatusMenuClose();
  };


  return (
    <div style={{ padding: "20px" }}>
      <Box sx={{ mb: 2 }}>
        <Box
          sx={{
            p: 2,
            border: '1px solid #ddd',
            borderRadius: 1,
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
          onClick={() => setShowClusters(!showClusters)}
        >
          <Typography variant="subtitle1">
            {selectedClusterId
              ? `عرض المناطق للمجموعة ID: ${selectedClusterId}`
              : 'عرض المجموعات'}
          </Typography>
          {showClusters ? <ExpandLess /> : <ExpandMore />}
        </Box>

        {showClusters && (
          <Box sx={{ p: 2, border: '1px solid #eee', borderTop: 0, borderRadius: '0 0 4px 4px' }}>
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
              <Chip
                label="جميع المجموعات"
                onClick={() => handleClusterClick(null)}
                color={selectedClusterId === null ? 'primary' : 'default'}
              />
              {clusters.map(cluster => (
                <Chip
                  key={cluster.id}
                  label={`${cluster.name} (ID: ${cluster.id})`}
                  onClick={() => handleClusterClick(cluster.id)}
                  color={selectedClusterId === cluster.id ? 'primary' : 'default'}
                />
              ))}
            </Stack>
          </Box>
        )}
      </Box>
        <ReusableTable
          title="المناطق"
          data={regionsData}
          columns={regionColumns}
          columnWidths={regionColumnsWidth}
          onAdd={() => setShowAddForm(true)}
          onEdit={handleEditRegion}
          onToggleState={handleToggleState}
          customHeader={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px', flexGrow: 1 }}>
              <TextField
                size="small"
                placeholder="البحث بالاسم"
                InputProps={{
                  startAdornment: <Search color="action" />,
                }}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                sx={{ width: 300 }}
              />
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton onClick={handleStatusMenuOpen}>
                  <MoreVert />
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
            </Box>
          }
          loading={loading}
        />
        <Pagination
          count={totalRegions}
          page={regionsCurrentPage}
          onPageChange={handleRegionPageChange}
          pageSize={regionsPageSize}
          onPageSizeChange={handleRegionPageSizeChange}
          pageSizeOptions={[5, 10, 20]}
          sx={{ mt: 5, alignSelf: 'flex-end' }}
        />

      {editingRegion && (
        <ModalFormComponent
          onClose={() => setEditingRegion(null)}
          onSubmit={handleUpdateRegion}
          formConfig={editRegionFormConfig}
          initialData={{
            name: editingRegion.name,
            description: editingRegion.description,
            clusterId: editingRegion.clusterId
          }}
          title="تعديل المنطقة"
        />
      )}

      {showAddForm && (
        <ModalFormComponent
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddRegion}
          formConfig={regionFormConfig}
          title="إضافة منطقة جديدة"
        />
      )}


      {(isAddingRegion || isUpdatingRegion) && (
          <LoadingComponent />
      )}
    </div>
  );
}