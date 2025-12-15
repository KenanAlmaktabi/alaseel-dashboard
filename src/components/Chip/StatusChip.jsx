import React from 'react'
import {Box} from "@mui/system";

export default function StatusChip({ status }) {
    const bgColor = status  ? '#e8f5e9' : '#ffebee';
    const textColor = status  ? '#2e7d32' : '#c62828';

    return (
        <Box
            component="span"
            sx={{
                display: 'inline-block',
                px: 1.5,
                py: 0.5,
                borderRadius: 16,
                fontSize: '0.75rem',
                fontWeight: 600,
                bgcolor: bgColor,
                color: textColor
            }}
        >
            {status?'Active' : 'Inactive'}
        </Box>
    );
}