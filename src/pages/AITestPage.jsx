import React from 'react';
import { Box, Typography, Stack } from '@mui/material';
import PsychologyIcon from '@mui/icons-material/Psychology';
import AITestPanel from '../components/AITestPanel';
import ErrorBoundary from '../components/ErrorBoundary';

export default function AITestPage() {
  return (
    <Box sx={{maxWidth: '100vw'}}>

      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
          <PsychologyIcon sx={{ fontSize: 40, color: 'primary.main' }} />
          <Box>
            <Typography variant="h4" fontWeight={700} color="primary.main">
              AI Panel
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Tính năng AI gợi ý công việc
            </Typography>
          </Box>
        </Stack>
      </Box>

      <ErrorBoundary>
        <AITestPanel currentEnergy={5} />
      </ErrorBoundary>
    </Box>
  );
}