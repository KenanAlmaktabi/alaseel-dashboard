// import React, {useEffect, useState} from 'react';
// import FormGroup from "@mui/material/FormGroup";
// import { FormControlLabel, Button, TextField, FormHelperText } from "@mui/material";
// import Checkbox from "@mui/material/Checkbox";
// import AddIcon from '@mui/icons-material/Add';
// import DeleteIcon from '@mui/icons-material/Delete';
// import {colorOptions} from "../../helpers/HelperFunctions";
// import {Box} from "@mui/system";
//
// const VariantFields = ({ variants, onAddVariant, onRemoveVariant, onChangeVariant, onValidationChange }) => {
//     const [errors, setErrors] = useState({});
//
//
//     useEffect(() => {
//         if (onValidationChange) {
//             const hasAnyErrors = Object.values(errors).some(variantErrors =>
//                 Object.keys(variantErrors).length > 0
//             );
//             onValidationChange(hasAnyErrors);
//         }
//     }, [errors, onValidationChange]);
//
//
//     useEffect(() => {
//         if (variants.length === 0) {
//             onAddVariant();
//         }
//     }, [variants.length, onAddVariant]);
//
//     const validateField = (index, field, value) => {
//         const newErrors = {...errors};
//
//         if (field === 'Size') {
//             if (!value || value.trim() === '') {
//                 newErrors[index] = {...newErrors[index], size: 'Size is required'};
//             } else {
//                 delete newErrors[index]?.size;
//             }
//         }
//
//         if (field === 'package_volume') {
//             if (!value || value.trim() === '') {
//                 newErrors[index] = {...newErrors[index], packageVolume: 'Package volume is required'};
//             } else {
//                 delete newErrors[index]?.packageVolume;
//             }
//         }
//
//         if (field === 'Color') {
//             if (!value || value.length === 0) {
//                 newErrors[index] = {...newErrors[index], color: 'At least one color must be selected'};
//             } else {
//                 delete newErrors[index]?.color;
//             }
//         }
//
//         if (field === 'price') {
//             if (value === '' || isNaN(value)) {
//                 newErrors[index] = {...newErrors[index], price: 'Price is required'};
//             } else if (value <= 0) {
//                 newErrors[index] = {...newErrors[index], price: 'Price must be greater than 0'};
//             } else {
//                 delete newErrors[index]?.price;
//             }
//         }
//
//     if (field === 'units_per_package') {
//         if (value === '' || isNaN(value)) {
//             newErrors[index] = {...newErrors[index], units_per_package: 'Units per package is required'};
//         } else if (value <= 0) {
//             newErrors[index] = {...newErrors[index], units_per_package: 'Must be greater than 0'};
//         } else {
//             delete newErrors[index]?.units_per_package;
//         }
//         }
//
//         setErrors(newErrors);
//         return Object.keys(newErrors[index] || {}).length === 0;
//     };
//
//     const handleAttributeChange = (index, attribute, value) => {
//         const isValid = validateField(index, attribute, value);
//         if (!isValid) return;
//
//         const currentVariant = variants[index];
//         const existingAttributeIndex = currentVariant.attributes.findIndex(
//             attr => attr.attribute === attribute
//         );
//
//         let newAttributes;
//         if (existingAttributeIndex >= 0) {
//             newAttributes = [...currentVariant.attributes];
//             newAttributes[existingAttributeIndex] = {
//                 attribute,
//                 value: Array.isArray(value) ? value : [value]
//             };
//         } else {
//             newAttributes = [
//                 ...currentVariant.attributes,
//                 {
//                     attribute,
//                     value: Array.isArray(value) ? value : [value]
//                 }
//             ];
//         }
//
//         onChangeVariant(index, 'attributes', newAttributes);
//     };
//
//     const handleChange = (index, field, value) => {
//         const isValid = validateField(index, field, value);
//         if (!isValid) return;
//         onChangeVariant(index, field, value);
//     };
//
//     const getAttributeValue = (variant, attributeName) => {
//         if (!variant || !variant.attributes) return [];
//
//         const attribute = variant.attributes.find(attr =>
//             attr.attribute === attributeName || attr.name === attributeName
//         );
//
//         if (!attribute) return [];
//
//         return Array.isArray(attribute.value)
//             ? attribute.value.filter(val => val !== undefined && val !== null)
//             : [attribute.value].filter(val => val !== undefined && val !== null);
//     };
//
//     const hasErrors = (index) => {
//         return errors[index] && Object.keys(errors[index]).length > 0;
//     };
//
//     return (
//         <div className="form-group">
//             <label>Variants:</label>
//             {variants.map((variant, index) => (
//                 <div key={index} className="variant-group" style={{
//                     border: '1px solid #ddd',
//                     padding: '15px',
//                     borderRadius: '8px',
//                     marginBottom: '15px',
//                     position: 'relative',
//                     borderColor: hasErrors(index) ? 'red' : '#ddd'
//                 }}>
//                     <div className="form-group">
//                         <label>Size:</label>
//                         <TextField
//                             size="small"
//                             fullWidth
//                             value={getAttributeValue(variant, 'Size')[0] || ''}
//                             onChange={(e) => handleAttributeChange(index, 'Size', e.target.value)}
//                             placeholder="Enter size (e.g., Small, Medium)"
//                             error={!!errors[index]?.size}
//                             helperText={errors[index]?.size}
//                         />
//                     </div>
//                     <div className="form-group">
//                         <label>Package Volume:</label>
//                         <TextField
//                             size="small"
//                             fullWidth
//                             type="text"
//                             value={variant.package_volume || ''}
//                             onChange={(e) => handleChange(index, 'package_volume', e.target.value)}
//                             placeholder="Enter package volume"
//                             error={!!errors[index]?.packageVolume}
//                             helperText={errors[index]?.packageVolume}
//                         />
//                     </div>
//                     <div className="form-group">
//                         <label>Units Per Package:</label>
//                         <TextField
//                             size="small"
//                             fullWidth
//                             type="text"
//                             value={variant.units_per_package || ''}
//                             onChange={(e) => {
//                             const value = e.target.value === '' ? '' : Number(e.target.value);
//                             handleChange(index, 'units_per_package', value);
//                             }}
//                             placeholder="Enter units per package"
//
//                             step="1"
//                             min="1"
//                             error={!!errors[index]?.units_per_package}
//                             helperText={errors[index]?.units_per_package}
//                         />
//                     </div>
//
//                     <div className="form-group">
//                         <label>Colors:</label>
//                         <div className="checkbox-group-container">
//                             <FormGroup row>
//                                 {colorOptions.map(color => (
//                                     <div style={{display:"flex"}} key={color.value}>
//                                         <FormControlLabel
//                                             control={
//                                                 <Checkbox
//                                                     checked={getAttributeValue(variant, 'Color').includes(color.value)}
//                                                     onChange={(e) => {
//                                                         const currentColors = getAttributeValue(variant, 'Color');
//                                                         const newColors = e.target.checked
//                                                             ? [...currentColors, color.value]
//                                                             : currentColors.filter(c => c !== color.value);
//                                                         handleAttributeChange(index, 'Color', newColors);
//                                                     }}
//                                                 />
//                                             }
//                                             label={color.label}
//                                         />
//                                         <Box sx={{ border:"1px solid black", mt:1, height:20, width:20, borderRadius:20, bgcolor:color.value.toLowerCase()}} />
//                                     </div>
//                                 ))}
//                             </FormGroup>
//                             {errors[index]?.color && (
//                                 <FormHelperText error>{errors[index].color}</FormHelperText>
//                             )}
//                         </div>
//                     </div>
//
//                     <div className="form-group">
//                         <label>Price:</label>
//                         <TextField
//                             size="small"
//                             fullWidth
//                             type="number"
//                             value={variant.price || ''}
//                             onChange={(e) => {
//                                 const value = e.target.value === '' ? '' : Number(e.target.value);
//                                 handleChange(index, 'price', value);
//                             }}
//                             inputMode="decimal"
//                             placeholder="Enter price"
//                             step="0.01"
//                             min="0"
//                             error={!!errors[index]?.price}
//                             helperText={errors[index]?.price}
//                         />
//                     </div>
//
//                     {index > 0 && (
//                         <Button
//                             variant="contained"
//                             color="error"
//                             startIcon={<DeleteIcon />}
//                             onClick={() => onRemoveVariant(index)}
//                             size="small"
//                             sx={{
//                                 position: 'absolute',
//                                 top: '10px',
//                                 right: '10px',
//                                 textTransform: "none",
//                                 fontWeight: "bold",
//                                 fontSize: 13,
//                                 borderRadius: 2,
//                                 paddingX: 2,
//                                 paddingY: 0.5,
//                                 boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
//                             }}
//                         >
//                             Remove
//                         </Button>
//                     )}
//                 </div>
//             ))}
//
//             <Button
//                 variant="contained"
//                 color="primary"
//                 startIcon={<AddIcon />}
//                 onClick={onAddVariant}
//                 sx={{
//                     mt: 2,
//                     textTransform: "none",
//                     fontWeight: "bold",
//                     fontSize: 13,
//                     borderRadius: 2,
//                     paddingX: 2,
//                     paddingY: 0.5,
//                     boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
//                 }}
//             >
//                 Add Variant
//             </Button>
//         </div>
//     );
// };
//
// export default VariantFields;

