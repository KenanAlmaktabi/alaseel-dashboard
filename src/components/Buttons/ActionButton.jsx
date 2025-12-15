import React from 'react';
import { Button } from '@mui/material';

export const ActionButton = ({
                                 icon,
                                 label,
                                 onClick,
                                 color = 'primary',
                                 disabled = false,
                                 href
                             }) => {
    return (
        <Button
          
            variant="outlined"
            startIcon={icon}
            onClick={onClick}
            disabled={disabled}
            href={href}
            sx={{
                justifyContent: 'flex-start',
                alignItems: 'center',
                borderRadius: '12px',
                padding: '10px 16px',
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.95rem',
                borderColor: `${color}.main`,
                color: `${color}.main`,
                backgroundColor: 'transparent',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: (theme) => `0 4px 12px -2px ${theme.palette[color].main}40`,
                    backgroundColor: `${color}.main`,
                    color: 'white',
                    borderColor: `${color}.dark`,
                },
                '&.Mui-focusVisible': {
                    outline: `2px solid ${color === 'primary' ? '#005b9f' : `${color}.dark`}`,
                    outlineOffset: 2,
                },
                '&.Mui-disabled': {
                    borderColor: 'grey.300',
                    color: 'grey.500',
                    backgroundColor: 'transparent',
                    transform: 'none',
                    boxShadow: 'none',
                },

                '&:active': {
                    transform: 'translateY(0)',
                },

                minWidth: { xs: '120px', sm: '140px' },
                height: '48px',

              
                '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    borderRadius: '12px',
                    opacity: 0,
                    transition: 'opacity 0.3s ease',
                    background: (theme) =>
                        `radial-gradient(circle at center, ${theme.palette[color].main}30, transparent 70%)`,
                },
                '&:hover::after': {
                    opacity: 0.2,
                }
            }}
        >
            {label}
        </Button>
    );
};