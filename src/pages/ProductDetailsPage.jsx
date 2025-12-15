// import React, { useState, useEffect } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { useAuth } from "../contexts/AuthContext";
// import { useSnackbar } from "../hooks/useSnackbar";
// import {getProductById, updateProduct} from "../api/productService";
// import { Box, CircularProgress, Button } from '@mui/material';
// import ProductDetailsLayout from '../components/Layout/ProductDetailsLayout';
// import ModalFormComponent from "../components/Model/ModalFormComponent";
// import VariantFields from "../components/Model/VariantFields";
// import {formatDateTime, getImageFileFromUrl} from "../helpers/HelperFunctions";
// import {getCategories} from "../api/categoryApi";
// import {LoadingComponent} from "../components/Loading/LoadingComponent";
// import {IMAGE_URL} from "../config/server_config";
//
// const ProductDetailsPage = () => {
//     const { productId } = useParams();
//     const navigate = useNavigate();
//     const [product, setProduct] = useState(null);
//     const [loading, setLoading] = useState(true);
//     const [showEditModal, setShowEditModal] = useState(false);
//     const [isUpdatingProduct, setIsUpdatingProduct] = useState(false);
//     const [categories, setCategories] = useState([]);
//     const [allCategories, setAllCategories] = useState([]);
//     const [currentPage, setCurrentPage] = useState(1);
//     const [pageSize] = useState(6);
//     const [totalCategories, setTotalCategories] = useState(0);
//     const [loadingCategories, setLoadingCategories] = useState(true);
//     const [hasVariants, setHasVariants] = useState(null);
//     const [formData, setFormData] = useState(null);
//     const { token } = useAuth();
//     const { showSnackbar } = useSnackbar();
//
//     const fetchProduct = async () => {
//         try {
//             setLoading(true);
//             const response = await getProductById(token, productId);
//             setProduct(response.data);
//             setHasVariants(response.data.has_variants === "1");
//         } catch (error) {
//             console.error('Error fetching product:', error);
//             showSnackbar('Error fetching product details', 'error');
//             navigate('/products');
//         } finally {
//             setLoading(false);
//         }
//     };
//
//     useEffect(() => {
//         fetchProduct();
//     }, [productId, token]);
//
//     const fetchCategories = async () => {
//         if (!token) return;
//
//         setLoadingCategories(true);
//         try {
//             const params = {
//                 page: currentPage,
//                 size: pageSize,
//             };
//
//             const response = await getCategories(token, params);
//             const res = await  getCategories(token)
//             setAllCategories(res.data.items);
//             setCategories(response.data.items);
//             setTotalCategories(response.data.pagination.total);
//         } catch (error) {
//             console.error('Failed to fetch categories:', error);
//             showSnackbar('Error fetching categories', 'error');
//         } finally {
//             setLoadingCategories(false);
//         }
//     };
//
//     useEffect(() => {
//         fetchCategories();
//     }, [currentPage]);
//
//     const handleAddVariant = () => {
//         setFormData(prev => ({
//             ...prev,
//             variants: [...prev.variants, { price: '', attributes: [] }]
//         }));
//     };
//
//     const handleRemoveVariant = (index) => {
//         setFormData(prev => ({
//             ...prev,
//             variants: prev.variants.filter((_, i) => i !== index)
//         }));
//     };
//
//     const handleVariantChange = (index, field, value) => {
//         setFormData(prev => {
//             const updatedVariants = [...prev.variants];
//             updatedVariants[index] = {
//                 ...updatedVariants[index],
//                 [field]: value
//             };
//             return {
//                 ...prev,
//                 variants: updatedVariants
//             };
//         });
//     };
//
//     const handleStatusToggle = async (formDataObj) => {
//         setIsUpdatingProduct(true);
//         const newStatus = formDataObj.status ? 0 : 1;
//
//         try {
//             const categoryObj = categories.find(category =>
//                 category.name === formDataObj.category
//             );
//
//             const productData = {
//                 name: formDataObj.name,
//                 barcode: formDataObj.barcode,
//                 category_id: categoryObj.id,
//                 description: formDataObj.description,
//                 is_featured: formDataObj.is_featured,
//                 has_variants: formDataObj.has_variants,
//                 status: newStatus,
//                 ...(formDataObj.has_variants === 0 ? {
//                     price: Number(formDataObj.price),
//                     package_volume: Number(formDataObj.package_volume),
//                     units_per_package: Number(formDataObj.units_per_package)
//                 } : {}),
//                 ...(formDataObj.has_variants === 1 ? {
//                     variants: product.variants.map(variant => ({
//                         id: variant.id,
//                         price: Number(variant.price),
//                         package_volume: Number(variant.package_volume),
//                         units_per_package: Number(variant.units_per_package),
//                         active: variant.active,
//                         attributes: Object.entries(variant.attributes || {}).map(([attribute, value]) => ({
//                             attribute,
//                             value: Array.isArray(value) ? value : [value]
//                         }))
//                     }))
//                 } : {})
//             };
//
//             const formDataObj2 = new FormData();
//
//             Object.keys(productData).forEach(key => {
//                 if (!(key === 'price' && formDataObj.has_variants === "1")) {
//                     formDataObj2.append(key, productData[key]);
//                 }
//             });
//
//             if (formDataObj.has_variants === 1 && productData.variants) {
//                 productData.variants.forEach((variant, index) => {
//                     formDataObj2.append(`variants[${index}][id]`, variant.id);
//                     formDataObj2.append(`variants[${index}][price]`, variant.price);
//                     formDataObj2.append(`variants[${index}][package_volume]`, variant.package_volume);
//                     formDataObj2.append(`variants[${index}][units_per_package]`, variant.units_per_package);
//                     formDataObj2.append(`variants[${index}][active]`, variant.active);
//
//                     variant.attributes.forEach((attr, attrIndex) => {
//                         formDataObj2.append(`variants[${index}][attributes][${attrIndex}][attribute]`, attr.attribute);
//                         attr.value.forEach((val, valIndex) => {
//                             formDataObj2.append(`variants[${index}][attributes][${attrIndex}][value][${valIndex}]`, val);
//                         });
//                     });
//                 });
//             }
//
//             if (formDataObj.image && formDataObj.image instanceof File) {
//                 formDataObj2.append('image', formDataObj.image);
//             }
//
//             const response = await updateProduct(token, product.id, formDataObj2);
//
//             if (response.status === 1) {
//                 showSnackbar(`Product status updated to ${newStatus ? 'Active' : 'Inactive'}`, 'success');
//                 await fetchProduct();
//             } else {
//                 showSnackbar(response.message || 'Failed to update product', 'error');
//             }
//         } catch (error) {
//             console.error('Error updating product:', error);
//             showSnackbar(error.message || 'Error updating product', 'error');
//         } finally {
//             setIsUpdatingProduct(false);
//         }
//     };
//
//     const handleEditProduct = async (formDataObj) => {
//         setIsUpdatingProduct(true);
//
//         try {
//             const productData = {
//                 name: formDataObj.name,
//                 barcode: formDataObj.barcode,
//                 category_id: formDataObj.category_id,
//                 description: formDataObj.description,
//                 is_featured: formDataObj.is_featured,
//                 has_variants: formDataObj.has_variants,
//                 status: product.status,
//                 ...(formDataObj.has_variants === "0" ? {
//                     price: Number(formDataObj.price),
//                     package_volume: Number(formDataObj.package_volume),
//                     units_per_package: parseInt(formDataObj.units_per_package, )
//                 } : {})
//             };
//
//             const formDataObj2 = new FormData();
//
//             Object.keys(productData).forEach(key => {
//                 if (!(key === 'price' && formDataObj.has_variants === "1")) {
//                     formDataObj2.append(key, productData[key]);
//                 }
//             });
//
//             if (formDataObj.has_variants === "1") {
//                 if (!formData.variants || formData.variants.length === 0) {
//                     throw new Error("At least one variant is required when has_variants is true");
//                 }
//
//                 formData.variants.forEach((variant, index) => {
//                     const variantPrice = Number(variant.price) || 0;
//                     const variantPackageVolume = Number(variant.package_volume) || 0;
//                     const variantUnitsPerPackage = parseInt(variant.units_per_package, ) || 0;
//
//                     const colorAttr = variant.attributes.find(attr =>
//                         attr.attribute === 'Color' || attr.name === 'Color'
//                     );
//                     const colorValues = colorAttr ?
//                         (Array.isArray(colorAttr.value) ? colorAttr.value : [colorAttr.value]) :
//                         [];
//                     const otherAttributes = variant.attributes.filter(attr =>
//                         attr.attribute !== 'Color' && attr.name !== 'Color'
//                     );
//
//                     if (colorValues.length > 0) {
//                         colorValues.forEach((colorValue, colorIndex) => {
//                             const variantIndex = index * colorValues.length + colorIndex;
//                             formDataObj2.append(`variants[${variantIndex}][price]`, variantPrice);
//                             formDataObj2.append(`variants[${variantIndex}][package_volume]`, variantPackageVolume);
//                             formDataObj2.append(`variants[${variantIndex}][units_per_package]`, variantUnitsPerPackage);
//
//                             otherAttributes.forEach((attr, attrIndex) => {
//                                 formDataObj2.append(`variants[${variantIndex}][attributes][${attrIndex}][attribute]`, attr.attribute);
//                                 const values = Array.isArray(attr.value) ? attr.value : [attr.value];
//                                 values.forEach((val, valIndex) => {
//                                     formDataObj2.append(`variants[${variantIndex}][attributes][${attrIndex}][value][${valIndex}]`, val);
//                                 });
//                             });
//
//                             const colorAttrIndex = otherAttributes.length;
//                             formDataObj2.append(`variants[${variantIndex}][attributes][${colorAttrIndex}][attribute]`, 'Color');
//                             formDataObj2.append(`variants[${variantIndex}][attributes][${colorAttrIndex}][value][0]`, colorValue);
//                         });
//                     } else {
//                         formDataObj2.append(`variants[${index}][price]`, variantPrice);
//                         formDataObj2.append(`variants[${index}][package_volume]`, variantPackageVolume);
//                         formDataObj2.append(`variants[${index}][units_per_package]`, variantUnitsPerPackage);
//
//                         variant.attributes.forEach((attr, attrIndex) => {
//                             formDataObj2.append(`variants[${index}][attributes][${attrIndex}][attribute]`, attr.attribute);
//                             const values = Array.isArray(attr.value) ? attr.value : [attr.value];
//                             values.forEach((val, valIndex) => {
//                                 formDataObj2.append(`variants[${index}][attributes][${attrIndex}][value][${valIndex}]`, val);
//                             });
//                         });
//                     }
//                 });
//             }
//
//             if (formDataObj.image && formDataObj.image instanceof File) {
//                 formDataObj2.append('image', formDataObj.image);
//             }
//
//             const response = await updateProduct(token, productId, formDataObj2);
//
//             if (response.status === 1) {
//                 showSnackbar(response.message, 'success');
//                 await fetchProduct();
//                 setShowEditModal(false);
//             } else {
//                 showSnackbar(response.message || 'Failed to update product', 'error');
//             }
//         } catch (error) {
//             console.error('Error updating product:', error);
//             showSnackbar(error.message || 'Error updating product', 'error');
//         } finally {
//             setIsUpdatingProduct(false);
//         }
//     };
//
//     const editProductFormConfig = React.useMemo(() => ({
//         hasImage: true,
//         fields: [
//             {
//                 name: 'name',
//                 label: 'Product Name',
//                 type: 'text',
//                 required: true,
//                 errorMessage: "Product name is required"
//             },
//             {
//                 name: 'description',
//                 label: 'Description',
//                 type: 'textarea',
//                 required: true,
//                 errorMessage: "Description is required"
//             },
//             {
//                 name: 'barcode',
//                 label: 'Barcode',
//                 type: 'text',
//                 required: true,
//                 errorMessage: "Barcode is required",
//             },
//             {
//                 name: 'category_id',
//                 label: 'Category',
//                 type: 'checkbox-group',
//                 required: true,
//                 errorMessage: "Please select a category",
//                 multiple: false,
//                 isLoadingGroup: loadingCategories,
//                 options: categories.map(category => ({
//                     value: category.id,
//                     label: category.name
//                 })),
//                 pagination: {
//                     page: currentPage,
//                     totalPages: totalCategories,
//                     pageSize: pageSize,
//                     onChange: (e, page) => setCurrentPage(page)
//                 }
//             },
//             {
//                 name: 'is_featured',
//                 label: 'Is Featured',
//                 type: 'checkbox-group',
//                 required: true,
//                 errorMessage: "Please select one option",
//                 multiple: false,
//                 options: [
//                     { value: 1, label: "Featured" },
//                     { value: 0, label: "Not Featured" }
//                 ]
//             },
//             {
//                 name: 'has_variants',
//                 label: 'Has Variants',
//                 type: 'checkbox-group',
//                 required: true,
//                 errorMessage: "Please select one option",
//                 multiple: false,
//                 options: [
//                     { value: 1, label: "Yes" },
//                     { value: 0, label: "No" }
//                 ],
//                 onChange: (value) => {
//                     const hasVars = value === "1";
//                     setHasVariants(hasVars);
//                     setFormData(prev => ({
//                         ...prev,
//                         has_variants: hasVars ? "1" : "0",
//                         variants: hasVars
//                             ? (prev?.variants?.length ? prev.variants : [{ price: '', attributes: [] }])
//                             : []
//                     }));
//                 }
//
//             },
//             ...(hasVariants !== null && !hasVariants ? [
//                 {
//                     name: 'price',
//                     label: 'Price',
//                     type: 'number',
//                     inputMode: 'decimal',
//                     required: true,
//                     errorMessage: "Price is required",
//                     validation: (value) => value > 0,
//                     validationMessage: "Price must be greater than 0"
//                 },
//                 {
//                     name: 'package_volume',
//                     label: 'Package Volume',
//                     type: 'text',
//                     required: true,
//                     errorMessage: "Package volume is required",
//                 },
//                 {
//                     name: 'units_per_package',
//                     label: 'Units Per Package',
//                     type: 'number',
//                     required: true,
//                     errorMessage: "Units per package is required",
//                     validation: (value) => value > 0,
//                     validationMessage: "Must be greater than 0"
//                 }
//             ] : []),
//             ...(hasVariants !== null && hasVariants === true ? [{
//                 name: 'variants',
//                 label: 'Variants',
//                 type: 'custom',
//                 render: (
//                     <VariantFields
//                         variants={formData?.variants || []}
//                         onAddVariant={handleAddVariant}
//                         onRemoveVariant={handleRemoveVariant}
//                         onChangeVariant={handleVariantChange}
//                     />
//                 )
//             }] : [])
//         ],
//         submitText: 'Edit Product',
//         isLoading: isUpdatingProduct
//     }), [hasVariants, formData, loadingCategories, categories, currentPage,
//         pageSize, totalCategories, isUpdatingProduct]);
//
//     const handleOpenEditModal = () => {
//         if (!product) return;
//
//         const category = allCategories.find(cat => cat.name === product.category);
//
//
//         let initialVariants = [];
//         console.log('pp',product.has_variants , 'vv',product.variants)
//         if (product.has_variants == 1) {
//             console.log('pp',product.has_variants , 'vv',product.variants)
//             initialVariants = product.variants?.length > 0
//                 ? product.variants.map(variant => ({
//                     price: variant.price || '',
//                     package_volume: variant.package_volume || '',
//                     units_per_package : variant.units_per_package || '',
//                     attributes: variant.attributes
//                         ? Object.entries(variant.attributes).map(([key, val]) => ({
//                             attribute: key,
//                             value: Array.isArray(val) ? val : [val]
//                         }))
//                         : []
//                 }))
//                 : [{ price: '', package_volume: '', attributes: [] ,units_per_package: ''}];
//         }
//
//         const initialFormData = {
//             ...product,
//             is_featured: String(product.is_featured),
//             has_variants: String(product.has_variants),
//             status:product.status,
//             category_id: category?.id || '',
//             variants: initialVariants,
//             price: product.has_variants === "1" ? '' : Number(product.price) || '',
//             package_volume: product.has_variants === "1" ? '' : product.package_volume || '',
//             units_per_package: product.has_variants === "1" ? '' : product.units_per_package || ''
//         };
//
//         console.log("Initial form data:", initialFormData);
//
//         setFormData(initialFormData);
//         setHasVariants(product.has_variants === 1);
//         setShowEditModal(true);
//     };
//
//     if (loading) {
//         return (
//             <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
//                 <CircularProgress />
//             </Box>
//         );
//     }
//
//     return (
//         <Box sx={{ bgcolor: '#fafafa', height: "100%" }}>
//             <Box sx={{ display: "flex", justifyContent: "space-between", pt: 2 , position: 'relative',
//                 zIndex: 1 }}>
//                 <Button
//                     variant="contained"
//                     onClick={()=> {
//                         console.log("Back button clicked");
//                         navigate(-1)}}
//                     sx={{
//                         ml: { xs: 0, md: 4 },
//                         px: 3,
//                         py: 1.5,
//                         fontWeight: '400',
//                         borderRadius: 2,
//                         boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
//                         textTransform: 'none',
//                         transition: 'all 0.3s ease',
//                         '&:hover': {
//                             boxShadow: '0 6px 20px rgba(25, 118, 210, 0.5)',
//                             backgroundColor: 'primary.dark',
//                         },
//                     }}
//                 >
//                     Back to Products
//                 </Button>
//
//                 <Button
//                     variant="contained"
//                     onClick={()=> {
//                         console.log("Edit button clicked");
//                         handleOpenEditModal()
//                     }}
//                     sx={{
//                         ml: { xs: 0, md: 4 },
//                         px: 3,
//                         py: 1.5,
//                         mr: 2,
//                         bgcolor: "#5e48f1",
//                         fontWeight: '400',
//                         borderRadius: 2,
//                         boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
//                         textTransform: 'none',
//                         transition: 'all 0.3s ease',
//                         '&:hover': {
//                             boxShadow: '0 6px 20px rgba(25, 118, 210, 0.5)',
//                             backgroundColor: '#3e31a4',
//                         },
//                     }}
//                 >
//                     Edit Product
//                 </Button>
//             </Box>
//
//             {product && <ProductDetailsLayout product={product} toggleStatus={handleStatusToggle} />}
//
//             {showEditModal && formData && (
//                 <ModalFormComponent
//                     onClose={() => setShowEditModal(false)}
//                     onSubmit={handleEditProduct}
//                     formConfig={editProductFormConfig}
//                     initialData={formData}
//                     title={`Edit Product: ${product.name}`}
//                 />
//             )}
//
//             {isUpdatingProduct && (
//                 <LoadingComponent />
//             )}
//         </Box>
//     );
// };
//
// export default ProductDetailsPage;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from "../contexts/AuthContext";
import { useSnackbar } from "../hooks/useSnackbar";
import {getProductById, updateProduct} from "../api/productService";
import { Box, CircularProgress, Button } from '@mui/material';
import ProductDetailsLayout from '../components/Layout/ProductDetailsLayout';
import ModalFormComponent from "../components/Model/ModalFormComponent";
import VariantFields from "../components/Model/VariantFields";
import {formatDateTime, getImageFileFromUrl} from "../helpers/HelperFunctions";
import {getCategories} from "../api/categoryApi";
import {LoadingComponent} from "../components/Loading/LoadingComponent";
import {IMAGE_URL} from "../config/server_config";