import React, {useEffect, useState} from 'react';
import FormGroup from "@mui/material/FormGroup";
import { FormControlLabel, Button, TextField, FormHelperText } from "@mui/material";
import Checkbox from "@mui/material/Checkbox";
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import {colorOptions} from "../../helpers/HelperFunctions";
import {Box} from "@mui/system";

const VariantFields = ({ variants, onAddVariant, onRemoveVariant, onChangeVariant, onValidationChange }) => {
    const [errors, setErrors] = useState({});


    useEffect(() => {
        if (onValidationChange) {
            const hasAnyErrors = Object.values(errors).some(variantErrors =>
                Object.keys(variantErrors).length > 0
            );
            onValidationChange(hasAnyErrors);
        }
    }, [errors, onValidationChange]);


    useEffect(() => {
        if (variants.length === 0) {
            onAddVariant();
        }
    }, [variants.length, onAddVariant]);

    const validateField = (index, field, value) => {
        const newErrors = {...errors};

        if (field === 'Size') {
            if (!value || value.trim() === '') {
                newErrors[index] = {...newErrors[index], size: 'الحجم مطلوب'};
            } else {
                delete newErrors[index]?.size;
            }
        }

        if (field === 'package_volume') {
            if (!value || value.trim() === '') {
                newErrors[index] = {...newErrors[index], packageVolume: 'حجم العبوة مطلوب'};
            } else {
                delete newErrors[index]?.packageVolume;
            }
        }

        if (field === 'Color') {
            if (!value || value.length === 0) {
                newErrors[index] = {...newErrors[index], color: 'يجب اختيار لون واحد على الأقل'};
            } else {
                delete newErrors[index]?.color;
            }
        }

        if (field === 'price') {
            if (value === '' || isNaN(value)) {
                newErrors[index] = {...newErrors[index], price: 'السعر مطلوب'};
            } else if (value <= 0) {
                newErrors[index] = {...newErrors[index], price: 'يجب أن يكون السعر أكبر من 0'};
            } else {
                delete newErrors[index]?.price;
            }
        }

        if (field === 'units_per_package') {
            if (value === '' || isNaN(value)) {
                newErrors[index] = {...newErrors[index], units_per_package: 'الوحدات لكل عبوة مطلوبة'};
            } else if (value <= 0) {
                newErrors[index] = {...newErrors[index], units_per_package: 'يجب أن تكون أكبر من 0'};
            } else {
                delete newErrors[index]?.units_per_package;
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors[index] || {}).length === 0;
    };

    const handleAttributeChange = (index, attribute, value) => {
        const isValid = validateField(index, attribute, value);
        if (!isValid) return;

        const currentVariant = variants[index];
        const existingAttributeIndex = currentVariant.attributes.findIndex(
            attr => attr.attribute === attribute
        );

        let newAttributes;
        if (existingAttributeIndex >= 0) {
            newAttributes = [...currentVariant.attributes];
            newAttributes[existingAttributeIndex] = {
                attribute,
                value: Array.isArray(value) ? value : [value]
            };
        } else {
            newAttributes = [
                ...currentVariant.attributes,
                {
                    attribute,
                    value: Array.isArray(value) ? value : [value]
                }
            ];
        }

        onChangeVariant(index, 'attributes', newAttributes);
    };

    const handleChange = (index, field, value) => {
        const isValid = validateField(index, field, value);
        if (!isValid) return;
        onChangeVariant(index, field, value);
    };

    const getAttributeValue = (variant, attributeName) => {
        if (!variant || !variant.attributes) return [];

        const attribute = variant.attributes.find(attr =>
            attr.attribute === attributeName || attr.name === attributeName
        );

        if (!attribute) return [];

        return Array.isArray(attribute.value)
            ? attribute.value.filter(val => val !== undefined && val !== null)
            : [attribute.value].filter(val => val !== undefined && val !== null);
    };

    const hasErrors = (index) => {
        return errors[index] && Object.keys(errors[index]).length > 0;
    };

    return (
        <div className="form-group">
            <label>المتغيرات:</label>
            {variants.map((variant, index) => (
                <div key={index} className="variant-group" style={{
                    border: '1px solid #ddd',
                    padding: '15px',
                    borderRadius: '8px',
                    marginBottom: '15px',
                    position: 'relative',
                    borderColor: hasErrors(index) ? 'red' : '#ddd'
                }}>
                    <div className="form-group">
                        <label>الحجم:</label>
                        <TextField
                            size="small"
                            fullWidth
                            value={getAttributeValue(variant, 'Size')[0] || ''}
                            onChange={(e) => handleAttributeChange(index, 'Size', e.target.value)}
                            placeholder="أدخل الحجم (مثال: صغير، متوسط)"
                            error={!!errors[index]?.size}
                            helperText={errors[index]?.size}
                        />
                    </div>
                    <div className="form-group">
                        <label>حجم العبوة:</label>
                        <TextField
                            size="small"
                            fullWidth
                            type="text"
                            value={variant.package_volume || ''}
                            onChange={(e) => handleChange(index, 'package_volume', e.target.value)}
                            placeholder="أدخل حجم العبوة"
                            error={!!errors[index]?.packageVolume}
                            helperText={errors[index]?.packageVolume}
                        />
                    </div>
                    <div className="form-group">
                        <label>الوحدات لكل عبوة:</label>
                        <TextField
                            size="small"
                            fullWidth
                            type="text"
                            value={variant.units_per_package || ''}
                            onChange={(e) => {
                                const value = e.target.value === '' ? '' : Number(e.target.value);
                                handleChange(index, 'units_per_package', value);
                            }}
                            placeholder="أدخل الوحدات لكل عبوة"

                            step="1"
                            min="1"
                            error={!!errors[index]?.units_per_package}
                            helperText={errors[index]?.units_per_package}
                        />
                    </div>

                    <div className="form-group">
                        <label>الألوان:</label>
                        <div className="checkbox-group-container">
                            <FormGroup row>
                                {colorOptions.map(color => (
                                    <div style={{display:"flex"}} key={color.value}>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={getAttributeValue(variant, 'Color').includes(color.value)}
                                                    onChange={(e) => {
                                                        const currentColors = getAttributeValue(variant, 'Color');
                                                        const newColors = e.target.checked
                                                            ? [...currentColors, color.value]
                                                            : currentColors.filter(c => c !== color.value);
                                                        handleAttributeChange(index, 'Color', newColors);
                                                    }}
                                                />
                                            }
                                            label={color.label}
                                        />
                                        <Box sx={{width:20}}/>
                                        <Box sx={{ border:"1px solid black", mt:1, height:20, width:20, borderRadius:20, bgcolor:color.value.toLowerCase() }} />
                                    </div>
                                ))}
                            </FormGroup>
                            {errors[index]?.color && (
                                <FormHelperText error>{errors[index].color}</FormHelperText>
                            )}
                        </div>
                    </div>

                    <div className="form-group">
                        <label>السعر:</label>
                        <TextField
                            size="small"
                            fullWidth
                            type="number"
                            value={variant.price || ''}
                            onChange={(e) => {
                                const value = e.target.value === '' ? '' : Number(e.target.value);
                                handleChange(index, 'price', value);
                            }}
                            inputMode="decimal"
                            placeholder="أدخل السعر"
                            step="0.01"
                            min="0"
                            error={!!errors[index]?.price}
                            helperText={errors[index]?.price}
                        />
                    </div>

                    {index > 0 && (
                        <Button
                            variant="contained"
                            color="error"
                            startIcon={<DeleteIcon sx={{ml:0.6}} />}
                            onClick={() => onRemoveVariant(index)}
                            size="small"
                            sx={{
                                position: 'absolute',
                                top: '10px',
                                left: '10px',
                                textTransform: "none",
                                fontWeight: "bold",
                                fontSize: 13,
                                borderRadius: 2,
                                paddingX: 2,
                                paddingY: 0.5,
                                boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
                            }}
                        >
                            إزالة
                        </Button>
                    )}
                </div>
            ))}

            <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon sx={{ml:0.6}}/>}
                onClick={onAddVariant}
                sx={{
                    mt: 2,
                    textTransform: "none",
                    fontWeight: "bold",
                    fontSize: 13,
                    borderRadius: 2,
                    paddingX: 2,
                    paddingY: 0.5,
                    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
                }}
            >
                إضافة متغير
            </Button>
        </div>
    );
};

export default VariantFields;