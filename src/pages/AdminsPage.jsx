import React, { useState, useEffect } from 'react';
import ReusableTable from '../components/Table/ReusableTable';
import ModalFormComponent from '../components/Model/ModalFormComponent';
import {getUsers, createAdmin, createDriver, createSalesRep} from '../api/usersService';
import { useSnackbar } from '../hooks/useSnackbar';
import { getRegions } from '../api/regionService';
import {getTrucks} from "../api/truckApi";
import {
  Avatar,
  Box, Chip, CircularProgress,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel, Menu,
  MenuItem,
  Select,
  TextField,
  Typography
} from "@mui/material";
import SearchIcon from '@mui/icons-material/Search';
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AddButton from "../components/Buttons/AddButton";
import Pagination from "../components/Pagination/PaginationComponent";
import {LoadingComponent} from "../components/Loading/LoadingComponent";
import {assignRole, getRoles} from "../api/roleApi";
import StatusChip from "../components/Chip/StatusChip";
import ViewMoreButton from "../components/Buttons/ViewMoreButton";
import {useNavigate} from "react-router-dom";


const AdminsPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const { showSnackbar } = useSnackbar();
  const [users , setUsers] = useState([]);
  const [usersPage , setUsersPage] = useState(1);
  const [usersPageSize, setUsersPageSize] = useState(5);
  const [totalUsers , setTotalUsers] = useState();
  const [loadingUsers , setLoadingUsers] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState('name');
  const [statusFilter, setStatusFilter] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [isAddingUser , setIsAddingUser] = useState(false);
  const [roles, setRoles] = useState([]);
  const [roleMenuAnchorEl, setRoleMenuAnchorEl] = useState(null);
  const [currentAdminId, setCurrentAdminId] = useState(null);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [regions, setRegions] = useState([]);
  const [regionsPage, setRegionsPage] = useState(1);
  const [regionsPageSize, setRegionsPageSize] = useState(6);
  const [totalRegions, setTotalRegions] = useState(1);
  const [loadingTruck, setLoadingTruck] = useState(true);
  const [truckList, setTruckList] = useState([]);
  const [totalTrucks, setTotalTrucks] = useState(0);
  const [truckCurrentPage, setTruckCurrentPage] = useState(1);
  const [selectedUserType, setSelectedUserType] = useState(null);
  const token = localStorage.getItem("token");
  const pageSize = 6;
  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const params = {
        page:usersPage,
        size: usersPageSize,
        [searchField]: searchQuery || undefined,
        status: statusFilter !== null ? statusFilter : undefined,
      };

      const response = await getUsers(token, params);
      setUsers(response.data.items);
      setTotalUsers(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching users:', error);
      showSnackbar('Error fetching users', 'error');
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [usersPage,usersPageSize,searchField,searchQuery,statusFilter]);

  useEffect(() => {
    const fetchRegions = async () => {
      try {

        const response = await getRegions(token, {
          page: regionsPage,
          size: regionsPageSize,
          status: 1 
        });
        setRegions(response.data.items || []);
        setTotalRegions(response.data.pagination.total || 1);
      } catch (error) {
        console.error('Error fetching regions:', error);
        showSnackbar('Failed to fetch regions', 'error');
      }
    };
    fetchRegions()
  }, [regionsPage,token,regionsPageSize,modalOpen, showSnackbar]);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        setLoadingRoles(true);
        const response = await getRoles(token);
        setRoles(response.data.items || []);
      } catch (error) {
        console.error('Error fetching roles:', error);
        showSnackbar('Failed to fetch roles', 'error');
      } finally {
        setLoadingRoles(false);
      }
    };
    fetchRoles();
  }, []);


  const handleRoleMenuOpen = (event, adminId) => {
    setCurrentAdminId(adminId);
    setRoleMenuAnchorEl(event.currentTarget);
  };

 
  const handleRoleMenuClose = () => {
    setRoleMenuAnchorEl(null);
    setCurrentAdminId(null);
  };


  const handleAssignRole = async (roleId , adminId = null) => {
    try {
      const response = await assignRole(token, {
        admin_id: currentAdminId || adminId,
        role_id: roleId
      });
      if (response.status === 1) {
        showSnackbar('Role assigned successfully!', 'success');
        await fetchUsers();
      } else {
        showSnackbar(response.message || 'Failed to assign role', 'error');
      }
    } catch (error) {
      console.error('Error assigning role:', error);
      showSnackbar(
          error.response?.data?.message || error.message || 'Failed to assign role',
          'error'
      );
    } finally {
      handleRoleMenuClose();
    }
  };

  const fetchTrucks = async () => {
    try {
      setLoadingTruck(true);
      const params = {
   
        size: 100,
      };

      const response = await getTrucks(token, params);
      setTruckList(response.data.items);
      setTotalTrucks(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching trucks:', error);
      showSnackbar('Error fetching trucks', 'error');
    } finally {
      setLoadingTruck(false);
    }
  };

  useEffect(() => {
    fetchTrucks();
  }, [truckCurrentPage, modalOpen , showSnackbar]);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      setUsersPage(1);
      fetchUsers();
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
    setUsersPage(1);
    handleStatusMenuClose();
  };

  const handlePageChange = (newPage) => {
    setUsersPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setUsersPageSize(newSize);
    setUsersPage(1);
  };

  const handleUserClick = async (user) => {
    console.log("sss",user)
    navigate(`${user.id}`);
  };

  const AdminsColumns = [
    { field: 'name', headerName: 'الاسم' },
    { field: 'email', headerName: 'البريد الإلكتروني', cellStyle: { color: 'primary.main', fontWeight: '600' } },
    { field: 'phone', headerName: 'الهاتف' },
    { field: 'status', headerName: 'الحالة' ,renderCell:(row)=>{
      return <StatusChip status={row.status} />
      } },
    {
      field: 'role',
      headerName: 'الدور',
      renderCell: (row) => {
        const adminRole = row?.roles[0] || 'لا يوجد دور';
        const firstChar = adminRole.charAt(0).toUpperCase();
        return (
            <Chip
                avatar={<Avatar>{firstChar}</Avatar>}
                label={adminRole}
                // onClick={(e) => {
                //   e.stopPropagation();
                //   handleRoleMenuOpen(e, row.id);
                // }}
                variant="outlined"
                // sx={{ cursor: 'pointer' }}
            />
        );
      }
    },
    {field: 'viewMore' , headerName: 'التفاصيل',
      renderCell: (row) => (
          <ViewMoreButton title={"التفاصيل"} row={row} handleFun={handleUserClick}/>
      )
    },
  ];

  const getFormConfig = () => {
    switch (selectedUserType) {
      case 'admin':
        return {
          hasImage: false,
          fields: [
            {
              name: 'name',
              label: 'الاسم',
              type: 'text',
              required: true,
              errorMessage: "الاسم مطلوب"
            },
            {
              name: 'email',
              label: 'البريد الإلكتروني',
              type: 'email',
              required: true,
              errorMessage: "البريد الإلكتروني مطلوب",
              validation: (value) => /^\S+@\S+\.\S+$/.test(value),
              validationMessage: "يرجى إدخال بريد إلكتروني صحيح (example@domain.com)"
            },
            {
              name: 'phone',
              label: 'رقم الهاتف',
              type: 'text',
              required: true,
              errorMessage: "رقم الهاتف مطلوب",
              validation: (value) => /^09\d{8}$/.test(value),
              validationMessage: "يرجى إدخال رقم هاتف صحيح يبدأ بـ 09 ويتكون من 10 أرقام"
            },
          ]
        };
      case 'driver':
        return {
          hasImage: false,
          fields: [
            {
              name: 'name',
              label: 'الاسم',
              type: 'text',
              required: true,
              errorMessage: "الاسم مطلوب"
            },
            {
              name: 'email',
              label: 'البريد الإلكتروني',
              type: 'email',
              required: true,
              errorMessage: "البريد الإلكتروني مطلوب",
              validation: (value) => /^\S+@\S+\.\S+$/.test(value),
              validationMessage: "يرجى إدخال بريد إلكتروني صحيح (example@domain.com)"
            },
            {
              name: 'phone',
              label: 'رقم الهاتف',
              type: 'text',
              required: true,
              errorMessage: "رقم الهاتف مطلوب",
              validation: (value) => /^09\d{8}$/.test(value),
              validationMessage: "يرجى إدخال رقم هاتف صحيح يبدأ بـ 09 ويتكون من 10 أرقام"
            },
            {
              name: 'carId',
              label: 'الشاحنة',
              type: 'select',
              required: true,
              errorMessage: "الشاحنة مطلوبة",
              options: truckList.map(truck => ({
                value: truck.id,
                label: truck.admin_id ?`${truck.name } ` : `${truck.name } `,
                description:truck.admin_id ? `تم تعيين سائق` : `لم يتم تعيين سائق`,
                    status: truck.status === 1 ? 'نشط' : 'غير نشط'
              })
              ),

            }
          ]
        };
      case 'salesRep':
        return {
          hasImage: false,
          fields: [
            {
              name: 'name',
              label: 'الاسم',
              type: 'text',
              required: true,
              errorMessage: "الاسم مطلوب"
            },
            {
              name: 'email',
              label: 'البريد الإلكتروني',
              type: 'email',
              required: true,
              errorMessage: "البريد الإلكتروني مطلوب",
              validation: (value) => /^\S+@\S+\.\S+$/.test(value),
              validationMessage: "يرجى إدخال بريد إلكتروني صحيح (example@domain.com)"
            },
            {
              name: 'phone',
              label: 'رقم الهاتف',
              type: 'text',
              required: true,
              errorMessage: "رقم الهاتف مطلوب",
              validation: (value) => /^09\d{8}$/.test(value),
              validationMessage: "يرجى إدخال رقم هاتف صحيح يبدأ بـ 09 ويتكون من 10 أرقام"
            },
            {
              name: 'regions',
              label: 'المناطق',
              type: 'checkbox-group',
              multiple: true,
              required: true,
              errorMessage: "يجب اختيار منطقة واحدة على الأقل",
              options: regions.map(region => ({
                value: region.id,
                label: region.name
              })),
              pagination: {
                page: regionsPage,
                totalPages: totalRegions ,
                pageSize: regionsPageSize,
                onChange: (e, page) => setRegionsPage(page)
              }
            }
          ]
        };
      default:
        return {
          hasImage: false,
          fields: []
        };
    }
  };

  const handleSubmitForm = async (formData) => {
    setIsAddingUser(true);
    try {
      let response;
      console.log("form data" , formData)
      switch (selectedUserType) {
        case 'admin':
          response = await createAdmin(token, {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            status: 1,
            image: formData.image,
          });
          await handleAssignRole(2 , totalUsers + 1)
          break;
        case 'driver':
          response = await createDriver(token, {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            status: 1,
            image: formData.image,
            carId: formData.carId
          });
          break;
        case 'salesRep':
          response = await createSalesRep(token, {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            status: 1,
            image: formData.image,
            regions: formData.regions
          });
          break;
        default:
          throw new Error('Invalid user type');
      }

      if (response.status === 1) {
        showSnackbar(response.message || `${selectedUserType} created successfully!`, 'success');
        await fetchUsers();
      } else {
        showSnackbar(response.message || `Failed to create ${selectedUserType}`, 'error');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      showSnackbar(
          error.response?.data?.message || error.message || `Failed to create ${selectedUserType}`,
          'error'
      );
    } finally {
      setModalOpen(false);
      setIsAddingUser(false);
      setSelectedUserType(null);
    }
  };

  const handleUserTypeSelect = (type) => {
    setSelectedUserType(type);
  };

  const UserTypeSelection = ({ onSelect, onClose }) => {
    return (
        <div className="modal-overlay truck-form-modal">
          <div className="modal-content">
          <span className="close-button" onClick={onClose}>
            &times;
          </span>
            <h2 style={{ marginBottom: "20px" }}>اختر نوع المستخدم</h2>
            <div className="form-container">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <button
                    className="submit-button"
                    onClick={() => onSelect('admin')}
                    style={{ width: '100%' }}
                >
                  إضافة مدير
                </button>
                <button
                    className="submit-button"
                    onClick={() => onSelect('driver')}
                    style={{ width: '100%' }}
                >
                  إضافة سائق
                </button>
                <button
                    className="submit-button"
                    onClick={() => onSelect('salesRep')}
                    style={{ width: '100%' }}
                >
                  إضافة مندوب مبيعات
                </button>
              </div>
            </div>
          </div>
        </div>
    );
  };


  return (
    <div style={{ padding: "20px" }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
         إدارة الموظفين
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
                <MenuItem value="phone">رقم الهاتف</MenuItem>
                <MenuItem value="role_id">الدور</MenuItem>
              </Select>
            </FormControl>
            {searchField === 'role_id' && (
                <FormControl sx={{ minWidth: 120, mr: 1 }} size="small">
                  <InputLabel>تصفية الأدوار</InputLabel>
                  <Select
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(Number(e.target.value))}
                      label="البحث حسب"
                  >
                    <MenuItem value="2">مدير</MenuItem>
                    <MenuItem value="4">سائق</MenuItem>
                    <MenuItem value="3">مندوب</MenuItem>
                  </Select>
                </FormControl>
            )}
            {(searchField === 'name' || searchField === 'phone') && <TextField
                variant="outlined"
                size="small"
                placeholder={`البحث عن ${searchField === 'name' ? 'الاسم' : 'رقم الهاتف'}...`}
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
            />}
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
          <Menu
              anchorEl={roleMenuAnchorEl}
              open={Boolean(roleMenuAnchorEl)}
              onClose={handleRoleMenuClose}
          >
            {loadingRoles ? (
                <MenuItem disabled>
                  <CircularProgress size={24} />
                </MenuItem>
            ) : (
                roles.map((role) => (
                    <MenuItem
                        key={role.id}
                        onClick={() => handleAssignRole(role.id)}
                    >
                      {role.name}
                    </MenuItem>
                ))
            )}
          </Menu>
          <AddButton onAdd={() => setModalOpen(true)} />
        </Box>
      </Box>
      {loadingUsers ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
      ) : (
          users.length === 0 ? (
              <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '200px',
                border: '1px dashed #ccc',
                borderRadius: '4px'
              }}>
                <Typography variant="h6" color="textSecondary">
                  لم يتم العثور على مديرين!
                </Typography>
              </Box>
          ) : (
              <>
                <ReusableTable
                  title=" الموظفين"
                  data={users}
                  columns={AdminsColumns}
                />

                <Pagination
                    count={totalUsers}
                    page={usersPage}
                    onPageChange={handlePageChange}
                    pageSize={usersPageSize}
                    onPageSizeChange={handlePageSizeChange}
                />
              </>
          )
      )}

      {modalOpen && !selectedUserType && (
          <UserTypeSelection
              onSelect={handleUserTypeSelect}
              onClose={() => setModalOpen(false)}
          />
      )}

      {modalOpen && selectedUserType && (
          <ModalFormComponent
              onClose={() => {
                setModalOpen(false);
                setSelectedUserType(null);
              }}
              onSubmit={handleSubmitForm}
              title={`إضافة ${selectedUserType === 'salesRep' ? 'مندوب مبيعات جديد' : selectedUserType === 'admin' ? 'مدير جديد' : 'سائق جديد'}`}
              formConfig={getFormConfig()}
          />
      )}

      {(isAddingUser) && (
          <LoadingComponent />
      )}
    </div>
  );
};

export default AdminsPage;