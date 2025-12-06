import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  ButtonBase,
  Stack,
  Chip
} from '@mui/material';
import {
  Battery1Bar,
  Battery2Bar,
  Battery3Bar,
  Battery4Bar,
  Battery5Bar,
  Battery6Bar,
  BatteryFull
} from '@mui/icons-material';

const EnergySelector = ({ currentEnergy, onEnergyChange }) => {
  const energyLevels = [
    { value: 1, label: 'Rất thấp', color: '#f44336', description: 'Cần nghỉ ngơi' },
    { value: 2, label: 'Thấp', color: '#ff5722', description: 'Làm việc nhẹ nhàng' },
    { value: 3, label: 'Hơi thấp', color: '#ff9800', description: 'Tập trung hạn chế' },
    { value: 4, label: 'Trung bình thấp', color: '#ffc107', description: 'Làm việc bình thường' },
    { value: 5, label: 'Trung bình', color: '#ffeb3b', description: 'Năng lượng ổn' },
    { value: 6, label: 'Khá tốt', color: '#cddc39', description: 'Tập trung tốt' },
    { value: 7, label: 'Tốt', color: '#8bc34a', description: 'Sẵn sàng làm việc' },
    { value: 8, label: 'Rất tốt', color: '#4caf50', description: 'Năng suất cao' },
    { value: 9, label: 'Tuyệt vời', color: '#2e7d32', description: 'Đỉnh cao năng lượng' },
    { value: 10, label: 'Hoàn hảo', color: '#1b5e20', description: 'Siêu năng lượng' }
  ];
  const getEnergyIcon = (level) => {
    const icons = [
      Battery1Bar, Battery1Bar, Battery2Bar, Battery3Bar, 
      Battery4Bar, Battery5Bar, Battery6Bar, BatteryFull, BatteryFull, BatteryFull
    ];
    const IconComponent = icons[Math.min(level - 1, 9)] || Battery1Bar;
    return <IconComponent sx={{ fontSize: 24, color: energyLevels[level - 1]?.color }} />;
  } 
  const getEnergyBars = (level) => {
    return Array.from({ length: 10 }, (_, i) => (
      <Box
        key={i}
        sx={{
          width: 8,
          height: 16,
          bgcolor: i < level ? energyLevels[level - 1]?.color : 'grey.300',
          borderRadius: 1,
          mx: 0.2,
          transition: 'background-color 0.3s ease'
        }}
      />
    ));
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          ⚡ Chọn mức năng lượng hiện tại
        </Typography>
      
        <Box mb={3} p={2} bgcolor="grey.50" borderRadius={2}>
          <Box display="flex" alignItems="center" mb={1}>
            {getEnergyIcon(currentEnergy)}
            <Typography variant="h6" sx={{ ml: 1, fontWeight: 600 }}>
              {energyLevels[currentEnergy - 1]?.label}
            </Typography>
            <Chip 
              label={`${currentEnergy}/10`} 
              color={currentEnergy <= 3 ? 'error' : currentEnergy <= 6 ? 'warning' : 'success'}
              size="small"
              sx={{ ml: 1 }}
            />
          </Box>
      <Box display="flex" alignItems="center" mb={1}>
            {getEnergyBars(currentEnergy)}
          </Box>
          
          <Typography variant="body2" color="text.secondary">
            {energyLevels[currentEnergy - 1]?.description}
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Chọn mức năng lượng của bạn:
        </Typography>
        
        <Stack spacing={1}>
          {[
            [1, 2, 3, 4, 5],
            [6, 7, 8, 9, 10]
          ].map((row, rowIndex) => (
            <Box key={rowIndex} display="flex" gap={1}>
              {row.map((level) => (
                <ButtonBase
                  key={level}
                  onClick={() => onEnergyChange(level)}
                  sx={{
                    flex: 1,
                    p: 1,
                    border: currentEnergy === level ? 2 : 1,
                    borderColor: currentEnergy === level ? energyLevels[level - 1]?.color : 'grey.300',
                    borderRadius: 2,
                    bgcolor: currentEnergy === level ? `${energyLevels[level - 1]?.color}20` : 'transparent',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      bgcolor: `${energyLevels[level - 1]?.color}15`,
                      borderColor: energyLevels[level - 1]?.color,
                    }
                  }}
                >
                  <Box display="flex" flexDirection="column" alignItems="center">
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        color: energyLevels[level - 1]?.color,
                        fontWeight: currentEnergy === level ? 700 : 500
                      }}
                    >
                      {level}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {energyLevels[level - 1]?.label.split(' ')[0]}
                    </Typography>
                  </Box>
                </ButtonBase>
              ))}
            </Box>
          ))}
        </Stack>


        <Box mt={2}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Presets nhanh:
          </Typography>
          <Stack direction="row" spacing={1}>
            <Chip
              label="😴 Mệt mỏi (2)"
              variant={currentEnergy === 2 ? "filled" : "outlined"}
              color="error"
              size="small"
              onClick={() => onEnergyChange(2)}
              clickable
            />
            <Chip
              label="😐 Bình thường (5)"
              variant={currentEnergy === 5 ? "filled" : "outlined"}
              color="warning"
              size="small"
              onClick={() => onEnergyChange(5)}
              clickable
            />
            <Chip
              label="⚡ Năng động (8)"
              variant={currentEnergy === 8 ? "filled" : "outlined"}
              color="success"
              size="small"
              onClick={() => onEnergyChange(8)}
              clickable
            />
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
};

export default EnergySelector;