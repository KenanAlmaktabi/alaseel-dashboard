import React from 'react';
import ImageList from '@mui/material/ImageList';
import ImageListItem from '@mui/material/ImageListItem';
import ImageListItemBar from '@mui/material/ImageListItemBar';
import IOSSwitch from '../Buttons/IOSSwitch';
import { Box, IconButton } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {IMAGE_URL} from "../../config/server_config";

const TitlebarImageList = ({ sliders, onToggleStatus, onDelete }) => {
    return (
        <ImageList
            sx={{
                width: '100%',
                display: 'grid',
                gap: 3,
                mt: 3,
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                '&::-webkit-scrollbar': { display: 'none' },
                '-ms-overflow-style': 'none',
                'scrollbar-width': 'none',
            }}
            cols={3}
        >
            {sliders.map((slider) => (
                <ImageListItem
                    key={slider.id}
                    sx={{
                        width: '100%',
                        minWidth: 280,
                        borderRadius: 2,
                        overflow: 'hidden',
                        boxShadow: 3,
                        bgcolor: '#fff',
                    }}
                >
                    <img
                        src={`${IMAGE_URL}/${slider.image}`}
                        alt={`Slider ${slider.id}`}
                        loading="lazy"
                        style={{ width: '100%', height: '250px', objectFit: 'cover' }}
                    />
                    <ImageListItemBar
                       
                        sx={{
                            background:
                                'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.5) 70%, rgba(0,0,0,0) 100%)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            px: 1,
                        }}
                        actionIcon={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 ,mb:1}}>
                                <IOSSwitch
                                    checked={slider.status}
                                    onChange={() => onToggleStatus(slider)}
                                    inputProps={{ 'aria-label': `Toggle status for slider ${slider.id}` }}
                                />
                                <Box sx={{ color: 'white', fontWeight: 'bold', fontSize: 14 }}>
                                    {slider.status ? 'Active' : 'Inactive'}
                                </Box>
                                <IconButton
                                    aria-label={`Delete slider ${slider.id}`}
                                    onClick={() => onDelete(slider)}
                                    sx={{ color: '#f52323' ,bgcolor:"white" }}
                                    size="small"
                                >
                                    <DeleteOutlineIcon />
                                </IconButton>
                            </Box>
                        }
                        position="bottom"
                    />
                </ImageListItem>
            ))}
        </ImageList>
    );
};

export default TitlebarImageList;