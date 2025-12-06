import React from 'react';
import { 
  Box, 
  Typography, 
  Avatar, 
  Stack,
  Fade
} from '@mui/material';
import BatteryFullIcon from '@mui/icons-material/BatteryFull';
import EnhancedEnergyDashboard from '../components/EnhancedEnergyDashboard';
import ErrorBoundary from '../components/ErrorBoundary';

export default function EnergyManagement() {
  return (
    <Box>
      <Fade in={true} timeout={800}>
        <Box sx={{ mb: 4 }}>
          <Stack direction="row" alignItems="center" spacing={2} mb={2}>
            <Avatar sx={{ bgcolor: 'success.main', width: 48, height: 48 }}>
              <BatteryFullIcon />
            </Avatar>
            <Box>
              <Typography variant="h4" fontWeight={800} sx={{
                background: 'linear-gradient(135deg, #2e7d32 0%, #4caf50 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                Quản lý năng lượng
              </Typography>
              <Typography variant="body1" color="text.secondary" fontWeight={500}>
                Theo dõi và tối ưu hóa năng lượng làm việc của bạn
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Fade>

      {/* Energy Management */}
      <ErrorBoundary>
        <EnhancedEnergyDashboard />
      </ErrorBoundary>
    </Box>
  );
}