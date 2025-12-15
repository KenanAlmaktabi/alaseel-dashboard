import {IMAGE_URL} from "../../config/server_config";
import {CardMedia} from "@mui/material";
import React from "react";

const ImageAvatar = ({image, name}) => {
    return (
        <>
            <CardMedia
                component="img"
                width="70"
                height="70"
                alt={`${name} image`}
                src={`${IMAGE_URL}/${image}`}
                sx={{
                    borderRadius: '50%',
                    width: { xs: '100%', sm: 70 },
                    height: { xs: 'auto', sm: 70 },
                    objectFit: 'cover',
                    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.4)',
                    border: '2px solid #333', 
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                        transform: 'scale(1.05)',
                        boxShadow: '0 6px 12px rgba(0, 0, 0, 0.6)',
                    },
                }}
            />
        </>
    )
}

export default ImageAvatar;
