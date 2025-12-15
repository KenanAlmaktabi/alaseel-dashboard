import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Grid,
    Divider,
    Chip,
    Button,
    Stack
} from '@mui/material';
import {
    LocationOn,
    Phone,
    Email,
    Person,
    DirectionsCar,
    Store,
    Badge,
    CalendarToday,
    Work,
    LocalShipping
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import {getUserById, updateSellerRegions} from '../api/usersService';
import { LoadingComponent } from '../components/Loading/LoadingComponent';
import { useSnackbar } from '../hooks/useSnackbar';
import { useAuth } from "../contexts/AuthContext";
import StatusChip from '../components/Chip/StatusChip';
import {HeaderSection} from '../components/Detail/HeaderSection';
import {NameAvatar} from '../components/ImageAvatar/NameAvatar';
import {DetailItem} from '../components/Detail/DetailItem';
import {ActionButton} from '../components/Buttons/ActionButton';
import {getRegions} from "../api/regionService";
import ModalFormComponent from "../components/Model/ModalFormComponent";

const AdminDetailPage = () => {
    const navigate = useNavigate();
    const { userId } = useParams();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [regionLoading , setRegionLoading] = useState(true);
    const [regionsCurrentPage , setRegionsCurrentPage] = useState(1);
    const [regions , setRegions] = useState([]);
    const [totalRegions , setTotalRegions] = useState();
    const [isUpdatingRegion, setIsUpdatingRegion] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedRegions, setSelectedRegions] = useState([]);
    const { showSnackbar } = useSnackbar();
    const { token } = useAuth();

    const fetchUserData = async () => {
        try {
            setLoading(true);
            const data = await getUserById(token, userId);

            console.log("mmmm" , data)
            if (data.status === 1) {
                setUserData(data.data);
            } else {
                showSnackbar(data.message || 'فشل تحميل بيانات المستخدم', 'error');
            }
        } catch (error) {
            console.error('Error fetching user details:', error);
            showSnackbar('فشل تحميل تفاصيل المستخدم', 'error');
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        if (userId) {
            fetchUserData();
        }
    }, [userId, showSnackbar, token]);

    const fetchRegions = async () => {
        try {
            setRegionLoading(true);
            const response = await getRegions(token, {
                page: regionsCurrentPage,
                status: 1,
            });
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
            setRegionLoading(false);
        }
    };

    useEffect(() => {
        fetchRegions()
    }, [regionsCurrentPage, token]);

    useEffect(() => {
        if (userData && userData.roles[0]?.name === 'seller') {
            setSelectedRegions(userData.regions?.map(region => region.id) || []);
        }
    }, [userData]);

    const handleBack = () => {
        navigate(-1);
    };

    const handleOpenEditRegions = () => {
        setModalOpen(true);
    };

    const handleEditSellerRegion = async (formData) => {
        setIsUpdatingRegion(true);
        try {
            const response = await updateSellerRegions(token, {
                admin_id: userId,
                regions_ids: formData.regions_ids
            });

            if (response.status === 1) {
                showSnackbar(response.message, 'success');
                await fetchUserData()
                setModalOpen(false);
            } else {
                showSnackbar(response.message || 'فشل في تحديث المناطق', 'error');
            }
        } catch (error) {
            console.error('خطأ في تحديث المناطق:', error);
            showSnackbar('فشل في تحديث المناطق', 'error');
        } finally {
            setIsUpdatingRegion(false);
        }
    };

    const editSellerFormConfig = {
        hasImage: false,
        fields: [
            {
                name: 'regions_ids',
                label: 'المناطق',
                type: 'checkbox-group',
                errorMessage: "يرجى اختيار منطقة واحدة على الأقل",
                multiple: true,
                isLoadingGroup: regionLoading,
                options: regions.map(region => ({
                    value: region.id,
                    label: region.name,
                    checked: selectedRegions.includes(region.id)
                })),
                pagination: {
                    page: regionsCurrentPage,
                    totalPages: Math.ceil(totalRegions / 5)*2,
                    pageSize: 5,
                    onChange: (e, page) => setRegionsCurrentPage(page)
                }
            }
        ],
        submitText: 'تحديث مناطق مندوب المبيعات',
        isLoading: isUpdatingRegion
    };


    const renderDriverSection = () => {
        if (!userData || userData.roles[0]?.name !== 'driver') return null;

        return (
            <Grid item xs={12} sx={{ width: '100%' }}>
                <Paper
                    elevation={2}
                    sx={{
                        p: 3,
                        borderRadius: 2,
                        bgcolor: 'background.paper',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                        width: '100%',
                        maxWidth: '100%'
                    }}
                >
                    <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                        <DirectionsCar color="warning" />
                        <Typography variant="h6" color="text.primary">
                            معلومات الشاحنة
                        </Typography>
                    </Stack>

                    <Grid container spacing={2} sx={{ flexDirection: 'row', flexWrap: 'nowrap', overflowX: 'auto' }}>
                        <Grid item>
                            <DetailItem icon={<DirectionsCar />} label="موديل الشاحنة" value={userData.car?.name} />
                        </Grid>
                        <Grid item>
                            <DetailItem icon={<Badge />} label="لوحة الترخيص" value={userData.car?.license_plate} />
                        </Grid>
                        <Grid item>
                            <DetailItem icon={<LocalShipping />} label="سعة الوزن"
                                        value={`${userData.car?.weight_capacity} كغ`} />
                        </Grid>
                        <Grid item>
                            <DetailItem icon={<LocalShipping />} label="سعة الحجم"
                                        value={`${userData.car?.volume_capacity} م³`} />
                        </Grid>
                    </Grid>
                </Paper>
            </Grid>
        );
    };

    const renderSalesRepSection = () => {
        if (!userData || userData.roles[0]?.name !== 'seller') return null;

        return (
            <Grid item xs={12} sx={{ width: '100%' }}>
                <Paper
                    elevation={2}
                    sx={{
                        p: 3,
                        borderRadius: 2,
                        bgcolor: 'background.paper',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                        width: '100%',
                        maxWidth: '100%'
                    }}
                >
                    <Box sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2
                    }}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <Store color="success" />
                            <Typography variant="h6" color="text.primary">
                                المناطق المخصصة
                            </Typography>
                        </Stack>
                        <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            onClick={handleOpenEditRegions}
                            sx={{
                                textTransform: 'none',
                                borderRadius: '8px',
                                px: 2,
                                py: 1
                            }}
                        >
                            تحديث المناطق
                        </Button>
                    </Box>

                    {userData.regions?.length > 0 ? (
                        <Box sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            flexWrap: 'nowrap',
                            gap: 2,
                            mt: 2,
                            overflowX: 'auto',
                            pb: 1
                        }}>
                            {userData.regions.map((region) => (
                                <Paper
                                    key={region.id}
                                    elevation={0}
                                    sx={{
                                        p: 2,
                                        borderRadius: 2,
                                        bgcolor: 'grey.100',
                                        minWidth: '200px',
                                        flex: '0 0 auto'
                                    }}
                                >
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <LocationOn color="success" />
                                        <Box>
                                            <Typography variant="subtitle1" fontWeight={500}>
                                                {region.name}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {region.description}
                                            </Typography>
                                            <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 500 }}>
                                                الكتلة: {region.cluster?.name}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </Paper>
                            ))}
                        </Box>
                    ) : (
                        <Typography variant="body1" color="text.secondary">
                            لا توجد مناطق مخصصة
                        </Typography>
                    )}
                </Paper>
            </Grid>
        );
    };

    if (loading) {
        return <LoadingComponent />;
    }

    if (!userData) {
        return (
            <Box sx={{ p: 3, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
                <Typography variant="h6" color="text.secondary">
                    المستخدم غير موجود
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ p: { xs: 2, md: 4 }  , width: '100%' }}>
            <HeaderSection
                title={userData.name}
                subtitle="تفاصيل الموظف"
                onBack={handleBack}
            />

            <Grid container spacing={4} sx={{ width: '100%' }}>
                <Grid item xs={12} lg={8} sx={{ width: '100%'  }}>
                    <Paper
                        elevation={3}
                        sx={{
                            p: 4,
                            borderRadius: 3,
                            bgcolor: 'background.paper',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 6px 24px rgba(0,0,0,0.15)'
                            },
                           
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 3, flexWrap: 'wrap' }}>
                            <NameAvatar name={userData.name} />

                            <Box sx={{ flex: 1, minWidth: '200px' }}>
                                <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                                    {userData.name}
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                    <StatusChip status={userData.status} />
                                    <Chip
                                        label={userData.roles[0]?.name}
                                        color={
                                            userData.roles[0]?.name === 'super admin' ? 'primary' :
                                                userData.roles[0]?.name === 'admin' ? 'secondary' :
                                                    userData.roles[0]?.name === 'seller' ? 'success' : 'warning'
                                        }
                                        size="small"
                                    />
                                </Box>
                            </Box>

                            <Box sx={{
                                display: 'flex',
                                gap: 2,
                                flexWrap: 'wrap',
                                justifyContent: { xs: 'flex-start', md: 'flex-end' },
                                width: { xs: '100%', md: 'auto' }
                            }}>
                                <ActionButton
                                    icon={<Phone />}
                                    label="اتصال بالمستخدم"
                                    href={`tel:${userData.phone}`}
                                    color="success"
                                />

                                <ActionButton
                                    icon={<Email />}
                                    label="إرسال بريد للمستخدم"
                                    href={`mailto:${userData.email}`}
                                    color="info"
                                />
                            </Box>
                        </Box>

                        <Divider sx={{ my: 3, borderColor: 'divider', borderBottomWidth: 2 }} />

                       <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <DetailItem icon={<Person />} label="الاسم" value={userData.name} />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <DetailItem icon={<Email />} label="البريد الإلكتروني" value={userData.email} color="info" />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <DetailItem icon={<Phone />} label="الهاتف" value={userData.phone} />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <DetailItem icon={<CalendarToday />} label="تاريخ الانضمام"
                                            value={new Date(userData.created_at).toLocaleDateString()}
                                            color="secondary"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <DetailItem icon={<Work />} label="الدور" color="info">
                                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                        {userData.roles.map(role => (
                                            <Chip
                                                key={role.id}
                                                label={role.name}
                                                color={
                                                    role.name === 'super admin' ? 'primary' :
                                                        role.name === 'admin' ? 'secondary' : 'default'
                                                }
                                            />
                                        ))}
                                    </Box>
                                </DetailItem>
                            </Grid>
                        </Grid>
                    </Paper>
                    <Grid container spacing={3} sx={{ mt: 1 }}>
                        {renderDriverSection()}
                        {renderSalesRepSection()}
                    </Grid>
                </Grid>
            </Grid>
            {modalOpen && (
                <ModalFormComponent
                    onClose={() => {
                        setModalOpen(false);
                    }}
                    onSubmit={handleEditSellerRegion}
                    title={'تحديث مناطق مندوب المبيعات'}
                    formConfig={editSellerFormConfig}
                    initialData={{ regions_ids: selectedRegions }}
                />
            )}

            {(isUpdatingRegion) && (
                <LoadingComponent />
            )}
        </Box>
    );
};

export default AdminDetailPage;