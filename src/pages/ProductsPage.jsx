import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AddButton from "../components/Buttons/AddButton";
import ModalFormComponent from "../components/Model/ModalFormComponent";
import VariantFields from '../components/Model/VariantFields'
import './ProductsPage.css';
import {useAuth} from "../contexts/AuthContext";
import {useSnackbar} from "../hooks/useSnackbar";
import {addProduct, getProducts} from "../api/productService";
import {
  Box, CircularProgress,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel, Menu,
  MenuItem,
  Select,
  TextField,
  Typography
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Pagination from "../components/Pagination/PaginationComponent";
import {formatDateTime} from "../helpers/HelperFunctions";
import {LoadingComponent} from "../components/Loading/LoadingComponent";
import CustomCard from "../components/Card/CustomCard";
import ImageAvatar from "../components/ImageAvatar/ImageAvatar";
import ViewMoreButton from "../components/Buttons/ViewMoreButton";
import ReusableTable from "../components/Table/ReusableTable";
import StatusChip from "../components/Chip/StatusChip";
import {useCategory} from "../hooks/useCategory";

export default function ProductsPage() {
  const { categoryId } = useParams();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [productList, setProductList] = useState([]);
  const [totalTProducts, setTotalTProducts] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState('name');
  const [statusFilter, setStatusFilter] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const { token } = useAuth();
  const { showSnackbar } = useSnackbar();
  const {
    categories,
    totalCategories,
    loadingCategories,
    currentPageCategories,
    pageSizeCategories,
    handlePageChangeCategories ,
    fetchCategories
  } = useCategory()
  const navigate = useNavigate();
  const [hasVariants, setHasVariants] = useState(null);
  const [formData, setFormData] = useState({
    variants: [{ price: '', attributes: [] }]
  });


  useEffect(() => {
    fetchCategories();
    console.log("ccc" , categories , 'id' , categoryId)
  }, [token,currentPageCategories,pageSizeCategories]);

  const productColumns = [
    { field: 'image',
      headerName: 'الصورة',
      renderCell: (row) => {
        const productImage = row.image || 'No image';
        return (
            <ImageAvatar image={productImage}  name={row.name}/>
        )
      }
    },
    { field: 'name', headerName: 'الاسم' },
    { field: 'barcode', headerName: 'الباركود' },
    
    { field: 'status', headerName: 'الحالة' ,renderCell:(row)=>{
        return <StatusChip status={row.status} />
      } },
    {field: 'viewMore' , headerName: 'التفاصيل',
      renderCell: (row) => (
          <ViewMoreButton title={"التفاصيل"} row={row} handleFun={handleProductClick}/>
      )
    },
  ]

  const handleAddVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [
        ...prev.variants,
        { price: '', attributes: [], package_volume: '' }
      ]
    }));
  };

  const handleRemoveVariant = (index) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index)
    }));
  };

  const handleVariantChange = (index, field, value) => {
    setFormData(prev => {
      const newVariants = [...prev.variants];
      newVariants[index] = {
        ...newVariants[index],
        [field]: value
      };
      return {
        ...prev,
        variants: newVariants
      };
    });
  };

  useEffect(() => {
    setCurrentPage(1);
    setSearchQuery('');
    setStatusFilter(null);
    fetchProducts();
  }, [categoryId]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        size: pageSize,
        category_id:categoryId || null,
        [searchField]: searchQuery || undefined,
        status: statusFilter !== null ? statusFilter : undefined,
      };

      const response = await getProducts(token, params);
      setProductList(response.data.items);
      setTotalTProducts(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching products:', error);
      showSnackbar('خطأ في جلب المنتجات', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [currentPage, pageSize, searchQuery, searchField, statusFilter]);

  const handleSearch = async (e) => {
    if (e.key === 'Enter') {
      setCurrentPage(1);
      await fetchProducts();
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

  const handleProductClick = async (product) => {
    navigate(`${product.id}`);
  };

  const handleAddProduct = async (newProduct) => {
    setIsAddingProduct(true);
    try {
      const productData = {
        name: newProduct.name,
        barcode: newProduct.barcode,
        category_id: categoryId || newProduct.categoryId,
        description: newProduct.description,
        manufacturing_date: formatDateTime(newProduct.manufacturing_date),
        expiration_date: formatDateTime(newProduct.expiration_date),
        is_featured: newProduct.is_featured === "1" ? 1 : 0,
        has_variants: newProduct.has_variants === "1" ? 1 : 0,
        status: 1,
        ...(newProduct.has_variants === "0" ? {
          package_volume: Number(newProduct.package_volume),
          units_per_package: Number(newProduct.units_per_package),
          price: Number(newProduct.price)
        } : {})
      };
      const formDataObj = new FormData();

      
      Object.keys(productData).forEach(key => {
        formDataObj.append(key, productData[key]);
      });

      if (newProduct.has_variants === "1") {
        let variantIndex = 0;

        formData.variants.forEach((variant) => {
          const colorAttr = variant.attributes.find(attr =>
              attr.attribute === 'Color' || attr.name === 'Color'
          );
          const colorValues = colorAttr ?
              (Array.isArray(colorAttr.value) ? colorAttr.value : [colorAttr.value]) :
              [];

          const otherAttributes = variant.attributes.filter(attr =>
              attr.attribute !== 'Color' && attr.name !== 'Color'
          );

          if (colorValues.length > 0) {
            colorValues.forEach((colorValue) => {
     
              formDataObj.append(`variants[${variantIndex}][price]`, variant.price);
              formDataObj.append(`variants[${variantIndex}][package_volume]`, variant.package_volume);
              formDataObj.append(`variants[${variantIndex}][units_per_package]`, variant.units_per_package);

              
              otherAttributes.forEach((attr, attrIndex) => {
                formDataObj.append(`variants[${variantIndex}][attributes][${attrIndex}][attribute]`, attr.attribute);
                const values = Array.isArray(attr.value) ? attr.value : [attr.value];
                values.forEach((val, valIndex) => {
                  formDataObj.append(`variants[${variantIndex}][attributes][${attrIndex}][value][${valIndex}]`, val);
                });
              });

             
              const colorAttrIndex = otherAttributes.length;
              formDataObj.append(`variants[${variantIndex}][attributes][${colorAttrIndex}][attribute]`, 'Color');
              formDataObj.append(`variants[${variantIndex}][attributes][${colorAttrIndex}][value][0]`, colorValue);

              variantIndex++; 
            });
          } else {
          
            formDataObj.append(`variants[${variantIndex}][price]`, variant.price);
            formDataObj.append(`variants[${variantIndex}][package_volume]`, variant.package_volume);
            formDataObj.append(`variants[${variantIndex}][units_per_package]`, variant.units_per_package);

            variant.attributes.forEach((attr, attrIndex) => {
              formDataObj.append(`variants[${variantIndex}][attributes][${attrIndex}][attribute]`, attr.attribute);
              const values = Array.isArray(attr.value) ? attr.value : [attr.value];
              values.forEach((val, valIndex) => {
                formDataObj.append(`variants[${variantIndex}][attributes][${attrIndex}][value][${valIndex}]`, val);
              });
            });

            variantIndex++; 
          }
        });
      } else {
        formDataObj.append('price', newProduct.price);
      }

      if (newProduct.image) {
        formDataObj.append('image', newProduct.image);
      }

   
      for (let [key, value] of formDataObj.entries()) {
        console.log(key, value);
      }

      const response = await addProduct(token, formDataObj);

      if (response.status === 1) {
        showSnackbar('تمت إضافة المنتج بنجاح', 'success');
        await fetchProducts();
        setShowAddForm(false);
        setFormData({
          variants: [{ price: '', attributes: [] }]
        });
        setHasVariants(null);
      } else {
        showSnackbar(response.message || 'فشل في إضافة المنتج', 'error');
      }
    } catch (error) {
      console.error('Error adding product:', error);
      showSnackbar(error.response?.data?.message || 'خطأ في إضافة المنتج', 'error');
    } finally {
      setIsAddingProduct(false);
    }
  };


  const addProductFormConfig = {
    hasImage: true,
    fields: [
      {
        name: 'name',
        label: 'اسم المنتج',
        type: 'text',
        required: true,
        errorMessage: "اسم المنتج مطلوب"
      },
      {
        name: 'description',
        label: 'الوصف',
        type: 'textarea',
        required: true,
        errorMessage: "الوصف مطلوب"
      },
      {
        name: 'barcode',
        label: 'الباركود',
        type: 'text',
        required: true,
        errorMessage: "الباركود مطلوب",
      },
      {
        name: 'manufacturing_date',
        label: 'تاريخ التصنيع',
        type: 'datetime-local',
        // required: true,
        errorMessage: "تاريخ التصنيع مطلوب"
      },
      {
        name: 'expiration_date',
        label: 'تاريخ الانتهاء',
        type: 'datetime-local',
        // required: true,
        errorMessage: "تاريخ الانتهاء مطلوب"
      },
      {
        name: 'is_featured',
        label: 'مميز',
        type: 'checkbox-group',
        required: true,
        errorMessage: "يرجى اختيار خيار",
        multiple: false,
        options: [
          { value: 1, label: "مميز" },
          { value: 0, label: "غير مميز" }
        ]
      },
      !categoryId && {
        name: 'categoryId',
        label: 'الفئة',
        type: 'checkbox-group',
        required: true,
        errorMessage: "يرجى اختيار فئة",
        multiple: false,
        isLoadingGroup: loadingCategories,
        options: categories.map(category => ({
          value: category.id,
          label: category.name
        })),
        pagination: {
          page: currentPageCategories,
          totalPages: totalCategories,
          pageSize: pageSizeCategories,
          onChange: (e, page) => handlePageChangeCategories(page)
        }
      },
      {
        name: 'has_variants',
        label: 'هل يحتوي على متغيرات',
        type: 'checkbox-group',
        required: true,
        errorMessage: "يرجى اختيار خيار",
        multiple: false,
        options: [
          { value: 1, label: "نعم" },
          { value: 0, label: "لا" }
        ],
        onChange: (value) => {
          setHasVariants(value === "1");

          setFormData(prev => ({
            ...prev,
            variants: value === "1" ? [{ price: '', attributes: [] }] : []
          }));
        }
      },
      ...(hasVariants !== null && !hasVariants ? [
        {
          name: 'price',
          label: 'السعر',
          type: 'number',
          inputMode: 'decimal',
          required: true,
          errorMessage: "السعر مطلوب",
          validation: (value) => value > 0,
          validationMessage: "يجب أن يكون السعر أكبر من 0"
        },
        {
          name: 'package_volume',
          label: 'حجم العبوة',
          type: 'text',
          required: true,
          errorMessage: "حجم العبوة مطلوب",
        },
        {
          name: 'units_per_package',
          label: 'الوحدات لكل عبوة',
          type: 'number',
          required: true,
          errorMessage: "الوحدات لكل عبوة مطلوبة",
          validation: (value) => value > 0,
          validationMessage: "يجب أن تكون أكبر من 0"
        }
      ] : []),

      ...(hasVariants !== null && hasVariants ? [{
        name: 'variants',
        label: 'المتغيرات',
        type: 'custom',
        render: (
            <VariantFields
                variants={formData.variants}
                onAddVariant={() => handleAddVariant()}
                onRemoveVariant={(index) => handleRemoveVariant(index)}
                onChangeVariant={(index, field, value) => handleVariantChange(index, field, value)}
            />
        )
      }] : [])
    ].filter(Boolean),
    submitText: 'إضافة المنتج',
    isLoading: isAddingProduct
  };

  return (
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" gutterBottom>
            إدارة المنتجات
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
                  
                </Select>
              </FormControl>
              <TextField
                  variant="outlined"
                  size="small"
                  placeholder={`البحث حسب ${searchField}...`}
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

        {loading ?(
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
        ) : (
            <>
                {productList.length > 0 ? (
                    <ReusableTable
                        title={'المنتجات'}
                        data={productList}
                        columns={productColumns}
                    />

                ) : (
                    <Box sx={{
                      gridColumn: '1 / -1',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 5,
                      bgcolor: 'background.paper',
                      borderRadius: 2,
                      boxShadow: 1,
                      textAlign: 'center'
                    }}>
                      <Box
                          component="svg"
                          sx={{
                            width: 64,
                            height: 64,
                            color: 'text.disabled',
                            mb: 2
                          }}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </Box>
                      <Typography variant="body1" color="text.secondary">
                        لم يتم العثور على منتجات .
                      </Typography>
                    </Box>
                )}

              <Pagination
                  count={totalTProducts}
                  page={currentPage}
                  onPageChange={handlePageChange}
                  pageSize={pageSize}
                  onPageSizeChange={handlePageSizeChange}
                  pageSizeOptions={[5, 10, 20,50 ,100]}
                  sx={{ mt: 3 }}
              />
            </>
        )}

        {showAddForm && (
            <ModalFormComponent
                onClose={() => setShowAddForm(false)}
                onSubmit={handleAddProduct}
                title="إضافة منتج جديد"
                formConfig={addProductFormConfig}
            />
        )}

        {(isAddingProduct ) && (
            <LoadingComponent />
        )}
      </Box>
  );
}