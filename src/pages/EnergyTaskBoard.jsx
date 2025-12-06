import React, { useState, useMemo } from 'react';
import { 
  Box, Typography, Grid, Paper, Stack, Chip, Avatar, 
  LinearProgress, Card, CardContent, IconButton, Fade, 
  Zoom, Tooltip, useTheme, alpha, Collapse, Button
} from '@mui/material';
import { 
  BatteryFull as HighEnergyIcon,
  Battery60 as MediumEnergyIcon,
  Battery20 as LowEnergyIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  CheckCircle as CheckIcon,
  RadioButtonUnchecked as UncheckedIcon,
  TrendingUp as TrendingUpIcon,
  Bolt as BoltIcon,
  Psychology as AIIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import { useTaskContext } from '../contexts/TaskContext';
import { format, isToday, isPast } from 'date-fns';
import TaskForm from '../components/TaskForm';

const EnergyLevelCard = ({ level, tasks, currentEnergy, onToggleTask, onEditTask }) => {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(true);
  
  const energyConfigs = {
    HIGH: {
      label: 'Năng lượng cao',
      range: '7-10',
      icon: <HighEnergyIcon />,
      color: '#4CAF50',
      gradient: 'linear-gradient(135deg, #4CAF50 0%, #81C784 100%)',
      description: 'Tasks phức tạp, sáng tạo',
      bgPattern: `radial-gradient(circle at 20% 50%, ${alpha('#4CAF50', 0.1)} 0%, transparent 50%),
                  radial-gradient(circle at 80% 20%, ${alpha('#4CAF50', 0.08)} 0%, transparent 50%)`,
    },
    MEDIUM: {
      label: 'Năng lượng trung bình', 
      range: '4-6',
      icon: <MediumEnergyIcon />,
      color: '#FF9800',
      gradient: 'linear-gradient(135deg, #FF9800 0%, #FFB74D 100%)',
      description: 'Tasks thường ngày, ổn định',
      bgPattern: `radial-gradient(circle at 30% 40%, ${alpha('#FF9800', 0.1)} 0%, transparent 50%),
                  radial-gradient(circle at 70% 70%, ${alpha('#FF9800', 0.08)} 0%, transparent 50%)`,
    },
    LOW: {
      label: 'Năng lượng thấp',
      range: '1-3', 
      icon: <LowEnergyIcon />,
      color: '#2196F3',
      gradient: 'linear-gradient(135deg, #2196F3 0%, #64B5F6 100%)',
      description: 'Tasks đơn giản, dễ dàng',
      bgPattern: `radial-gradient(circle at 40% 30%, ${alpha('#2196F3', 0.1)} 0%, transparent 50%),
                  radial-gradient(circle at 60% 80%, ${alpha('#2196F3', 0.08)} 0%, transparent 50%)`,
    }
  };

  const config = energyConfigs[level];
  const isCurrentLevel = currentEnergy >= (level === 'HIGH' ? 7 : level === 'MEDIUM' ? 4 : 1) &&
                         currentEnergy <= (level === 'HIGH' ? 10 : level === 'MEDIUM' ? 6 : 3);
  
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  
  return (
    <Zoom in timeout={800}>
      <Card 
        sx={{ 
          height: 'fit-content',
          background: config.bgPattern,
          border: isCurrentLevel ? `3px solid ${config.color}` : `1px solid ${alpha(config.color, 0.3)}`,
          borderRadius: 3,
          overflow: 'hidden',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isCurrentLevel ? 'scale(1.02)' : 'scale(1)',
          boxShadow: isCurrentLevel ? 
            `0 8px 32px ${alpha(config.color, 0.3)}` : 
            `0 2px 12px ${alpha('#000', 0.1)}`,
          '&:hover': {
            transform: isCurrentLevel ? 'scale(1.03)' : 'scale(1.01)',
            boxShadow: `0 12px 40px ${alpha(config.color, 0.2)}`
          }
          , width: '100%'
        }}
      >
        {/* Header    */}
        <Box 
          sx={{ 
            background: config.gradient,
            p: 2.5,
            color: '#ffffff',
            position: 'relative',
            overflow: 'hidden',
            width: '100%'
          }}
        >
          {isCurrentLevel && (
            <Box
              sx={{
                position: 'absolute',
                top: -2,
                right: -2,
                width: 24,
                height: 24,
                borderRadius: '50%',
                bgcolor: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                animation: 'pulse 2s infinite'
              }}
            >
              <BoltIcon sx={{ fontSize: 14, color: config.color }} />
            </Box>
          )}
          
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1} >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Avatar sx={{ bgcolor: alpha('#ffffff', 0.2), color: '#ffffff', width: 48, height: 48 }}>
                {config.icon}
              </Avatar>
              <Box>
                <Typography variant="h6" fontWeight={700} sx={{ textShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
                  {config.label}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.9 }}>
                  Mức {config.range} • {config.description}
                </Typography>
              </Box>
            </Stack>
            
            <IconButton 
              onClick={() => setExpanded(!expanded)}
              sx={{ color: '#ffffff' }}
            >
              {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </IconButton>
          </Stack>

          {/* Progress bar */}
          <Box sx={{ mt: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Tiến độ: {completedTasks}/{totalTasks}
              </Typography>
              <Typography variant="body2" fontWeight={600} sx={{ opacity: 0.9 }}>
                {completionRate.toFixed(0)}%
              </Typography>
            </Stack>
            <LinearProgress 
              variant="determinate" 
              value={completionRate}
              sx={{
                height: 6,
                borderRadius: 3,
                bgcolor: alpha('#ffffff', 0.3),
                '& .MuiLinearProgress-bar': {
                  bgcolor: '#ffffff',
                  borderRadius: 3
                }
              }}
            />
          </Box>

          {isCurrentLevel && (
            <Chip
              label="Mức năng lượng hiện tại"
              size="small"
              sx={{
                mt: 1.5,
                bgcolor: alpha('#ffffff', 0.2),
                color: '#ffffff',
                fontWeight: 600,
                '& .MuiChip-icon': { color: '#ffffff' }
              }}
              icon={<BoltIcon />}
            />
          )}
        </Box>

        {/* Tasks List */}
        <Collapse in={expanded}>
          <CardContent sx={{ p: 0, width: '100%' }}>
            {tasks.length === 0 ? (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Chưa có nhiệm vụ nào ở mức năng lượng này
                </Typography>
              </Box>
            ) : (
              <Stack spacing={0} sx={{p: 2}}>
                {tasks.map((task, index) => (
                  <EnergyTaskItem 
                    key={task.id}
                    task={task}
                    energyColor={config.color}
                    onToggle={() => onToggleTask(task.id)}
                    onEdit={() => onEditTask(task)}
                    delay={index * 100}
                  />
                ))}
              </Stack>
            )}
          </CardContent>
        </Collapse>
      </Card>
    </Zoom>
  );
};

const EnergyTaskItem = ({ task, energyColor, onToggle, onEdit, delay }) => {
  const theme = useTheme();
  const isCompleted = task.status === 'completed';
  const isOverdue = task.status === 'pending' && isPast(new Date(task.dueDate));
  const isDueToday = isToday(new Date(task.dueDate));

  return (
    <Fade in timeout={600} style={{ transitionDelay: `${delay}ms` }}>
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mt: 1,
          borderLeft: `4px solid ${isCompleted ? '#4CAF50' : energyColor}`,
          borderBottom: `1px solid ${alpha('#000', 0.05)}`,
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          bgcolor: isCompleted ? alpha('#4CAF50', 0.05) : 
                   isOverdue ? alpha('#f44336', 0.05) :
                   isDueToday ? alpha('#FF9800', 0.05) : '#ffffff',
          '&:hover': {
            bgcolor: alpha(energyColor, 0.08),
            transform: 'translateX(4px)',
            boxShadow: `4px 0 12px ${alpha(energyColor, 0.15)}`
          }
        }}
        onClick={onEdit}
      >
        <Stack direction="row" alignItems="center" spacing={2}>
          <Tooltip title={isCompleted ? 'Đánh dấu chưa hoàn thành' : 'Đánh dấu hoàn thành'}>
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
              size="small"
              sx={{ 
                color: isCompleted ? '#4CAF50' : alpha('#000', 0.4),
                '&:hover': { 
                  bgcolor: alpha(isCompleted ? '#4CAF50' : energyColor, 0.1) 
                }
              }}
            >
              {isCompleted ? <CheckIcon /> : <UncheckedIcon />}
            </IconButton>
          </Tooltip>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography 
              variant="subtitle2" 
              fontWeight={600}
              sx={{ 
                textDecoration: isCompleted ? 'line-through' : 'none',
                opacity: isCompleted ? 0.7 : 1,
                color: isOverdue && !isCompleted ? '#f44336' : 'text.primary'
              }}
            >
              {task.title}
            </Typography>
            
            {task.description && (
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{ 
                  mt: 0.5,
                  opacity: isCompleted ? 0.6 : 0.8,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {task.description}
              </Typography>
            )}

            <Stack direction="row" alignItems="center" spacing={1} mt={1}>
              <Chip 
                label={format(new Date(task.dueDate), 'dd/MM')}
                size="small"
                color={isDueToday ? 'warning' : isOverdue && !isCompleted ? 'error' : 'default'}
                variant="outlined"
                sx={{ fontSize: '0.7rem', height: 20 }}
              />
              
              {task.aiEnhanced && (
                <Chip
                  icon={<AIIcon sx={{ fontSize: 12 }} />}
                  label="AI"
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ fontSize: '0.65rem', height: 20 }}
                />
              )}

              {isCompleted && task.completedAt && (
                <Typography variant="caption" color="success.main" fontWeight={500}>
                  ✓ {format(new Date(task.completedAt), 'HH:mm dd/MM')}
                </Typography>
              )}
            </Stack>
          </Box>
        </Stack>
      </Paper>
    </Fade>
  );
};

