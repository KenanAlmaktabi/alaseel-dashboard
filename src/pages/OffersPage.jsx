import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem, TextField, InputAdornment, IconButton, Menu, CircularProgress
} from '@mui/material';
import {motion}  from "framer-motion";
import OfferCard from '../components/Card/OfferCard';
import Pagination from '../components/Pagination/PaginationComponent';
import SearchIcon from "@mui/icons-material/Search";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AddButton from "../components/Buttons/AddButton";
import {useAuth} from "../contexts/AuthContext";
import {useSnackbar} from "../hooks/useSnackbar";
import { useNavigate } from 'react-router-dom';
import {addOffer, getOffers, updateOffer} from "../api/offerService";
import ModalFormComponent from "../components/Model/ModalFormComponent";
import { formatDateTime, getImageFileFromUrl} from "../helpers/HelperFunctions";
import { getProductById, getProducts} from "../api/productService";
import ProductFields from '../components/Model/ProductFields'
import {getCategories} from "../api/categoryApi";
import {LoadingComponent} from "../components/Loading/LoadingComponent";
import {TapeBanner} from "../components/Card/Tape/TapeBanner";


const OffersPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [showAddForm, setShowAddForm] = useState(false);
  const [offers, setOffers] = useState([]);
  const [totalOffers, setTotalOffers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState('name');
  const [statusFilter, setStatusFilter] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [productList, setProductList] = useState([]);
  const [totalProducts, setTotalTProducts] = useState(0);
  const [productPage, setProductPage] = useState(1);
  const [productPageSize, setProductPageSize] = useState(6);
  const [productLoading, setProductLoading] = useState(false);
  const [categoryList, setCategoryList] = useState([]);
  const [totalCategories, setTotalTCategories] = useState(0);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [variants,setVariants] = useState([]);
  const [isAddingOffer, setIsAddingOffer] = useState(false);
  const [isUpdatingOffer, setIsUpdatingOffer] = useState(false);
  const [offerType , setOfferType] = useState(null)
  const [categoryId , setCategoryId] =useState(0)
  const [offerItems, setOfferItems] = useState([]);
  const navigate = useNavigate();
  const { token } = useAuth();
  const { showSnackbar } = useSnackbar();


  const fetchOffers = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        size: pageSize,
        [searchField]: searchQuery || undefined,
        status: statusFilter !== null ? statusFilter : undefined,
      };

      const response = await getOffers(token, params);
   
      setOffers(response.data.items);
      setTotalOffers(response.data.pagination.total);


     
    } catch (error) {
      console.error('Error fetching offers:', error);
      showSnackbar('حدث خطأ في جلب العروض', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, [currentPage, pageSize, searchQuery, searchField, statusFilter]);

  

  const fetchCategories = async () => {
    if (!token) return;

    setCategoryLoading(true);
    try {

      const response = await getCategories(token);
      setCategoryList(response.data.items);
      setTotalTCategories(response.data.pagination.total);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      showSnackbar('حدث خطأ في جلب الفئات', 'error');
    } finally {
      setCategoryLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchProducts = async (categoryId, index) => {
    setProductLoading(true);
    try {
      const params = {
        page: productPage,
        size: productPageSize,
        status: 1,
        category_id: categoryId > 0 ? categoryId : undefined
      };

      const response = await getProducts(token, params);

      const variantsData = await Promise.all(
          response.data.items.map(async (p) => {
            const { data } = await getProductById(token, p.id);
            if (data.has_variants) {
              return data.variants.map(v => ({
                pId: data.id,
                pName: data.name,
                size: v.attributes.Size?.[0],
                color: Array.isArray(v.attributes.Color)
                    ? v.attributes.Color.join(', ')
                    : v.attributes.Color,
                variantId: v.id,
                categoryId: Number(categoryId)
              }));
            } else {
              return [{
                pId: data.id,
                pName: data.name,
                size: null,
                color: null,
                variantId: null,
                categoryId: Number(categoryId)
              }];
            }
          })
      );

      const flattenedVariants = variantsData.flat();
      setVariants(prev => [
        ...prev.filter(v => v.categoryId !== Number(categoryId)),
        ...flattenedVariants
      ]);

      setTotalTProducts(flattenedVariants.length);
    } catch (error) {
      console.error('Error fetching products:', error);
      showSnackbar('حدث خطأ في جلب المنتجات', 'error');
    } finally {
      setProductLoading(false);
    }
  };

  useEffect(() => {
    if (categoryId > 0) {
      fetchProducts(categoryId);
    } else {
      setProductList([]);
      setVariants([]);
      setTotalTProducts(0);
    }
  }, [categoryId, productPage, productPageSize]);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      setCurrentPage(1);
      fetchOffers();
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

  const handleCategoryChange = (value, index = 0) => {
    const numValue = Number(value);

    const newItems = [...offerItems];
    newItems[index] = {
      ...newItems[index],
      categoryId: numValue,
      product: null,
      quantity: 1,
      productName: ''
    };
    setOfferItems(newItems);

    if (numValue > 0) {
      fetchProducts(numValue, index);
    }
  };

  const handleAddOffer = async (newOffer) => {
    console.log('handleAddOffer called with:', newOffer);
    setIsAddingOffer(true);
    try {
      const offerData = {
        name: newOffer.name,
        description: newOffer.description,
        type: newOffer.type === "0" ? 1 : 2,
        discount: newOffer.type === "0" ? Number(newOffer.discount) : null,
        fixed_price: newOffer.type === "1" ? Number(newOffer.fixed_price) : null,
        start_date: formatDateTime(newOffer.start_date),
        end_date: formatDateTime(newOffer.end_date),
            package_volume: Number(newOffer.package_volume),
            units_per_package: Number(newOffer.units_per_package),
        status: 1
      };

      const formDataObj = new FormData();
      Object.keys(offerData).forEach(key => {
        if (offerData[key] !== null && offerData[key] !== undefined) {
          formDataObj.append(key, offerData[key]);
        }
      });

     
      if (offerItems && offerItems.length > 0) {
        offerItems.forEach((item, index) => {
          const variant = variants.find(v => (v.variantId || v.pId) === item.product);
          if (variant) {
            if (variant.variantId) {
              formDataObj.append(`items[${index}][product_variant_id]`, variant.variantId);
            } else {
              formDataObj.append(`items[${index}][product_id]`, variant.pId);
            }
            formDataObj.append(`items[${index}][quantity_required]`, item.quantity || 1);
          }
        });
      }

      
      if (newOffer.image) {
        formDataObj.append('image', newOffer.image);
      }

      for (let [key, value] of formDataObj.entries()) {
        console.log(key, value);
      }

      const response = await addOffer(token, formDataObj);

      if (response.status === 1) {
        showSnackbar('تمت إضافة العرض بنجاح', 'success');
        await fetchOffers();
        setShowAddForm(false);
        setOfferItems([]);
      } else {
        showSnackbar(response.message || 'فشل في إضافة العرض', 'error');
      }
    } catch (error) {
      console.error('Error adding offer:', error);
      const errorMessage = error.response?.data?.message ||
          (Array.isArray(error.response?.data?.Messages) ?
              error.response?.data?.Messages.join(', ') :
              'حدث خطأ في إضافة العرض');
      showSnackbar(errorMessage, 'error');
    } finally {
      setIsAddingOffer(false);
    }
  };

  const handleStatusToggle = async (offer) => {
    setIsUpdatingOffer(true);
    console.log("offer" , offer)
    try {
      const newStatus = offer.status ? 0 : 1;
      console.log("old",offer.status,"sss",newStatus)
      const offerData = {
        name: offer.name,
        description: offer.description,
        package_volume: offer.package_volume,
        units_per_package: offer.units_per_package,
        start_date: formatDateTime(offer.start_date),
        end_date: formatDateTime(offer.end_date),
       
        status: newStatus
      };

      const response = await updateOffer(token, offer.id, offerData);

      if (response.status === 1) {
        showSnackbar(response.message, 'success');
        await fetchOffers();
      } else {
        showSnackbar(response.message || 'فشل في تحديث حالة العرض', 'error');
      }
    } catch (error) {
      console.error('Error toggling offer status:', error);
      showSnackbar(error.response?.data?.message || 'حدث خطأ في تغيير حالة العرض', 'error');
    } finally {
      setIsUpdatingOffer(false);
    }
  };

  const openAddForm = () => {
    console.log('Opening add form');
    setOfferItems([{ categoryId: null, product: null, quantity: 1, productName: '' }]);
    setShowAddForm(true);
    setCategoryId(0); 
    setVariants([]); 
  };

  const handleItemProductChange = (index, productId) => {
    const newItems = [...offerItems];
    const variant = variants.find(v => (v.variantId || v.pId) === productId);
    newItems[index] = {
      ...newItems[index],
      product: productId,
      productName: variant ? `${variant.pName}${variant.size ? ` (الحجم: ${variant.size})` : ''}${variant.color ? ` (اللون: ${variant.color})` : ''}` : '',
    };
    setOfferItems(newItems);
  };

  const handleItemQuantityChange = (index, quantity) => {
    const newItems = [...offerItems];
    newItems[index] = { ...newItems[index], quantity: parseInt(quantity) || 1 };
    setOfferItems(newItems);
  };

  const handleRemoveItem = (index) => {
    const newItems = [...offerItems];
    newItems.splice(index, 1);
    setOfferItems(newItems);
  };

  const handleAddItem = () => {
    const newItems = [...offerItems, {
      categoryId: null,
      product: null,
      quantity: 1,
      productName: ''
    }];
    setOfferItems(newItems);
  };

  const addOfferFormConfig = {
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
        name: 'type',
        label: 'نوع العرض',
        type: 'checkbox-group',
        required: true,
        errorMessage: "يرجى اختيار خيار واحد",
        multiple: false,
        options: [
          { value: "0", label: "خصم" },
          { value: "1", label: "باقة" }
        ],
        onChange: (value) => {
          console.log('type' , offerType)
          setOfferType(value);
        }
      },
      {
        name: 'discount',
        label: 'نسبة الخصم (%)',
        type: 'number',
        required: offerType === 1,
        errorMessage: "الخصم مطلوب للعروض التخفيضية",
        hidden: offerType !== 1
      },
      {
        name: 'fixed_price',
        label: 'سعر ثابت',
        type: 'number',
        required: offerType === 0,
        errorMessage: "السعر الثابت مطلوب للعروض الباقة",
        hidden: offerType !== 0
      },
      {
        name: 'package_volume',
        label: 'حجم الباقة',
        type: 'text',
        required: true,
        errorMessage: "حجم الباقة مطلوب",
      },
      {
        name: 'units_per_package',
        label: 'الوحدات لكل باقة',
        type: 'text',
        required: true,
        errorMessage: "الوحدات لكل باقة مطلوبة",
      },
      {
        name: 'start_date',
        label: 'تاريخ البداية',
        type: 'datetime-local',
        required: true,
        errorMessage: "تاريخ البداية مطلوب",
        validate: (value, formData) => {
          const error = validateDates(value, formData.end_date);
          return error ? error : null;
        }
      },
      {
        name: 'end_date',
        label: 'تاريخ النهاية',
        type: 'datetime-local',
        required: true,
        errorMessage: "تاريخ النهاية مطلوب",
        validate: (value, formData) => {
          const error = validateDates(formData.start_date, value);
          return error ? error : null;
        }
      },
      {
        name: 'items',
        label: 'المنتجات في العرض',
        type: 'custom',
        required: true,
        isLoadingGroup: productLoading,
        errorMessage: "يرجى اختيار منتج واحد على الأقل",
        render: (
            <Box>
              {offerItems.map((item, index) => (
                  <ProductFields
                      index={index}
                      items={[item]} 
                      variants={variants.filter(v => v.categoryId === Number(item.categoryId))}
                      onItemChange={(_, productId) => handleItemProductChange(index, productId)}
                      onQuantityChange={(_, quantity) => handleItemQuantityChange(index, quantity)}
                      onRemoveItem={() => handleRemoveItem(index)}
                      onAddItem={handleAddItem}
                      disabled={!item.categoryId}
                      isDiscountOffer={offerType === 0}
                      isLoadingGroup={productLoading}
                      categoryList={categoryList}
                      categoryLoading={categoryLoading}
                      onChangeCategory={(e) => handleCategoryChange(e.target.value, index)}
                  />

              ))}
            </Box>
        )
      }
    ],
    submitText: 'إضافة عرض',
    isLoading: isAddingOffer,
  };

  const validateDates = (startDate, endDate) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start < now) {
      return 'تاريخ البداية لا يمكن أن يكون في الماضي';
    }

    if (end <= start) {
      return 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية';
    }

    return null;
  };

  return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" gutterBottom>
            إدارة العروض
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
                  <MenuItem value="type">نوع العرض</MenuItem>
                </Select>
              </FormControl>
              {searchField === 'type' && (
                  <FormControl sx={{ minWidth: 120, mr: 1 }} size="small">
                    <InputLabel>تصفية النوع</InputLabel>
                    <Select
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    label="البحث حسب"
                    >
                      <MenuItem value="discount">خصم</MenuItem>
                      <MenuItem value="package">باقة</MenuItem>
                    </Select>
                  </FormControl>
              )}
              {searchField === 'name' && (<TextField
                  variant="outlined"
                  size="small"
                  placeholder={`ابحث حسب ${searchField}...`}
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
              />)}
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
            <AddButton onAdd={openAddForm} />
          </Box>
        </Box>

      
        {loading ?  (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
        ) : (
            offers.length === 0 ? (
                <Box sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: '200px',
                  border: '1px dashed #ccc',
                  borderRadius: '4px'
                }}>
                  <Typography variant="h6" color="textSecondary">
                    لم يتم العثور على عروض!
                  </Typography>
                </Box>
            ) :  (
            <>
              <Grid container spacing={3} sx={{ mb: 3 }}>
                {offers.map((offer) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => navigate(`${offer.id}`)}
                        style={{ cursor: 'pointer' }}
                    >
                      <TapeBanner offer={offer} isVisible={true} />
                        <Grid item xs={12} sm={6} md={4} lg={3} key={offer.id}>
                          <OfferCard
                              offer={offer}
                              onStatusChange={handleStatusToggle}
                         
                          />
                        </Grid>
                    </motion.div>
                    ))}
              </Grid>

              <Pagination
                  count={totalOffers}
                  page={currentPage}
                  onPageChange={handlePageChange}
                  pageSize={pageSize}
                  onPageSizeChange={handlePageSizeChange}
                  // pageSizeOptions={[5,10,50,80,100]}
                  sx={{ mt: 4, justifyContent: 'center' }}
              />
            </>)
        )}
        {showAddForm && <ModalFormComponent
            onClose={() => {
              setShowAddForm(false);
              setOfferItems([]);
            }}
            onSubmit={(data) => {
              handleAddOffer({
                ...data,
                items: offerItems
              }).catch(console.error);
            }}
            title="إضافة عرض جديد"
            formConfig={addOfferFormConfig}
            initialData={{
              ...addOfferFormConfig.fields.reduce((acc, field) => {
                acc[field.name] = '';
                return acc;
              }, {}),
              items: offerItems
            }}
            offerItems={offerItems}
        />}

        {(isAddingOffer || isUpdatingOffer) && (
            <LoadingComponent />
        )}
      </Container>
  );
};

export default OffersPage;