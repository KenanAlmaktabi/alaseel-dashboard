import React from 'react'
import {Button, Card, CardActions, CardContent, CardMedia, Typography} from "@mui/material";
import StatusChip from "../Chip/StatusChip";
import {IMAGE_URL} from "../../config/server_config";

export default function CustomCard({ product ,viewDetails }) {
    return (
        <Card
            sx={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                borderRadius: 4,
                boxShadow: 3,
                transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
                '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: 6
                }
            }}
        >
            <CardMedia
                component="img"
                height="180"
                image={product.image ? `${IMAGE_URL}/${product.image}` : '/placeholder.jpg'}
                alt={product.name}
                sx={{ objectFit: 'cover' }}
            />
            <CardContent sx={{ flexGrow: 1 }}>
                <Typography gutterBottom variant="h6" component="div" fontWeight={600}>
                    {product.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                    Barcode: {product.barcode}
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph noWrap>
                    {product.description}
                </Typography>
                <StatusChip status={product.status} />
            </CardContent>
            <CardActions sx={{ p: 2 }}>
                <Button
                    onClick={() => viewDetails(product)}
                    variant="contained"
                    sx={{
                        bgcolor: '#425565', 
                        color: 'white',
                        fontWeight: 600,
                        borderRadius: '12px',
                        paddingX: 2,
                       
                        fontSize: '0.79rem',
                        textTransform: 'none',
                        boxShadow: '0px 4px 10px rgba(206, 147, 216, 0.3)',
                        transition: 'all 0.3s ease-in-out',
                        '&:hover': {
                            bgcolor: '#092757', 
                            boxShadow: '0px 6px 15px rgba(206, 147, 216, 0.4)',
                            transform: 'translateY(-2px)'
                        },
                        '&:active': {
                            transform: 'translateY(0px)'
                        }
                    }}
                >
                    View Details
                </Button>
            </CardActions>
        </Card>
    );
}