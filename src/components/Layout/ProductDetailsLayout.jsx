import React from 'react';
import { Box, Divider, Grid, Typography, Chip, Button, Stack } from '@mui/material';
import image1 from "../Assets/AddUsers/driver_2.png";
import Color from "color";
import ScaleIcon from '@mui/icons-material/Scale';
import InventoryIcon from '@mui/icons-material/Inventory';
import {IMAGE_URL} from "../../config/server_config";
import NumbersIcon from '@mui/icons-material/Numbers';
import {formatPrice} from "../../helpers/HelperFunctions";

const ProductDetailsLayout = ({ product, toggleStatus }) => {

    const sizeVolumes = {};
    product.variants?.forEach(variant => {
        const size = variant.attributes?.Size?.[0];
        if (size && !sizeVolumes[size]) {
            sizeVolumes[size] = [
                variant.package_volume,
                variant.units_per_package
            ];
        }
    });

    return (
        <Box sx={{
            p: { xs: 2, md: 4 },
            width: '100%',
            height: 'auto',
            bgcolor: '#fafafa',
            overflow: 'hidden',
            display: 'flex',
        }}>
            <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                    <Box
                        component="img"
                        src={product.image ? `${IMAGE_URL}/${product.image}` : image1}
                        alt={product.name}
                        sx={{
                            width: 300,
                            maxHeight: 520,
                            objectFit: 'cover',
                            borderRadius: 3,
                            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                            transition: 'transform 0.3s ease',
                            '&:hover': { transform: 'scale(1.05)' },
                        }}
                    />
                </Grid>
                <Grid item xs={12} md={6} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="h3" fontWeight="bold" gutterBottom sx={{ color: '#222' }}>
                        {product.name}
                    </Typography>

                    <Typography variant="body1" paragraph sx={{ color: '#555', lineHeight: 1.6 }}>
                        {product.description}
                    </Typography>

                    <Button
                        variant={product.status ? "contained" : "outlined"}
                        color={product.status ? "success" : "error"}
                        sx={{
                            alignSelf: 'flex-start',
                            mb: 3,
                            px: 3,
                            py: 1,
                            fontWeight: '600',
                            borderRadius: 2,
                            textTransform: 'none',
                            boxShadow: product.status ? '0 4px 12px rgba(56, 142, 60, 0.4)' : 'none',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                boxShadow: product.status ? '0 6px 20px rgba(56, 142, 60, 0.6)' : 'none',
                            },
                        }}
                        onClick={() => toggleStatus(product)}
                    >
                        {product.status ? "نشط" : "غير نشط"}
                    </Button>

                    <Box sx={{ mb: 4, color: '#444' }}>
                        <Typography variant="subtitle1" sx={{ mb: 0.5 }}>
                            <strong>الباركود:</strong> {product.barcode}
                        </Typography>
                        {product.price !== null && <Typography variant="subtitle1" sx={{ mb: 1 }}>
                            <strong>السعر:</strong> {formatPrice(parseInt(product.price).toFixed(2)) }
                        </Typography>}
                        {product.package_volume !== null && <Typography variant="subtitle1" sx={{ mb: 1 }}>
                            <strong>حجم العبوة:</strong> {product.package_volume}
                        </Typography>}

                        {product.units_per_package !== null && <Typography variant="subtitle1" sx={{ mb: 1 }}>
                            <strong>العناصر لكل عبوة:</strong> {product.units_per_package}
                        </Typography>}

                        <Chip
                            label={product.is_featured ? "مميز" : "عادي"}
                            color={product.is_featured ? "primary" : "default"}
                            sx={{
                                fontWeight: '600',
                                borderRadius: 2,
                                px: 2,
                                py: 0.5,
                                boxShadow: product.is_featured ? '0 2px 8px rgba(25,118,210,0.3)' : 'none',
                            }}
                        />
                    </Box>

                    {product.has_variants === 1 && (
                        <Box>

                            <Box sx={{ mb: 3, p: 2, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                                <Typography variant="h6" gutterBottom sx={{ fontWeight: '700', mb: 2 }}>
                                    الأحجام المتاحة:
                                </Typography>
                                <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', gap: 2 }}>
                                    {Object.entries(sizeVolumes).map(([size, volumes]) => (
                                        <Box key={size} sx={{
                                            p: 2,
                                            bgcolor: 'white',
                                            borderRadius: 2,
                                            boxShadow: 1,
                                            minWidth: 140,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center'
                                        }}>
                                            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                                                <ScaleIcon color="primary" />
                                                <Typography variant="subtitle1" fontWeight="bold">
                                                    {size}
                                                </Typography>
                                            </Stack>
                                            <Stack direction="column" spacing={1} sx={{ width: '100%' }}>
                                                <Stack direction="row" alignItems="center" spacing={1}>
                                                    <InventoryIcon color="secondary" />
                                                    <Typography variant="body1">
                                                        حجم العبوة: {volumes[0]}
                                                    </Typography>
                                                </Stack>
                                                <Stack direction="row" alignItems="center" spacing={1}>
                                                    <NumbersIcon color="secondary" />
                                                    <Typography variant="body1">
                                                        الوحدات لكل عبوة: {volumes[1]}
                                                    </Typography>
                                                </Stack>
                                            </Stack>
                                        </Box>
                                    ))}
                                </Stack>
                            </Box>

                            <Typography variant="h6" gutterBottom sx={{ fontWeight: '700', mb: 2 }}>
                                المتغيرات:
                            </Typography>
                            {product.variants?.map((variant, index) => (
                                <React.Fragment key={variant.id}>
                                    {index > 0 && <Divider sx={{ my: 3 }} />}
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
                                        {variant.attributes?.Color?.map((c, i) => (
                                            <Chip
                                                key={i}
                                                sx={{
                                                    bgcolor: (theme) => {
                                                        const baseColor = Color(c.toLowerCase());
                                                        if (baseColor.hue() >= 330 && baseColor.hue() <= 360) {
                                                            return baseColor
                                                                .lighten(0.1)
                                                                .saturate(0.8)
                                                                .mix(Color('#c2185b'), 0.2)
                                                                .hex();
                                                        }
                                                        return baseColor.lighten(0.25).saturate(0.2).hex();
                                                    },
                                                    color: '#fff',
                                                    fontWeight: '600',
                                                    borderRadius: 2,
                                                    border: '2px solid #000',
                                                    px: 2,
                                                    py: 0.5,
                                                    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                                                    textTransform: 'capitalize',
                                                    '&::before': {
                                                        content: '""',
                                                        position: 'absolute',
                                                        top: 0,
                                                        left: 0,
                                                        right: 0,
                                                        bottom: 0,
                                                        borderRadius: '6px',
                                                        boxShadow: 'inset 0 0 8px rgba(0,0,0,0.1)',
                                                    },
                                                    '& .MuiChip-label': {
                                                        position: 'relative',
                                                        textShadow: `
                                                            -1px -1px 0 #000,
                                                            1px -1px 0 #000,
                                                            -1px 1px 0 #000,
                                                            1px 1px 0 #000
                                                        `,
                                                        filter: 'contrast(1.1)'
                                                    }
                                                }}
                                                label={c}
                                                variant="filled"
                                            />
                                        ))}
                                        <Chip
                                            label={variant.attributes?.Size?.[0]}
                                            variant="outlined"
                                            sx={{ fontWeight: '600', borderRadius: 2, px: 2, py: 0.5 }}
                                        />
                                        <Chip
                                            label={variant.active ? "نشط" : "غير نشط"}
                                            variant="outlined"
                                            sx={{
                                                bgcolor: variant.active ? 'green' : 'grey.400',
                                                color: variant.active ? 'white' : 'text.primary',
                                                fontWeight: '600',
                                                borderRadius: 2,
                                                px: 2,
                                                py: 0.5,
                                            }}
                                        />
                                        <Typography variant="body1" sx={{ fontWeight: '700', ml: 'auto' }}>
                                            {formatPrice(parseInt(variant.price).toFixed(2))}
                                        </Typography>
                                    </Box>
                                </React.Fragment>
                            ))}
                        </Box>
                    )}
                </Grid>
            </Grid>
        </Box>
    );
};

export default ProductDetailsLayout;