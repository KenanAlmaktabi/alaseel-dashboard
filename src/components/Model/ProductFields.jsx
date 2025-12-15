// import React from "react";
// import {
//     Box,
//     Button,
//     FormControl,
//     InputLabel,
//     MenuItem,
//     Select,
//     Typography,
//     CircularProgress, Chip
// } from "@mui/material";
// import DeleteIcon from "@mui/icons-material/Delete";
// import AddIcon from "@mui/icons-material/Add";
// import ListItemText from "@mui/material/ListItemText";
//
// const ProductFields = ({index,items, variants, onItemChange, onQuantityChange, onRemoveItem, onAddItem, disabled,
//                            isDiscountOffer, isLoadingGroup, categoryLoading, categoryList,onChangeCategory
//                        }) => {
//     return (
//         <Box key={index} sx={{ mb: 3, p: 2, border: '1px solid #eee', borderRadius: 1 }}>
//             <FormControl fullWidth sx={{ mb: 2 }}>
//                 <InputLabel>Category for Product {index + 1}</InputLabel>
//                 {items.map(item =>
//                     <Select
//                         value={item.categoryId || ''}
//                         onChange={onChangeCategory}
//                         label={`Category for Product ${index + 1}`}
//                         disabled={categoryLoading}
//                     >
//                         <MenuItem value="">
//                             <em>Select Category</em>
//                         </MenuItem>
//                         {categoryList.map(category =>
//                             <MenuItem key={category.id} value={category.id}>
//                                 <ListItemText
//                                     primary = {category.name}
//                                     secondary={category.status}
//                                 />
//                             </MenuItem>
//                         )}
//                     </Select>)}
//             </FormControl>
//             <Box sx={{ mt: 2 }}>
//             {isLoadingGroup ? (
//                 <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
//                     <CircularProgress size={24} />
//                 </Box>
//             ) : (
//                 <>
//                     {items.length === 0 ? (
//                         <Typography sx={{ color: '#666', textAlign: 'center' }}>
//                             No items added yet.
//                         </Typography>
//                     ) : (
//                         items.map((item, index) => (
//                             <Box key={index} sx={{ mb: 3, p: 2, border: '1px solid #eee', borderRadius: 1, position: 'relative' }}>
//                                 {index > 0 && (
//                                     <Button
//                                         variant="contained"
//                                         color="error"
//                                         startIcon={<DeleteIcon />}
//                                         onClick={() => onRemoveItem(index)}
//                                         size="small"
//                                         sx={{
//                                             position: 'absolute',
//                                             top: '10px',
//                                             right: '10px',
//                                             textTransform: "none",
//                                             fontWeight: "bold",
//                                             fontSize: 13,
//                                             borderRadius: 2,
//                                             paddingX: 2,
//                                             paddingY: 0.5,
//                                             boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
//                                         }}
//                                     >
//                                         Remove
//                                     </Button>
//                                 )}
//
//                                 <FormControl fullWidth sx={{ mb: 2 }}>
//                                     <InputLabel>Product {index + 1}</InputLabel>
//                                     <Select
//                                         value={item.product || ''}
//                                         onChange={(e) => onItemChange(index, e.target.value)}
//                                         label={`Product ${index + 1}`}
//                                         disabled={disabled || variants.length === 0}
//                                     >
//                                         <MenuItem value="">
//                                             <em>Select Product</em>
//                                         </MenuItem>
//                                         {variants
//                                             .filter(v => item.categoryId
//                                                 ? v.categoryId === Number(item.categoryId)
//                                                 : false)
//                                             .map(v => (
//                                                 <MenuItem
//                                                     key={v.variantId || v.pId}
//                                                     value={v.variantId || v.pId}
//                                                     disabled={items.some((i, idx) =>
//                                                         idx !== index && i.product === (v.variantId || v.pId)
//                                                     )}
//                                                 >
//                                                     <ListItemText
//                                                         primary={
//                                                             <Box sx={{ display: 'flex', alignItems: 'center' }}>
//                                                                 <span>{v.pName}</span>
//                                                                 {v.size && (
//                                                                     <Chip
//                                                                         label={`Size: ${v.size}`}
//                                                                         size="small"
//                                                                         sx={{ ml: 1 }}
//                                                                     />
//                                                                 )}
//                                                                 {v.color && (
//                                                                     <Chip
//                                                                         label={`Color: ${v.color}`}
//                                                                         size="small"
//                                                                         sx={{ ml: 1 }}
//                                                                     />
//                                                                 )}
//                                                             </Box>
//                                                         }
//                                                     />
//
//                                                 </MenuItem>
//                                             ))}
//                                     </Select>
//                                 </FormControl>
//                                 <label>Quantity :</label>
//                                 <input
//                                     type="number"
//                                     value={item.quantity || 1}
//                                     onChange={(e) => onQuantityChange(index, e.target.value)}
//                                 />
//                             </Box>
//                         ))
//                     )}
//
//                     {!isDiscountOffer && (
//                         <Button
//                             variant="contained"
//                             color="primary"
//                             startIcon={<AddIcon />}
//                             onClick={onAddItem}
//                             disabled={disabled}
//                             sx={{
//                                 mt: 2,
//                                 textTransform: "none",
//                                 fontWeight: "bold",
//                                 fontSize: 13,
//                                 borderRadius: 2,
//                                 paddingX: 2,
//                                 paddingY: 0.5,
//                                 boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
//                             }}
//                         >
//                             Add Another Item
//                         </Button>
//                     )}
//                 </>
//             )}
//         </Box>
//         </Box>
//     );
// };
//
// export default ProductFields;

