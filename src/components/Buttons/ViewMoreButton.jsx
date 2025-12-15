import {Button} from "@mui/material";
import React from "react";

const ViewMoreButton = ({title , handleFun , row}) => {
    return (
        <>
            <Button
                variant="outlined"
                onClick={() => handleFun(row)}
                sx={{
                    borderRadius: '20px',
                    textTransform: 'none',
                    fontWeight: '600',
                    paddingX: 3,
                    paddingY: 1,
                    borderColor: '#1976d2',
                    color: '#1976d2',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 2px 5px rgba(25, 118, 210, 0.2)',
                    '&:hover': {
                        backgroundColor: '#1976d2',
                        color: '#fff',
                        borderColor: '#1976d2',
                        boxShadow: '0 4px 12px rgba(25, 118, 210, 0.4)',
                    },
                }}
            >
                {title}
            </Button>
        </>
    )
}

export default ViewMoreButton;