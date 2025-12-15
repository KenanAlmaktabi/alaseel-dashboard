import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Grid,
  Divider,
} from '@mui/material';
import { 
  LocationOn, 
  Phone, 
  Email,
  Info,
  Map, 
  Link as LinkIcon
} from '@mui/icons-material';
import StatusChip from '../components/Chip/StatusChip';
import { useNavigate, useParams } from 'react-router-dom';
import { getStoreById } from '../api/usersService';
import { LoadingComponent } from '../components/Loading/LoadingComponent';
import { useSnackbar } from '../hooks/useSnackbar';
import {useAuth} from "../contexts/AuthContext";
import {DetailItem} from "../components/Detail/DetailItem";
import {ActionButton} from "../components/Buttons/ActionButton";
import {HeaderSection} from "../components/Detail/HeaderSection";
import {NameAvatar} from "../components/ImageAvatar/NameAvatar";
import { useTheme } from '@mui/material/styles';

const StoreDetailsPage = () => {
  const navigate = useNavigate();
  const { storeId } = useParams();
  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showSnackbar } = useSnackbar();
  const {token} = useAuth();
  const theme = useTheme();

  useEffect(() => {
    const fetchStoreData = async () => {
      try {
        setLoading(true);
        const data = await getStoreById(token, storeId);
        
        if (data.status === 1) {
          setStoreData(data.data);
        } else {
          showSnackbar(data.message || 'فشل تحميل بيانات المتجر', 'error');
        }
      } catch (error) {
        console.error('حدث خطأ أثناء جلب تفاصيل المتجر:', error);
        showSnackbar('فشل تحميل تفاصيل المتجر', 'error');
      } finally {
        setLoading(false);
      }
    };

    if (storeId) {
      fetchStoreData();
    }
  }, [storeId, showSnackbar]);

  const handleBack = () => {
    navigate(-1);
  };


const handleViewOnMap = () => {
    if (storeData?.store?.lat && storeData?.store?.lng) {
        const mapUrl = `https://www.google.com/maps?q=${storeData.store.lat},${storeData.store.lng}`;
        window.open(mapUrl, '_blank');
    }
};

if (loading) {
    return <LoadingComponent />;
}

if (!storeData) {
    return (
        <Box sx={{ p: 3, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <Typography variant="h6" color="text.secondary">
                المتجر غير موجود
            </Typography>
        </Box>
    );
}

const { store, name: userName, email: userEmail } = storeData;

    return (
        <Box sx={{
            p: { xs: 2, md: 4 },
            animation: 'fadeIn 0.5s ease',
            '@keyframes fadeIn': {
                from: { opacity: 0 },
                to: { opacity: 1 }
            }
        }}>
            <HeaderSection
                title={store.name}
                subtitle="تفاصيل المتجر"
                onBack={handleBack}
            />

            <Grid container spacing={4}>
                <Grid item xs={12} lg={8}>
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
                            }
                        }}
                    >
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            mb: 4,
                            gap: 3,
                            flexWrap: 'wrap'
                        }}>
                            <NameAvatar name={store.name} />

                            <Box sx={{ flex: 1, minWidth: '200px' }}>
                                <Typography variant="h5" sx={{
                                    fontWeight: 600,
                                    mb: 1,
                                    color: theme.palette.mode === 'dark' ? 'primary.light' : 'primary.dark'
                                }}>
                                    {store.name}
                                </Typography>
                                <StatusChip status={store.status} />
                            </Box>

                            <Box sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                gap: 2,
                                flexWrap: 'wrap',
                                justifyContent: { xs: 'flex-start', md: 'flex-end' },
                                width: { xs: '100%', md: 'auto' }
                            }}>
                                <ActionButton
                                    icon={<Map />}
                                    label="عرض على الخريطة"
                                    onClick={handleViewOnMap}
                                    disabled={!store.lat || !store.lng}
                                    color="primary"
                                />

                                <ActionButton
                                    icon={<LinkIcon />}
                                    label="اتصال بالمتجر"
                                    href={`tel:${store.phone1}`}
                                    color="success"
                                />

                                <ActionButton
                                    icon={<Email />}
                                    label="إرسال بريد للمستخدم"
                                    href={`mailto:${userEmail}`}
                                    color="info"
                                />
                            </Box>
                        </Box>

                        <Divider sx={{
                            my: 3,
                            borderColor: 'divider',
                            borderBottomWidth: 2,
                            opacity: 0.8
                        }} />

                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <DetailItem icon={<Phone />} label="الهاتف الرئيسي" value={store.phone1} />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <DetailItem icon={<Phone />} label="الهاتف الثانوي" value={store.phone2 || 'غير متوفر'} />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <DetailItem icon={<Email />} label="البريد الإلكتروني" value={userEmail} color="info" />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <DetailItem icon={<Info />} label="اسم المستخدم" value={userName} color="secondary" />
                            </Grid>

                            <Grid item xs={12}>
                                <DetailItem icon={<LocationOn />} label="العنوان" color="warning">
                                    <Typography variant="body1">{store.address}</Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                        المنطقة: {store.region_name}
                                    </Typography>
                                </DetailItem>
                            </Grid>

                            {store.additional_info && (
                                <Grid item xs={12}>
                                    <DetailItem icon={<Info />} label="معلومات إضافية" value={store.additional_info} color="success" />
                                </Grid>
                            )}
                        </Grid>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default StoreDetailsPage;