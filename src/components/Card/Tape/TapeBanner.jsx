import { Box } from '@mui/material';
import { useEffect, useState } from 'react';

export const TapeBanner = ({ offer, isVisible = true }) => {
    const [bannerConfig, setBannerConfig] = useState({
        text: '',
        color: '',
    });

    useEffect(() => {
        if (!offer) return;

        const now = new Date();
        const startDate = new Date(offer.start_date);
        const endDate = new Date(offer.end_date);
        const isExpired = endDate < now;
        const isUpcoming = startDate > now;

        if (isExpired) {
            setBannerConfig({
                text: 'EXPIRED',
                color: 'grey.500',
            });
        } else if (isUpcoming) {
            setBannerConfig({
                text: 'COMING SOON',
                color: 'blue.500',
            });
        } else if (offer.type === 'discount') {
            setBannerConfig({
                text: `DISCOUNT ${offer.discount}%`,
                color: 'success.main',
            });
        } else if (offer.type === 'package') {
            setBannerConfig({
                text: 'PACKAGE DEAL',
                color: 'secondary.main',
            });
        }
    }, [offer]);

    if (!isVisible || !offer) return null;

    return (
        <Box
            sx={{
                width: '100%',
                py: 1,
                px: 2,
                color: 'white',
                textAlign: 'center',
                fontWeight: 'bold',
                fontSize: { xs: '0.875rem', sm: '1rem' },
                borderRadius: '4px 4px 0 0',
                boxShadow: 1,
                bgcolor: bannerConfig.color,
                animation: 'pulse 2s infinite',
                '@keyframes pulse': {
                    '0%': { opacity: 1 },
                    '50%': { opacity: 0.7 },
                    '100%': { opacity: 1 },
                },
            }}
        >
            {bannerConfig.text}
        </Box>
    );
};