const ProductDetailsPage = () => {
    const { productId } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showEditModal, setShowEditModal] = useState(false);
    const [isUpdatingProduct, setIsUpdatingProduct] = useState(false);
    const [categories, setCategories] = useState([]);
    const [allCategories, setAllCategories] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(6);
    const [totalCategories, setTotalCategories] = useState(0);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [hasVariants, setHasVariants] = useState(null);
    const [formData, setFormData] = useState(null);
    const { token } = useAuth();
    const { showSnackbar } = useSnackbar();

    const fetchProduct = async () => {
        try {
            setLoading(true);
            const response = await getProductById(token, productId);
            setProduct(response.data);
            setHasVariants(response.data.has_variants === "1");
        } catch (error) {
            console.error('Error fetching product:', error);
            showSnackbar('خطأ في جلب تفاصيل المنتج', 'error');
            navigate('/products');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProduct();
    }, [productId, token]);

    const fetchCategories = async () => {
        if (!token) return;

        setLoadingCategories(true);
        try {
            const params = {
                page: currentPage,
                size: pageSize,
            };

            const response = await getCategories(token, params);
            const res = await  getCategories(token)
            setAllCategories(res.data.items);
            setCategories(response.data.items);
            setTotalCategories(response.data.pagination.total);
        } catch (error) {
            console.error('Failed to fetch categories:', error);
            showSnackbar('خطأ في جلب الفئات', 'error');
        } finally {
            setLoadingCategories(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, [currentPage]);

    const handleAddVariant = () => {
        setFormData(prev => ({
            ...prev,
            variants: [...prev.variants, { price: '', attributes: [] }]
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
            const updatedVariants = [...prev.variants];
            updatedVariants[index] = {
                ...updatedVariants[index],
                [field]: value
            };
            return {
                ...prev,
                variants: updatedVariants
            };
        });
    };

    const handleStatusToggle = async (formDataObj) => {
        setIsUpdatingProduct(true);
        const newStatus = formDataObj.status ? 0 : 1;

        try {
            const categoryObj = categories.find(category =>
                category.name === formDataObj.category
            );

            const productData = {
                name: formDataObj.name,
                barcode: formDataObj.barcode,
                category_id: categoryObj.id,
                description: formDataObj.description,
                is_featured: formDataObj.is_featured,
                has_variants: formDataObj.has_variants,
                status: newStatus,
                ...(formDataObj.has_variants === 0 ? {
                    price: Number(formDataObj.price),
                    package_volume: Number(formDataObj.package_volume),
                    units_per_package: Number(formDataObj.units_per_package)
                } : {}),
                ...(formDataObj.has_variants === 1 ? {
                    variants: product.variants.map(variant => ({
                        id: variant.id,
                        price: Number(variant.price),
                        package_volume: Number(variant.package_volume),
                        units_per_package: Number(variant.units_per_package),
                        active: variant.active,
                        attributes: Object.entries(variant.attributes || {}).map(([attribute, value]) => ({
                            attribute,
                            value: Array.isArray(value) ? value : [value]
                        }))
                    }))
                } : {})
            };

            const formDataObj2 = new FormData();

            Object.keys(productData).forEach(key => {
                if (!(key === 'price' && formDataObj.has_variants === "1")) {
                    formDataObj2.append(key, productData[key]);
                }
            });

            if (formDataObj.has_variants === 1 && productData.variants) {
                productData.variants.forEach((variant, index) => {
                    formDataObj2.append(`variants[${index}][id]`, variant.id);
                    formDataObj2.append(`variants[${index}][price]`, variant.price);
                    formDataObj2.append(`variants[${index}][package_volume]`, variant.package_volume);
                    formDataObj2.append(`variants[${index}][units_per_package]`, variant.units_per_package);
                    formDataObj2.append(`variants[${index}][active]`, variant.active);

                    variant.attributes.forEach((attr, attrIndex) => {
                        formDataObj2.append(`variants[${index}][attributes][${attrIndex}][attribute]`, attr.attribute);
                        attr.value.forEach((val, valIndex) => {
                            formDataObj2.append(`variants[${index}][attributes][${attrIndex}][value][${valIndex}]`, val);
                        });
                    });
                });
            }

            if (formDataObj.image && formDataObj.image instanceof File) {
                formDataObj2.append('image', formDataObj.image);
            }

            const response = await updateProduct(token, product.id, formDataObj2);

            if (response.status === 1) {
                showSnackbar(`تم تحديث حالة المنتج إلى ${newStatus ? 'نشط' : 'غير نشط'}`, 'success');
                await fetchProduct();
            } else {
                showSnackbar(response.message || 'فشل في تحديث المنتج', 'error');
            }
        } catch (error) {
            console.error('Error updating product:', error);
            showSnackbar(error.message || 'خطأ في تحديث المنتج', 'error');
        } finally {
            setIsUpdatingProduct(false);
        }
    };

    const handleEditProduct = async (formDataObj) => {
        setIsUpdatingProduct(true);

        try {
            const productData = {
                name: formDataObj.name,
                barcode: formDataObj.barcode,
                category_id: formDataObj.category_id,
                description: formDataObj.description,
                is_featured: formDataObj.is_featured,
                has_variants: formDataObj.has_variants,
                status: product.status,
                ...(formDataObj.has_variants === "0" ? {
                    price: Number(formDataObj.price),
                    package_volume: Number(formDataObj.package_volume),
                    units_per_package: parseInt(formDataObj.units_per_package, )
                } : {})
            };

            const formDataObj2 = new FormData();

            Object.keys(productData).forEach(key => {
                if (!(key === 'price' && formDataObj.has_variants === "1")) {
                    formDataObj2.append(key, productData[key]);
                }
            });

            if (formDataObj.has_variants === "1") {
                if (!formData.variants || formData.variants.length === 0) {
                    throw new Error("مطلوب متغير واحد على الأقل عندما تكون has_variants صحيحة");
                }

                formData.variants.forEach((variant, index) => {
                    const variantPrice = Number(variant.price) || 0;
                    const variantPackageVolume = Number(variant.package_volume) || 0;
                    const variantUnitsPerPackage = parseInt(variant.units_per_package, ) || 0;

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
                        colorValues.forEach((colorValue, colorIndex) => {
                            const variantIndex = index * colorValues.length + colorIndex;
                            formDataObj2.append(`variants[${variantIndex}][price]`, variantPrice);
                            formDataObj2.append(`variants[${variantIndex}][package_volume]`, variantPackageVolume);
                            formDataObj2.append(`variants[${variantIndex}][units_per_package]`, variantUnitsPerPackage);

                            otherAttributes.forEach((attr, attrIndex) => {
                                formDataObj2.append(`variants[${variantIndex}][attributes][${attrIndex}][attribute]`, attr.attribute);
                                const values = Array.isArray(attr.value) ? attr.value : [attr.value];
                                values.forEach((val, valIndex) => {
                                    formDataObj2.append(`variants[${variantIndex}][attributes][${attrIndex}][value][${valIndex}]`, val);
                                });
                            });

                            const colorAttrIndex = otherAttributes.length;
                            formDataObj2.append(`variants[${variantIndex}][attributes][${colorAttrIndex}][attribute]`, 'Color');
                            formDataObj2.append(`variants[${variantIndex}][attributes][${colorAttrIndex}][value][0]`, colorValue);
                        });
                    } else {
                        formDataObj2.append(`variants[${index}][price]`, variantPrice);
                        formDataObj2.append(`variants[${index}][package_volume]`, variantPackageVolume);
                        formDataObj2.append(`variants[${index}][units_per_package]`, variantUnitsPerPackage);

                        variant.attributes.forEach((attr, attrIndex) => {
                            formDataObj2.append(`variants[${index}][attributes][${attrIndex}][attribute]`, attr.attribute);
                            const values = Array.isArray(attr.value) ? attr.value : [attr.value];
                            values.forEach((val, valIndex) => {
                                formDataObj2.append(`variants[${index}][attributes][${attrIndex}][value][${valIndex}]`, val);
                            });
                        });
                    }
                });
            }

            if (formDataObj.image && formDataObj.image instanceof File) {
                formDataObj2.append('image', formDataObj.image);
            }

            const response = await updateProduct(token, productId, formDataObj2);

            if (response.status === 1) {
                showSnackbar(response.message, 'success');
                await fetchProduct();
                setShowEditModal(false);
            } else {
                showSnackbar(response.message || 'فشل في تحديث المنتج', 'error');
            }
        } catch (error) {
            console.error('Error updating product:', error);
            showSnackbar(error.message || 'خطأ في تحديث المنتج', 'error');
        } finally {
            setIsUpdatingProduct(false);
        }
    };

    const editProductFormConfig = React.useMemo(() => ({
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
                name: 'category_id',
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
                    page: currentPage,
                    totalPages: totalCategories,
                    pageSize: pageSize,
                    onChange: (e, page) => setCurrentPage(page)
                }
            },
            {
                name: 'is_featured',
                label: 'مميز',
                type: 'checkbox-group',
                required: true,
                errorMessage: "يرجى اختيار خيار واحد",
                multiple: false,
                options: [
                    { value: 1, label: "مميز" },
                    { value: 0, label: "غير مميز" }
                ]
            },
            {
                name: 'has_variants',
                label: 'لديه متغيرات',
                type: 'checkbox-group',
                required: true,
                errorMessage: "يرجى اختيار خيار واحد",
                multiple: false,
                options: [
                    { value: 1, label: "نعم" },
                    { value: 0, label: "لا" }
                ],
                onChange: (value) => {
                    const hasVars = value === "1";
                    setHasVariants(hasVars);
                    setFormData(prev => ({
                        ...prev,
                        has_variants: hasVars ? "1" : "0",
                        variants: hasVars
                            ? (prev?.variants?.length ? prev.variants : [{ price: '', attributes: [] }])
                            : []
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
            ...(hasVariants !== null && hasVariants === true ? [{
                name: 'variants',
                label: 'المتغيرات',
                type: 'custom',
                render: (
                    <VariantFields
                        variants={formData?.variants || []}
                        onAddVariant={handleAddVariant}
                        onRemoveVariant={handleRemoveVariant}
                        onChangeVariant={handleVariantChange}
                    />
                )
            }] : [])
        ],
        submitText: 'تعديل المنتج',
        isLoading: isUpdatingProduct
    }), [hasVariants, formData, loadingCategories, categories, currentPage,
        pageSize, totalCategories, isUpdatingProduct]);

    const handleOpenEditModal = () => {
        if (!product) return;

        const category = allCategories.find(cat => cat.name === product.category);


        let initialVariants = [];
        console.log('pp',product.has_variants , 'vv',product.variants)
        if (product.has_variants == 1) {
            console.log('pp',product.has_variants , 'vv',product.variants)
            initialVariants = product.variants?.length > 0
                ? product.variants.map(variant => ({
                    price: variant.price || '',
                    package_volume: variant.package_volume || '',
                    units_per_package : variant.units_per_package || '',
                    attributes: variant.attributes
                        ? Object.entries(variant.attributes).map(([key, val]) => ({
                            attribute: key,
                            value: Array.isArray(val) ? val : [val]
                        }))
                        : []
                }))
                : [{ price: '', package_volume: '', attributes: [] ,units_per_package: ''}];
        }

        const initialFormData = {
            ...product,
            is_featured: String(product.is_featured),
            has_variants: String(product.has_variants),
            status:product.status,
            category_id: category?.id || '',
            variants: initialVariants,
            price: product.has_variants === "1" ? '' : Number(product.price) || '',
            package_volume: product.has_variants === "1" ? '' : product.package_volume || '',
            units_per_package: product.has_variants === "1" ? '' : product.units_per_package || ''
        };

        console.log("Initial form data:", initialFormData);

        setFormData(initialFormData);
        setHasVariants(product.has_variants === 1);
        setShowEditModal(true);
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ bgcolor: '#fafafa', height: "100%" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", pt: 2 , position: 'relative',
                zIndex: 1 }}>
                <Button
                    variant="contained"
                    onClick={()=> {
                        console.log("Back button clicked");
                        navigate(-1)}}
                    sx={{
                        ml: { xs: 0, md: 4 },
                        px: 3,
                        py: 1.5,
                        fontWeight: '400',
                        borderRadius: 2,
                        boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
                        textTransform: 'none',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            boxShadow: '0 6px 20px rgba(25, 118, 210, 0.5)',
                            backgroundColor: 'primary.dark',
                        },
                    }}
                >
                    العودة إلى المنتجات
                </Button>

                <Button
                    variant="contained"
                    onClick={()=> {
                        console.log("Edit button clicked");
                        handleOpenEditModal()
                    }}
                    sx={{
                        ml: { xs: 0, md: 4 },
                        px: 3,
                        py: 1.5,
                        mr: 2,
                        bgcolor: "#5e48f1",
                        fontWeight: '400',
                        borderRadius: 2,
                        boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
                        textTransform: 'none',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            boxShadow: '0 6px 20px rgba(25, 118, 210, 0.5)',
                            backgroundColor: '#3e31a4',
                        },
                    }}
                >
                    تعديل المنتج
                </Button>
            </Box>

            {product && <ProductDetailsLayout product={product} toggleStatus={handleStatusToggle} />}

            {showEditModal && formData && (
                <ModalFormComponent
                    onClose={() => setShowEditModal(false)}
                    onSubmit={handleEditProduct}
                    formConfig={editProductFormConfig}
                    initialData={formData}
                    title={`تعديل المنتج: ${product.name}`}
                />
            )}

            {isUpdatingProduct && (
                <LoadingComponent />
            )}
        </Box>
    );
};

export default ProductDetailsPage;