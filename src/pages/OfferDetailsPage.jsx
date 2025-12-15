import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Chip,
    Grid,
    Card,
    CardMedia,
    Paper,
    CircularProgress, CardContent, Stack,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSnackbar } from '../hooks/useSnackbar';
import { getOfferById, updateOffer } from '../api/offerService';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import Button from '@mui/material/Button';
import {extractErrorMessages, formatDateTime, formatPrice} from "../helpers/HelperFunctions";
import ModalFormComponent from "../components/Model/ModalFormComponent";
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import EventIcon from '@mui/icons-material/Event';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import InventoryIcon from '@mui/icons-material/Inventory';
import {IMAGE_URL} from "../config/server_config";

const OfferDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { token } = useAuth();
    const { showSnackbar } = useSnackbar();
    const [offer, setOffer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isUpdatingOffer, setIsUpdatingOffer] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [offerType, setOfferType] = useState(null);

    useEffect(() => {
        const fetchOffer = async () => {
            try {
                setLoading(true);
                const response = await getOfferById(token, id);
                if (response.status === 1) {
                    setOffer(response.data);
                    setOfferType(response.data.type === 'discount' ? "0" : "1");
                } else {
                    showSnackbar(response.message || 'فشل في جلب تفاصيل العرض', 'error');
                }
            } catch (error) {
                console.error('Error fetching offer:', error);
                showSnackbar('خطأ في جلب تفاصيل العرض', 'error');
            } finally {
                setLoading(false);
            }
        };

        fetchOffer();
    }, [id, token]);

    const handleEditOffer = async (updatedOffer) => {
        setIsUpdatingOffer(true);
        try {
            const offerData = {
                name: updatedOffer.name,
                description: updatedOffer.description,
                type: updatedOffer.type === "0" ? 1 : 2,
                discount: updatedOffer.type === "0" ? Number(updatedOffer.discount) : null,
                fixed_price: updatedOffer.type === "1" ? Number(updatedOffer.fixed_price) : null,
                start_date: formatDateTime(updatedOffer.start_date),
                end_date: formatDateTime(updatedOffer.end_date),
                package_volume: Number(updatedOffer.package_volume || offer.package_volume),
                units_per_package: Number(updatedOffer.units_per_package),
                status: offer.status
            };

            const formDataObj = new FormData();
            Object.keys(offerData).forEach(key => {
                if (offerData[key] !== null && offerData[key] !== undefined) {
                    formDataObj.append(key, offerData[key]);
                }
            });

            if (updatedOffer.image && updatedOffer.image instanceof File) {
                formDataObj.append('image', updatedOffer.image);
                console.log("here 1")
            }
            // else {
            //     const file = await getImageFileFromUrl(`${IMAGE_URL}/${offer.image}`);
            //     formDataObj.append('image', file);
            //     console.log("here 2")
            // }

            const response = await updateOffer(token, id, formDataObj);

            if (response.status === 1) {
                showSnackbar('تم تحديث العرض بنجاح', 'success');
                setShowEditModal(false);
                const refreshed = await getOfferById(token, id);
                setOffer(refreshed.data);
            } else {
                showSnackbar(response.message || 'فشل في تحديث العرض', 'error');
            }
        } catch (error) {
            console.error('Error updating offer:', error);
            const errorMessage = error
                ? extractErrorMessages(error)
                : error.message || 'حدث خطأ أثناء محاولة تعديل العرض';
            showSnackbar(errorMessage, 'error');
        } finally {
            setIsUpdatingOffer(false);
        }
    };

    const handleProductClick = (item)=>{
        const { product: pObject, variant } = item
        const { product } = variant || {};
        console.log("ooooo",product);
        return     navigate(`products/${pObject?.id || product.id}`);

    }

    const editOfferFormConfig = {
        hasImage: true,
        fields: [
            {
                name: 'name',
                label: 'اسم العرض',
                type: 'text',
                required: true,
                errorMessage: "اسم العرض مطلوب"
            },
            {
                name: 'description',
                label: 'الوصف',
                type: 'textarea',
                required: true,
                errorMessage: "الوصف مطلوب"
            },
            {
                name: 'discount',
                label: 'الخصم (%)',
                type: 'number',
                required: offerType === "0",
                errorMessage: "الخصم مطلوب لعروض الخصم",
                hidden: offerType !== "0"
            },
            {
                name: 'fixed_price',
                label: 'سعر ثابت',
                type: 'number',
                required: offerType === "1",
                errorMessage: "السعر الثابت مطلوب لعروض الباقات",
                hidden: offerType !== "1"
            },
            // {
            //     name: 'package_volume',
            //     label: 'حجم العبوة',
            //     type: 'text',
            //     required: true,
            //     errorMessage: "حجم العبوة مطلوب",
            // },
            {
                name: 'units_per_package',
                label: 'الوحدات لكل باقة',
                type: 'text',
                required: true,
                errorMessage: "الوحدات لكل باقة مطلوبة",
                hidden: offerType !== "1"
            },
            {
                name: 'start_date',
                label: 'تاريخ البداية',
                type: 'datetime-local',
                required: true,
                errorMessage: "تاريخ البداية مطلوب"
            },
            {
                name: 'end_date',
                label: 'تاريخ النهاية',
                type: 'datetime-local',
                required: true,
                errorMessage: "تاريخ النهاية مطلوب"
            }
        ],
        submitText: 'تحديث العرض',
        isLoading: isUpdatingOffer,
    };

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                <CircularProgress />
            </Container>
        );
    }

    if (!offer) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Typography variant="h5" color="error">العرض غير موجود</Typography>
            </Container>
        );
    }


    const formatDisplayDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };


    const InfoCard = ({ icon, title, value, color = "primary" }) => (
        <Card
            sx={{
                minWidth: 270,
                borderRadius: 3,
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.4)',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 6px 25px rgba(0,0,0,0.12)',
                },
                overflow: 'visible',
                position: 'relative',
                zIndex: 1,
            }}
        >
            <CardContent>
                <Stack direction="row" alignItems="center" spacing={2}>
                    <Box
                        sx={{
                            p: 1.5,
                            bgcolor: `${color}.main`,
                            color: 'white',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                            transition: 'background 0.3s ease',
                            '&:hover': {
                                bgcolor: `${color}.dark`,
                            }
                        }}
                    >
                        {icon}
                    </Box>
                    <Box sx={{ paddingRight:2}}>
                        <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            fontWeight={500}
                            sx={{ letterSpacing: '0.5px' }}
                        >
                            {title}
                        </Typography>
                        <Typography
                            variant="body1"
                            fontWeight="normal"
                            sx={{
                                mt: 0.5,
                                color: `${color}.main`,
                            }}
                        >
                            {value}
                        </Typography>
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );


    const ProductItemCard = ({ item }) => {
        console.log('item' ,item )
        const { product: pObject, variant, quantity_required } = item;
        const { product, attribute_values } = variant || {};

        return (
            <Paper
                elevation={0}
                sx={{
                    position: 'relative',
                    bgcolor: 'background.paper',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    p: 3,
                    transition: 'all 0.3s ease',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
                    '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 6px 16px rgba(0, 0, 0, 0.1)',
                        borderColor: 'primary.main',
                    },
                    overflow: 'hidden'
                }}
            >

                <Typography
                    variant="h6"
                    fontWeight="600"
                    gutterBottom
                    sx={{
                        color: 'text.primary',
                        letterSpacing: '0.3px'
                    }}
                >
                    {product?.name || pObject.name}
                </Typography>


                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        الكمية المطلوبة: <strong>{quantity_required}</strong>
                    </Typography>
                </Box>


                {attribute_values?.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            fontWeight="medium"
                            sx={{ display: 'block', mb: 1 }}
                        >
                            السمات:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {attribute_values.map((attrVal) => (
                                <Chip
                                    key={attrVal.id}
                                    label={`${attrVal.attribute.name}: ${attrVal.value}`}
                                    size="small"
                                    sx={{
                                        bgcolor: 'primary.lighter',
                                        color: 'primary.dark',
                                        fontWeight: 500,
                                        fontSize: '0.75rem',
                                        borderRadius: 1.5,
                                        px: 1,
                                        height: 22,
                                        '& .MuiChip-label': {
                                            px: 0.5
                                        }
                                    }}
                                />
                            ))}
                        </Box>
                    </Box>
                )}
            </Paper>
        );
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Button
                    startIcon={<ArrowBackIcon sx={{ml:0.6}}/>}
                    onClick={() => navigate(-1)}
                    sx={{
                        textTransform: 'none',
                        fontWeight: 500,
                        color: 'text.secondary',
                        borderColor: 'divider',
                        borderRadius: 2,
                        px: 2,
                        py: 1,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            bgcolor: 'action.hover',
                            borderColor: 'primary.main',
                            color: 'primary.main',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        },
                        '& .MuiButton-startIcon': {
                            transition: 'transform 0.3s ease',
                        },
                        '&:hover .MuiButton-startIcon': {
                            transform: 'translateX(-4px)',
                        }
                    }}
                    variant="outlined"
                >
                    العودة إلى العروض
                </Button>

                <Button
                    variant="contained"
                    startIcon={<EditIcon sx={{ml:1}} />}
                    onClick={() => setShowEditModal(true)}
                    sx={{
                        textTransform: 'none',
                        fontWeight: 600,
                        borderRadius: 2,
                        px: 2.5,
                        py: 1.2,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        background: 'linear-gradient(to right, #4f46e5, #3b82f6)',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            background: 'linear-gradient(to right, #3730a3, #2563eb)',
                            boxShadow: '0 6px 16px rgba(0,0,0,0.15)',
                            transform: 'translateY(-1px)',
                        },
                        '& .MuiButton-endIcon': {
                            transition: 'transform 0.3s ease',
                        },
                        '&:hover .MuiButton-endIcon': {
                            transform: 'rotate(15deg)',
                        }
                    }}
                >
                    تعديل العرض
                </Button>
            </Box>


            <Card sx={{ mb: 4, borderRadius: 3, overflow: 'hidden' }}>
                <Box sx={{
                    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                    p: 4,
                    display: 'flex',
                    alignItems: 'center',
                    color: 'white'
                }}>
                    {offer.image && (
                        <CardMedia
                            component="img"
                            src={`${IMAGE_URL}/${offer.image}`}
                            alt={offer.name}
                            sx={{
                                width: 120,
                                height: 120,
                                borderRadius: 2,
                                objectFit: 'cover',
                                ml: 4,
                                border: '4px solid white'
                            }}
                        />
                    )}
                    <Box>
                        <Typography variant="h3" fontWeight="bold" gutterBottom>
                            {offer.name}
                        </Typography>
                        <Typography variant="body1" sx={{ opacity: 0.9 }}>
                            {offer.description}
                        </Typography>
                    </Box>
                </Box>
            </Card>


            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={6} lg={3}>
                    <InfoCard
                        icon={<LocalOfferIcon />}
                        title="نوع العرض"
                        value={offer.type === 'discount' ? 'خصم' : 'باقة'}
                        color="primary"
                    />
                </Grid>
                {offer.type === 'discount' ? (
                    <Grid item xs={12} md={6} lg={3}>
                        <InfoCard
                            icon={<AttachMoneyIcon />}
                            title="الخصم"
                            value={`${offer.discount}% خصم`}
                            color="success"
                        />
                    </Grid>
                ) : (
                    <Grid item xs={12} md={6} lg={3}>
                        <InfoCard
                            icon={<AttachMoneyIcon />}
                            title="السعر الثابت"
                            value={`${formatPrice(offer.fixed_price)}`}
                            color="success"
                        />
                    </Grid>
                )}
                {offer.type === 'discount' && <Grid item xs={12} md={6} lg={3}>
                    <InfoCard
                            icon={<AttachMoneyIcon/>}
                            title="السعر بعد الخصم"
                            value={`${formatPrice(offer.items[0].product.price -(offer.items[0].product.price * offer.discount/100))}`}
                            color="success"
                    />

                </Grid>}
                <Grid item xs={12} md={6} lg={3}>
                    <InfoCard
                        icon={<InventoryIcon />}
                        title="حجم الصندوق"
                        value={offer.package_volume}
                        color="warning"
                    />
                </Grid>
                {offer.type !== 'discount' &&<Grid item xs={12} md={6} lg={3}>
                    <InfoCard
                        icon={<InventoryIcon />}
                        title="عدد الوحدات لكل صندوق"
                        value={offer.units_per_package}
                        color="warning"
                    />
                </Grid>}
                <Grid item xs={12} md={6} lg={3}>
                    <InfoCard
                        icon={<EventIcon />}
                        title="الحالة"
                        value={offer.status === 1 ? 'نشط' : 'غير نشط'}
                        color={offer.status === 1 ? 'success' : 'error'}
                    />
                </Grid>
            </Grid>


            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={6}>
                    <InfoCard
                        icon={<EventIcon />}
                        title="تاريخ البداية"
                        value={formatDisplayDate(offer.start_date)}
                        color="info"
                    />
                </Grid>
                <Grid item xs={12} md={6}>
                    <InfoCard
                        icon={<EventIcon />}
                        title="تاريخ النهاية"
                        value={formatDisplayDate(offer.end_date)}
                        color="info"
                    />
                </Grid>
            </Grid>


            <Typography variant="h5" fontWeight="medium" sx={{ mb: 3 }}>
                المنتجات المضمنة
            </Typography>
            <Grid container spacing={3}>
                {offer.items.map((item) => {
                    console.log("offf", offer)
                    return <Grid item xs={12} sm={6} md={4} key={item.id} onClick={()=>handleProductClick(item)}>
                        <ProductItemCard item={item}/>
                    </Grid>
                })}
            </Grid>


            {showEditModal && (
                <ModalFormComponent
                    onClose={() => setShowEditModal(false)}
                    onSubmit={handleEditOffer}
                    title="تعديل العرض"
                    formConfig={editOfferFormConfig}
                    initialData={{
                        name: offer.name,
                        description: offer.description,
                        type: offer.type === 'discount' ? "0" : "1",
                        discount: offer.discount || '',
                        fixed_price: offer.fixed_price || '',
                        start_date: formatDateTime(offer.start_date, 'datetime-local'),
                        end_date: formatDateTime(offer.end_date, 'datetime-local'),
                        package_volume: Number(offer.package_volume),
                        units_per_package: Number(offer.units_per_package),
                        image: offer.image
                    }}
                />
            )}
        </Container>
    );
};

export default OfferDetailsPage;