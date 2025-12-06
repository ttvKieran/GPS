import React from 'react';
import { Alert, AlertTitle, Box, Button, Typography } from '@mui/material';
import { ErrorOutline, Refresh } from '@mui/icons-material';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Alert 
          severity="error" 
          sx={{ 
            mb: 2,
            '& .MuiAlert-message': { width: '100%' }
          }}
        >
          <Box display="flex" alignItems="center" gap={1} mb={1}>
            <ErrorOutline />
            <AlertTitle>Đã xảy ra lỗi</AlertTitle>
          </Box>
          
          <Typography variant="body2" color="textSecondary" mb={2}>
            Component không thể hiển thị do lỗi kỹ thuật. Vui lòng thử lại.
          </Typography>
          
          {import.meta.env.DEV && (
            <Box 
              component="pre" 
              sx={{ 
                bgcolor: 'background.paper', 
                p: 1, 
                borderRadius: 1, 
                fontSize: '0.75rem',
                overflow: 'auto',
                maxHeight: 100,
                mb: 2
              }}
            >
              {this.state.error?.message}
            </Box>
          )}
          
          <Button
            variant="outlined"
            size="small"
            startIcon={<Refresh />}
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Thử lại
          </Button>
        </Alert>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
