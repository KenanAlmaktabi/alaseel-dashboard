import React from 'react'
import {Box,Typography} from "@mui/material";
import { useTheme } from '@mui/material/styles';

export const DetailItem = ({ icon, label, value, color = 'primary', children }) => {
    const theme = useTheme(); 
    const iconColor = color === 'primary' ? theme.palette.primary.main : theme.palette[color].main;

    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
            {React.cloneElement(icon, { sx: { color: iconColor, mt: 0.5 } })}
            <Box>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
                    {label}
                </Typography>
                {value ? <Typography variant="body1">{value}</Typography> : children}
            </Box>
        </Box>
    );
};