export default function EnergyTaskBoard() {
  const { tasks, currentEnergy, toggleTaskCompletion, ENERGY_LEVELS } = useTaskContext();
  const [editingTask, setEditingTask] = useState(null);
  const theme = useTheme();

  // Group tasks by energy level
  const tasksByEnergy = useMemo(() => {
    const grouped = {
      HIGH: [],
      MEDIUM: [],
      LOW: []
    };

    tasks.forEach(task => {
      const energyKey = task.energyRequired?.toUpperCase() || 'MEDIUM';
      if (grouped[energyKey]) {
        grouped[energyKey].push(task);
      }
    });

    // Sort by priority and due date within each energy level
    Object.keys(grouped).forEach(level => {
      grouped[level].sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === 'completed' ? 1 : -1;
        }
        
        // Priority order
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        if (a.priority !== b.priority) {
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
        
        // Due date
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    });

    return grouped;
  }, [tasks]);

  const handleToggleTask = (taskId) => {
    toggleTaskCompletion(taskId);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
  };

  const energyLevelDisplay = useMemo(() => {
    const level = currentEnergy;
    if (level >= 7) return { key: 'HIGH', label: 'Cao', color: '#4CAF50' };
    if (level >= 4) return { key: 'MEDIUM', label: 'Trung bình', color: '#FF9800' };
    return { key: 'LOW', label: 'Thấp', color: '#2196F3' };
  }, [currentEnergy]);

  return (
    <Box sx={{p: 3, maxWidth: '100vw'}}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Stack direction="row" alignItems="center" spacing={2} mb={2}>
          <Avatar 
            sx={{ 
              bgcolor: energyLevelDisplay.color,
              width: 56, 
              height: 56,
              background: `linear-gradient(135deg, ${energyLevelDisplay.color} 0%, ${alpha(energyLevelDisplay.color, 0.8)} 100%)`
            }}
          >
            <TrendingUpIcon sx={{ fontSize: 28 }} />
          </Avatar>
          <Box>
            <Typography variant="h4" fontWeight={700} color="primary.main">
              Energy Task Board
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Quản lý nhiệm vụ theo mức năng lượng
            </Typography>
          </Box>
        </Stack>

        {/* Nawng lượng hiện tại */}
        <Paper 
          elevation={0}
          sx={{ 
            p: 2.5, 
            borderRadius: 3,
            background: `linear-gradient(135deg, ${energyLevelDisplay.color} 0%, ${alpha(energyLevelDisplay.color, 0.8)} 100%)`,
            color: '#ffffff',
            mb: 3
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <BoltIcon sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="h5" fontWeight={700}>
                Năng lượng hiện tại: {currentEnergy}/10
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Mức {energyLevelDisplay.label} - Phù hợp cho tasks mức {energyLevelDisplay.key.toLowerCase()}
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Box>

      {/* Energy Level */}
      <Grid container spacing={3}>
        {['HIGH', 'MEDIUM', 'LOW'].map((level) => (
          <Grid item xs={12} lg={4} key={level} sx={{width: '100%'}}>
            <EnergyLevelCard
              level={level}
              tasks={tasksByEnergy[level]}
              currentEnergy={currentEnergy}
              onToggleTask={handleToggleTask}
              onEditTask={handleEditTask}
            />
          </Grid>
        ))}
      </Grid>

      {/* Task Dialog */}
      {editingTask && (
        <TaskForm
          open={Boolean(editingTask)}
          onClose={() => setEditingTask(null)}
          task={editingTask}
        />
      )}
    </Box>
  );
}