import React from "react";
import {
    Box,
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Typography,
    CircularProgress, Chip
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import ListItemText from "@mui/material/ListItemText";

const ProductFields = ({index,items, variants, onItemChange, onQuantityChange, onRemoveItem, onAddItem, disabled,
                           isDiscountOffer, isLoadingGroup, categoryLoading, categoryList,onChangeCategory
                       }) => {
    return (
        <Box key={index} sx={{ mb: 3, p: 2, border: '1px solid #eee', borderRadius: 1 }}>
            <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>الفئة للمنتج {index + 1}</InputLabel>
                {items.map(item =>
                    <Select
                        value={item.categoryId || ''}
                        onChange={onChangeCategory}
                        label={`الفئة للمنتج ${index + 1}`}
                        disabled={categoryLoading}
                    >
                        <MenuItem value="">
                            <em>اختر الفئة</em>
                        </MenuItem>
                        {categoryList.map(category =>
                            <MenuItem key={category.id} value={category.id}>
                                <ListItemText
                                    primary = {category.name}
                                    secondary={category.status}
                                />
                            </MenuItem>
                        )}
                    </Select>)}
            </FormControl>
            <Box sx={{ mt: 2 }}>
                {isLoadingGroup ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                        <CircularProgress size={24} />
                    </Box>
                ) : (
                    <>
                        {items.length === 0 ? (
                            <Typography sx={{ color: '#666', textAlign: 'center' }}>
                                لم تتم إضافة أي عناصر بعد.
                            </Typography>
                        ) : (
                            items.map((item, index) => (
                                <Box key={index} sx={{ mb: 3, p: 2, border: '1px solid #eee', borderRadius: 1, position: 'relative' }}>
                                    {index > 0 && (
                                        <Button
                                            variant="contained"
                                            color="error"
                                            startIcon={<DeleteIcon />}
                                            onClick={() => onRemoveItem(index)}
                                            size="small"
                                            sx={{
                                                position: 'absolute',
                                                top: '10px',
                                                right: '10px',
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

                                    <FormControl fullWidth sx={{ mb: 2 }}>
                                        <InputLabel>المنتج {index + 1}</InputLabel>
                                        <Select
                                            value={item.product || ''}
                                            onChange={(e) => onItemChange(index, e.target.value)}
                                            label={`المنتج ${index + 1}`}
                                            disabled={disabled || variants.length === 0}
                                        >
                                            <MenuItem value="">
                                                <em>اختر المنتج</em>
                                            </MenuItem>
                                            {variants
                                                .filter(v => item.categoryId
                                                    ? v.categoryId === Number(item.categoryId)
                                                    : false)
                                                .map(v => (
                                                    <MenuItem
                                                        key={v.variantId || v.pId}
                                                        value={v.variantId || v.pId}
                                                        disabled={items.some((i, idx) =>
                                                            idx !== index && i.product === (v.variantId || v.pId)
                                                        )}
                                                    >
                                                        <ListItemText
                                                            primary={
                                                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                                    <span>{v.pName}</span>
                                                                    {v.size && (
                                                                        <Chip
                                                                            label={`الحجم: ${v.size}`}
                                                                            size="small"
                                                                            sx={{ ml: 1 }}
                                                                        />
                                                                    )}
                                                                    {v.color && (
                                                                        <Chip
                                                                            label={`اللون: ${v.color}`}
                                                                            size="small"
                                                                            sx={{ ml: 1 }}
                                                                        />
                                                                    )}
                                                                </Box>
                                                            }
                                                        />

                                                    </MenuItem>
                                                ))}
                                        </Select>
                                    </FormControl>
                                    <label>الكمية :</label>
                                    <input
                                        type="number"
                                        value={item.quantity || 1}
                                        onChange={(e) => onQuantityChange(index, e.target.value)}
                                    />
                                </Box>
                            ))
                        )}

                        {!isDiscountOffer && (
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={<AddIcon />}
                                onClick={onAddItem}
                                disabled={disabled}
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
                                إضافة عنصر آخر
                            </Button>
                        )}
                    </>
                )}
            </Box>
        </Box>
    );
};

export default ProductFields;