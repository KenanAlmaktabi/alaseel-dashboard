import React, { createContext, useState } from 'react';
import { Snackbar, Alert } from '@mui/material';

export const SnackbarContext = createContext();

export const SnackbarProvider = ({ children }) => {
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
    multiline: false
  });

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({
      open: true,
      message: Array.isArray(message) ? message.join('\n') : message,
      severity,
      multiline: Array.isArray(message) || (typeof message === 'string' && message.includes('\n'))
    });
  };

  const handleClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  return (
      <SnackbarContext.Provider value={{ showSnackbar }}>
        {children}
        <Snackbar
            open={snackbar.open}
            autoHideDuration={6000}
            onClose={handleClose}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert
              onClose={handleClose}
              severity={snackbar.severity}
              sx={{
                width: '100%',
                whiteSpace: 'pre-line',
                alignItems: 'flex-start'
              }}
              variant="filled"
          >
            {snackbar.message.split('\n').map((line, i) => (
                <div key={i}>{line}</div>
            ))}
          </Alert>
        </Snackbar>
      </SnackbarContext.Provider>
  );
};