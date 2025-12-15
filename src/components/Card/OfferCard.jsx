import React from 'react';
import {
    Card,
    CardHeader,
    CardMedia,
    CardContent,
    Typography,
    Chip,
    Box,
    Divider
} from '@mui/material';
import IOSSwitch from '../Buttons/IOSSwitch';
import { motion } from 'framer-motion';
import image1 from '../Assets/AddUsers/sales_rep.png';
import {IMAGE_URL} from "../../config/server_config";



const OfferCard = ({ offer, onStatusChange, onEdit, onDelete }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            whileHover={{ scale: 1.02 }}
        >
            <Card sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                overflow: 'hidden',
                position: 'relative',
                color: 'white',
                width:330
            }}>
                <Box sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 0,
                    '::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '20%',
                        background: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.1), transparent)',
                        backdropFilter: 'blur(6px)',
                        zIndex: 1
                    },
                    '&::after': {
                        content: '""',
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '23%',
                        background: 'linear-gradient(to top, rgba(232, 210, 210, 0.15), transparent)',
                        backdropFilter: 'blur(6px)',
                        zIndex: 1
                    }
                }}>
                    <CardMedia
                        component="img"
                        image={offer.image ?`${IMAGE_URL}/${offer.image}`:image1}
                        alt={offer.name}
                        sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            position: 'absolute'
                        }}
                    />
                </Box>

                <Box sx={{ position: 'relative', zIndex: 2, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <CardHeader
                        title={
                            <Typography
                                variant="h6"
                                sx={{
                                    fontSize:14,
                                    fontWeight:"600",
                                    textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                                    color:'black'
                                }}
                            >
                                {offer.name}
                            </Typography>
                        }
                        subheader={
                            <Chip
                                label={offer.type}
                                size="small"
                                color={offer.type === 'discount' ? 'primary' : 'secondary'}
                                sx={{
                                    mt: 1,
                                    textShadow: '0 1px 2px rgba(0,0,0,0.5)'
                                }}
                            />
                        }
                        action={
                            <IOSSwitch
                                checked={offer.status === 1}
                                onChange={(e) => onStatusChange(offer)}
                                sx={{
                                    '& .MuiSwitch-thumb': {
                                        color: 'white'
                                    }
                                }}
                            />
                        }
                        sx={{
                            pb: 0,
                        }}
                    />

                    <CardContent sx={{ flexGrow: 1  , mt:20 ,color:'black'}}>

                        <Divider sx={{ my: 1, bgcolor: 'rgba(255,255,255,0.3)' }} />

                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                            <Typography variant="body2" sx={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                                <strong>Start:</strong> {new Date(offer.start_date).toLocaleDateString()}
                            </Typography>
                            <Typography variant="body2" sx={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                                <strong>End:</strong> {new Date(offer.end_date).toLocaleDateString()}
                            </Typography>
                        </Box>

                        {offer.type === 'discount' && (
                            <Typography variant="body2" sx={{ mt: 1, textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                                <strong>Discount:</strong> {offer.discount}%
                            </Typography>
                        )}

                        {offer.type === 'package' && (
                            <Typography variant="body2" sx={{ mt: 1, textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                                <strong>Price:</strong> ${offer.fixed_price}
                            </Typography>
                        )}
                    </CardContent>


                </Box>
            </Card>
        </motion.div>
    );
};

export default OfferCard;