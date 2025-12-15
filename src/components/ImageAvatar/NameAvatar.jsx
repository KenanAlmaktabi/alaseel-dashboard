import React from 'react'
import {Avatar} from "@mui/material";

export const NameAvatar = ({ name }) => {
    return (
        <Avatar
            sx={{
                width: 80,
                height: 80,
                bgcolor: 'primary.main',
                fontSize: 32,
                fontWeight: 'bold',
                boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)'
            }}
        >
            {name.charAt(0).toUpperCase()}
        </Avatar>
    );
};