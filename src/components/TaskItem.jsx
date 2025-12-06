import React, { useState } from 'react';
import { 
  Card, CardContent, Typography, Chip, Box, Stack, IconButton, 
  Avatar, Menu, MenuItem, ListItemIcon, ListItemText, Tooltip, Paper
} from '@mui/material';
import { 
  MoreVert as MoreVertIcon,
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as RadioButtonUncheckedIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  BatteryFull as BatteryIcon,
  Schedule as ScheduleIcon,
  Flag as FlagIcon,
  AutoAwesome as AIIcon
} from '@mui/icons-material';
import { useTaskContext } from '../contexts/TaskContext';
import { formatDate } from '../utils/dateUtils';
import { format, isToday, isPast } from 'date-fns';

export default function TaskItem({ task, onEdit, index }) {
  const { toggleTaskCompletion, deleteTask, enhanceTaskWithAI, ENERGY_LEVELS, TASK_TYPES } = useTaskContext();
  const [anchorEl, setAnchorEl] = useState(null);
  const [isEnhancing, setIsEnhancing] = useState(false);

  const taskType = TASK_TYPES[task.type] || TASK_TYPES.ROUTINE;
  const energyConfig = ENERGY_LEVELS[task.energyRequired?.toUpperCase()] || ENERGY_LEVELS.MEDIUM;
  const isCompleted = task.status === 'completed';
  const isOverdue = task.status === 'pending' && isPast(new Date(task.dueDate));
  const isDueToday = isToday(new Date(task.dueDate));

  const priorityConfig = {
    low: { label: 'Thấp', color: '#4CAF50' },
    medium: { label: 'Trung bình', color: '#FF9800' },
    high: { label: 'Cao', color: '#f44336' }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleComplete = () => {
    toggleTaskCompletion(task.id);
    handleMenuClose();
  };

  const handleDelete = () => {
    if (window.confirm('Bạn có chắc muốn xóa nhiệm vụ này?')) {
      deleteTask(task.id);
    }
    handleMenuClose();
  };

  const handleEnhanceWithAI = async () => {
    setIsEnhancing(true);
    try {
      await enhanceTaskWithAI(task.id);
    } finally {
      setIsEnhancing(false);
    }
    handleMenuClose();
  };

  const handleEdit = () => {
    onEdit(task);
    handleMenuClose();
  };

  const getCardStyle = () => {
    let borderColor = 'divider';
    let bgcolor = 'background.paper';
    
    if (isCompleted) {
      borderColor = '#4CAF50';
      bgcolor = '#f8fff8';
    } else if (isOverdue) {
      borderColor = '#f44336';
      bgcolor = '#fff5f5';
    } else if (isDueToday) {
      borderColor = '#FF9800';
      bgcolor = '#fff8e1';
    }
    
    return {
      border: `2px solid`,
      borderColor,
      bgcolor,
      borderRadius: 2,
      transition: 'all 0.3s ease',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: 3,
        borderColor: isCompleted ? '#4CAF50' : 'primary.main'
      },
      opacity: isCompleted ? 0.8 : 1
    };
  };

  return (
    <Card sx={getCardStyle()}>
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={2}>
          {/* Header */}
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
            <Box sx={{ flex: 1, mr: 2 }}>
              <Typography 
                variant="h6" 
                fontWeight={600}
                sx={{ 
                  textDecoration: isCompleted ? 'line-through' : 'none',
                  color: isCompleted ? 'text.secondary' : 'text.primary'
                }}
              >
                {task.title}
              </Typography>
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                {task.description}
              </Typography>
            </Box>

            <Stack direction="row" alignItems="center" spacing={1}>
              <Tooltip title={isCompleted ? 'Đánh dấu chưa hoàn thành' : 'Đánh dấu hoàn thành'}>
                <IconButton
                  onClick={handleComplete}
                  color={isCompleted ? 'success' : 'default'}
                  size="small"
                >
                  {isCompleted ? <CheckCircleIcon /> : <RadioButtonUncheckedIcon />}
                </IconButton>
              </Tooltip>

              {/* Menu */}
              <IconButton onClick={handleMenuOpen} size="small">
                <MoreVertIcon />
              </IconButton>
            </Stack>
          </Stack>


          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
            {/* Task Type */}
            <Chip
              icon={<span style={{ fontSize: '14px' }}>{taskType.icon}</span>}
              label={taskType.label}
              size="small"
              variant="outlined"
            />

            {/* Energy Level */}
            <Chip
              icon={<BatteryIcon />}
              label={energyConfig.label}
              size="small"
              sx={{ 
                bgcolor: energyConfig.color + '20',
                color: energyConfig.color,
                borderColor: energyConfig.color
              }}
            />

            {/* Priority */}
            <Chip
              icon={<FlagIcon />}
              label={priorityConfig[task.priority]?.label}
              size="small"
              sx={{ 
                bgcolor: priorityConfig[task.priority]?.color + '20',
                color: priorityConfig[task.priority]?.color,
                borderColor: priorityConfig[task.priority]?.color
              }}
            />

            {/* AI Enhanced */}
            {task.aiEnhanced && (
              <Chip
                icon={<AIIcon />}
                label="AI Enhanced"
                size="small"
                color="secondary"
              />
            )}

            {/* Due Date Status */}
            {isOverdue && (
              <Chip
                label="Quá hạn"
                size="small"
                color="error"
                icon={<ScheduleIcon />}
              />
            )}
            {isDueToday && !isCompleted && (
              <Chip
                label="Hôm nay"
                size="small"
                color="warning"
                icon={<ScheduleIcon />}
              />
            )}
          </Stack>

          {/* Task details */}
          <Box>
            <Stack direction="row" alignItems="center" spacing={3} flexWrap="wrap">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <ScheduleIcon fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">
                  Hạn: {format(new Date(task.dueDate), 'dd/MM/yyyy')}
                </Typography>
              </Box>

              {task.estimatedDuration && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <ScheduleIcon fontSize="small" color="action" />
                  <Typography variant="caption" color="text.secondary">
                    ~{task.estimatedDuration} phút
                  </Typography>
                </Box>
              )}

              {task.completedAt && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <CheckCircleIcon fontSize="small" color="success" />
                  <Typography variant="caption" color="text.secondary">
                    Hoàn thành: {format(new Date(task.completedAt), 'dd/MM HH:mm')}
                  </Typography>
                </Box>
              )}
            </Stack>
          </Box>

          {/* AI Suggestions */}
          {task.suggestedBreakdown && (
            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'primary.50' }}>
              <Typography variant="caption" fontWeight={600} display="block" mb={1}>
                <AIIcon fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle' }} />
                Gợi ý từ AI:
              </Typography>
              {task.suggestedBreakdown.slice(0, 2).map((step, i) => (
                <Typography key={i} variant="caption" color="text.secondary" display="block">
                  {i + 1}. {step}
                </Typography>
              ))}
            </Paper>
          )}
        </Stack>

        {/* Context Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem onClick={handleEdit}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Chỉnh sửa</ListItemText>
          </MenuItem>
          
          <MenuItem onClick={handleComplete}>
            <ListItemIcon>
              {isCompleted ? <RadioButtonUncheckedIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />}
            </ListItemIcon>
            <ListItemText>{isCompleted ? 'Đánh dấu chưa hoàn thành' : 'Đánh dấu hoàn thành'}</ListItemText>
          </MenuItem>

          {!task.aiEnhanced && (
            <MenuItem onClick={handleEnhanceWithAI} disabled={isEnhancing}>
              <ListItemIcon>
                <AIIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>{isEnhancing ? 'Đang tối ưu...' : 'Tối ưu với AI'}</ListItemText>
            </MenuItem>
          )}

          <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>Xóa</ListItemText>
          </MenuItem>
        </Menu>
      </CardContent>
    </Card>
  );
}
