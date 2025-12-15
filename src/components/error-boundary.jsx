import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

class ChunkErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
   
    return { hasError: true, error };
  }

  handleRetry = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
    
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            textAlign: 'center',
            p: 3,
          }}
        >
          <Typography variant="h4" gutterBottom>
            Application Update Required
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            The application has been updated. Please refresh to get the latest version.
          </Typography>
          
          {this.state.error instanceof ChunkLoadError && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              (Error: Failed to load updated components)
            </Typography>
          )}
          
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={this.handleRetry}
          >
            Refresh Application
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}


class ChunkLoadError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ChunkLoadError';
  }
}

export default ChunkErrorBoundary;