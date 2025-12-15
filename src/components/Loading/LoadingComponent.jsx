import {CircularProgress} from "@mui/material";
import React from "react";

export const LoadingComponent = () => {
    return (
        <>
            <div style={{
                position: 'fixed',
                top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.7)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: '20px',
                zIndex: 9999,
            }}>
                <CircularProgress size={60} />
            </div>
        </>
    )
}