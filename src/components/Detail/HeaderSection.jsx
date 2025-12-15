import React from 'react';
import {Typography, Box , IconButton} from "@mui/material";
import {ArrowBack} from "@mui/icons-material";

export const HeaderSection = ({ title, subtitle, onBack }) => {
    return (
        <Box sx={{
            mb: 4,
            display: 'flex',
        
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2
        }}>
            <IconButton onClick={onBack} title="Go back">
                <ArrowBack />
            </IconButton>
            <Box>
                <Typography variant="h4" sx={{
                    fontWeight: 600,
                    mb: 1,
                    color: 'primary.dark',
                    background: 'linear-gradient(45deg, #1976d2 30%, #2196f3 90%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'inline-block'
                }}>
                    {title}
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                    {subtitle}
                </Typography>
            </Box>

        </Box>
    );
};