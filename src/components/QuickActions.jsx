import React from 'react';
import {
  Paper,
  Typography,
  Stack,
  Button,
  Chip,
  Box,
  Divider,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Add,
  Psychology,
  LocalCafe,
  FitnessCenter,
  MenuBook,
  RestaurantMenu,
  Bedtime,
  MusicNote,
  Park,
  SelfImprovement
} from '@mui/icons-material';
import { useTaskContext } from '../contexts/TaskContext';

const QuickActions = ({ currentEnergy, onCreateTask, updateCurrentEnergy: propUpdateEnergy }) => {
  const { updateCurrentEnergy: contextUpdateEnergy, logEnergyLevel, tasks, getEnergyLevelKey } = useTaskContext()
  const updateCurrentEnergy = propUpdateEnergy || contextUpdateEnergy;
  const energyBoosts = [
    { name: 'Coffee Break', icon: <LocalCafe />, boost: 2, color: 'primary' },
    { name: '5-min Exercise', icon: <FitnessCenter />, boost: 3, color: 'success' },
    { name: 'Fresh Air Walk', icon: <Park />, boost: 2, color: 'info' },
    { name: 'Power Nap', icon: <Bedtime />, boost: 4, color: 'secondary' },
    { name: 'Meditation', icon: <SelfImprovement />, boost: 2, color: 'warning' },
  ];
  const getQuickTasks = () => {
    if (!tasks || tasks.length === 0) {



      if (currentEnergy <= 3) {
        return [
          { title: 'Organize Desktop', type: 'personal', priority: 'low', isTemplate: true },
          { title: 'Listen to Podcast', type: 'personal', priority: 'low', isTemplate: true },
          { title: 'Light Reading', type: 'personal', priority: 'low', isTemplate: true }
        ];
      } else if (currentEnergy <= 6) {
        return [
          { title: 'Review Notes', type: 'study', priority: 'medium', isTemplate: true },
          { title: 'Write Journal', type: 'personal', priority: 'medium', isTemplate: true },
          { title: 'Plan Tomorrow', type: 'work', priority: 'medium', isTemplate: true }
        ];
      } else {
        return [
          { title: 'Deep Study Session', type: 'study', priority: 'high', isTemplate: true },
          { title: 'Creative Project', type: 'work', priority: 'high', isTemplate: true },
          { title: 'Problem Solving', type: 'work', priority: 'high', isTemplate: true }
        ];
      }
    }
    const pendingTasks = tasks.filter(task => task.status === 'pending');
    const currentEnergyLevel = getEnergyLevelKey(currentEnergy).toLowerCase(); // 'high', 'medium', 'low'
    const suitableTasks = pendingTasks.filter(task => {
      if (!task.energyRequired) return false;
      let taskEnergyLevel;
      if (typeof task.energyRequired === 'number') {
        taskEnergyLevel = getEnergyLevelKey(task.energyRequired).toLowerCase();
      } else {
        taskEnergyLevel = task.energyRequired.toLowerCase();
      }

      return taskEnergyLevel === currentEnergyLevel;
    });
    if (suitableTasks.length > 0) {
      return suitableTasks.slice(0, 3).map(task => ({
        ...task,
        isTemplate: false
      }));
    }




    const tolerantTasks = pendingTasks.filter(task => {
      if (!task.energyRequired) return false;

      let taskEnergyLevel;
      if (typeof task.energyRequired === 'number') {
        return Math.abs(task.energyRequired - currentEnergy) <= 2;
      } else {
        const levelMap = { low: 1, medium: 2, high: 3 };
        const currentLevel = levelMap[currentEnergyLevel] || 2;
        const taskLevel = levelMap[task.energyRequired.toLowerCase()] || 2;
        return Math.abs(taskLevel - currentLevel) <= 1;
      }
    });

    return tolerantTasks.slice(0, 3).map(task => ({
      ...task,
      isTemplate: false,
      energyWarning: true
    }));
  };

  const handleEnergyBoost = (activity) => {
    const newEnergy = Math.min(10, currentEnergy + activity.boost);
    updateCurrentEnergy(newEnergy);
    logEnergyLevel(newEnergy, {
      activity: activity.name,
      boost: activity.boost,
      notes: `Energy boosted by ${activity.name}`
    });
  };

  const handleQuickTask = (taskTemplate) => {
    if (taskTemplate.isTemplate) {
      if (onCreateTask) {
        onCreateTask({
          ...taskTemplate,
          description: `Quick ${taskTemplate.title} - Added based on current energy level`,
          energyRequired: currentEnergy <= 3 ? 'low' : currentEnergy <= 6 ? 'medium' : 'high',
          dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
        });
      }
    } else {
      console.log('Opening existing task:', taskTemplate.title);
    }
  };

  const getEnergyStatusText = () => {
    if (currentEnergy <= 3) return { text: 'Low Energy - Time to Recharge', color: 'error' };
    if (currentEnergy <= 6) return { text: 'Moderate Energy - Steady Pace', color: 'warning' };
    return { text: 'High Energy - Peak Performance', color: 'success' };
  };

  const energyStatus = getEnergyStatusText();
  const quickTasks = getQuickTasks();

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
        <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
          <Psychology color="primary" />
          Quick Energy Actions
        </Typography>

        <Box mb={2}>
          <Chip
            label={energyStatus.text}
            color={energyStatus.color}
            sx={{ mb: 2 }}
          />
        </Box>

        <Typography variant="subtitle2" gutterBottom>
          Energy Boosters
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
          {energyBoosts.map((activity, index) => (
            <Tooltip key={index} title={`+${activity.boost} energy boost`}>
              <Button
                variant="outlined"
                size="small"
                startIcon={activity.icon}
                color={activity.color}
                onClick={() => handleEnergyBoost(activity)}
                sx={{ mb: 1 }}
              >
                {activity.name}
              </Button>
            </Tooltip>
          ))}
        </Stack>
      </Paper>
      <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
        <Typography variant="subtitle2" gutterBottom display="flex" alignItems="center" gap={1}>
          <Add />
          Quick Tasks for Your Energy Level
        </Typography>

        <Typography variant="body2" color="textSecondary" mb={2}>
          Tasks optimized for energy level {currentEnergy}/10
        </Typography>

        <Stack spacing={1}>
          {quickTasks.map((task, index) => (
            <Button
              key={index}
              variant="outlined"
              onClick={() => handleQuickTask(task)}
              sx={{
                justifyContent: 'flex-start',
                textTransform: 'none',
                py: 1.5,
                borderColor: task.isTemplate ? 'grey.300' : 'primary.main',
                '&:hover': {
                  borderColor: task.isTemplate ? 'grey.500' : 'primary.dark',
                }
              }}
            >
              <Box sx={{ textAlign: 'left', width: '100%' }}>
                <Typography variant="body2" fontWeight={600} display="flex" alignItems="center" gap={1}>
                  {task.title}
                  {!task.isTemplate && (
                    <Chip
                      label="Your Task"
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  )}
                  {task.energyWarning && (
                    <Chip
                      label="Energy ±"
                      size="small"
                      color="warning"
                      variant="outlined"
                    />
                  )}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  {task.type} • {task.priority} priority
                  {!task.isTemplate && task.dueDate && (
                    <span> • Due: {new Date(task.dueDate).toLocaleDateString('vi-VN')}</span>
                  )}
                </Typography>
              </Box>
            </Button>
          ))}
        </Stack>
      </Paper>
      <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
        <Typography variant="subtitle2" gutterBottom>
          Update Energy Level
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {Array.from({ length: 10 }, (_, i) => (
            <Button
              key={i + 1}
              variant={currentEnergy === i + 1 ? "contained" : "outlined"}
              size="small"
              onClick={() => updateCurrentEnergy(i + 1)}
              sx={{
                minWidth: 40,
                mb: 0.5,
                bgcolor: currentEnergy === i + 1 ?
                  (i + 1 <= 3 ? 'error.main' : i + 1 <= 6 ? 'warning.main' : 'success.main') :
                  'transparent'
              }}
            >
              {i + 1}
            </Button>
          ))}
        </Stack>
        <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
          Current: {currentEnergy}/10 • Click to update
        </Typography>
      </Paper>
    </Stack>
  );
};

export default QuickActions;