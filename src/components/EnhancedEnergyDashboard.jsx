import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Stack,
  Grid,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  CircularProgress,
  Button,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  CheckCircle,
  Cancel,
  Lightbulb,
  Psychology,
  AutoAwesome,
  Refresh,
  SmartToy,
  Send
} from '@mui/icons-material';
import { useTaskContext } from '../contexts/TaskContext';
import { getTaskSuggestions, enhanceTaskWithAI, isAIAvailable } from '../utils/aiService';
import QuickActions from './QuickActions';
import EnergySelector from './EnergySelector';

const EnhancedEnergyDashboard = () => {
  const {
    currentEnergy,
    tasks,
    updateCurrentEnergy,
    addTask,
    loading
  } = useTaskContext();

  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [loadingAI, setLoadingAI] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [aiError, setAiError] = useState(null);
  const [enhancedTasks, setEnhancedTasks] = useState([]);

  const getAIRecommendations = async () => {
    setLoadingAI(true);
    setAiError(null);

    try {
      if (!isAIAvailable() || tasks.length === 0) {
        const fallback = getSmartFallbackRecommendations();
        setAiSuggestions(fallback);
        return fallback;
      }

      const pendingTasks = tasks.filter(task => task.status === 'pending');
      console.log('Getting AI suggestions for energy:', currentEnergy, 'tasks:', pendingTasks.length);

      const result = await getTaskSuggestions(currentEnergy, pendingTasks);

      if (result.success && result.suggestions) {
        const recommendations = result.suggestions.map((suggestion, index) => ({
          id: `ai-${index}`,
          task: suggestion,
          recommended: true,
          reason: `AI recommendation for energy level ${currentEnergy}/10`,
          energyMatch: true,
          source: 'ai'
        }));

        setAiSuggestions(recommendations);
        return recommendations;
      } else {
        throw new Error(result.error || 'AI suggestions failed');
      }
    } catch (error) {
      console.warn('AI recommendation failed:', error);
      setAiError(error.message);
      const fallback = getSmartFallbackRecommendations();
      setAiSuggestions(fallback);
      return fallback;
    } finally {
      setLoadingAI(false);
    }
  };
  const enhanceTaskWithAI_Enhanced = async (task) => {
    if (!isAIAvailable()) {
      return { success: false, error: 'AI not available' };
    }

    setLoadingAI(true);
    try {
      const result = await enhanceTaskWithAI({
        ...task,
        currentContext: {
          currentEnergy,
          todayTasks: tasks.filter(t => {
            const today = new Date().toDateString();
            const taskDate = new Date(t.createdAt).toDateString();
            return taskDate === today;
          }).length,
          completedToday: tasks.filter(t =>
            t.status === 'completed' &&
            new Date(t.completedAt).toDateString() === new Date().toDateString()
          ).length
        }
      });

      if (result.success) {
        setEnhancedTasks(prev => [...prev, {
          original: task,
          enhanced: result.enhancedTask,
          timestamp: new Date()
        }]);
      }

      return result;
    } catch (error) {
      console.error('Task enhancement failed:', error);
      return { success: false, error: error.message };
    } finally {
      setLoadingAI(false);
    }
  }
  const getSmartFallbackRecommendations = () => {
    const pendingTasks = tasks.filter(task => task.status !== 'completed');
    const recommendations = [];

    pendingTasks.forEach(task => {
      const taskEnergyLevel = getTaskEnergyRequirement(task.type, task.priority);
      const energyMatch = Math.abs(taskEnergyLevel - currentEnergy) <= 2;

      recommendations.push({
        task: task.title,
        recommended: energyMatch,
        reason: energyMatch ?
          `Phù hợp với năng lượng hiện tại (${currentEnergy}/10)` :
          taskEnergyLevel > currentEnergy ?
            'Cần nhiều năng lượng hơn' :
            'Có thể làm khi năng lượng thấp hơn',
        energyMatch,
        type: task.type,
        priority: task.priority
      });
    })
    return recommendations.sort((a, b) => {
      if (a.energyMatch && !b.energyMatch) return -1;
      if (!a.energyMatch && b.energyMatch) return 1;
      return a.priority === 'high' ? -1 : 1;
    });
  };
  const getTaskEnergyRequirement = (type, priority) => {
    const baseEnergy = {
      study: 7,
      work: 6,
      personal: 4,
      health: 3
    };

    const priorityBonus = {
      high: 2,
      medium: 1,
      low: 0
    };

    return (baseEnergy[type] || 5) + (priorityBonus[priority] || 0);
  };

  useEffect(() => {
    const loadRecommendations = async () => {
      const recommendations = await getAIRecommendations();
      setAiSuggestions(recommendations.slice(0, 5));
    };

    loadRecommendations();
    setLastUpdated(new Date());
  }, [currentEnergy, tasks]);

  const refreshRecommendations = async () => {
    const recommendations = await getAIRecommendations();
    setAiSuggestions(recommendations.slice(0, 5));
    setLastUpdated(new Date());
  };

  return (
    <Grid container spacing={3} sx={{ justifyContent: 'center' }}>
      <Grid item xs={12} sx={{ minWidth: '64%' }}>
        <EnergySelector
          currentEnergy={currentEnergy}
          onEnergyChange={updateCurrentEnergy}
        />
      </Grid>
      <Grid item xs={12} md={8}>
        <QuickActions
          currentEnergy={currentEnergy}
          onCreateTask={addTask}
          updateCurrentEnergy={updateCurrentEnergy}
        />
      </Grid>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Typography variant="h6">
                <Psychology sx={{ mr: 1, verticalAlign: 'middle', color: 'primary.main' }} />
                Recommended Right Now
                {isAIAvailable() && (
                  <Chip
                    label="AI Powered"
                    size="small"
                    color="primary"
                    sx={{ ml: 1 }}
                    icon={<AutoAwesome />}
                  />
                )}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Last updated: {lastUpdated.toLocaleTimeString('vi-VN')}
              </Typography>
            </Box>

            {loadingAI ? (
              <Box display="flex" justifyContent="center" py={3}>
                <CircularProgress />
                <Typography sx={{ ml: 2 }}>Getting AI recommendations...</Typography>
              </Box>
            ) : aiSuggestions.length > 0 ? (
              <List>
                {aiSuggestions.map((suggestion, index) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemIcon>
                        {suggestion.recommended ? (
                          <CheckCircle color="success" />
                        ) : (
                          <Cancel color="error" />
                        )}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="body1">
                              {suggestion.recommended ? '✅' : '❌'} {suggestion.task}
                            </Typography>
                            {suggestion.type && (
                              <Chip
                                label={suggestion.type}
                                size="small"
                                variant="outlined"
                                color={suggestion.recommended ? 'success' : 'default'}
                              />
                            )}
                          </Box>
                        }
                        secondary={
                          <Typography
                            variant="body2"
                            color={suggestion.recommended ? 'success.main' : 'text.secondary'}
                          >
                            {suggestion.reason}
                          </Typography>
                        }
                      />
                    </ListItem>
                    {index < aiSuggestions.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Alert severity="info">
                <Typography>
                  Tạo một vài task để nhận được gợi ý AI thông minh!
                </Typography>
              </Alert>
            )}

            {!isAIAvailable() && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  <Lightbulb sx={{ mr: 1, verticalAlign: 'middle' }} />
                  <strong>Tip:</strong> Kích hoạt AI để nhận gợi ý thông minh dựa trên năng lượng và loại công việc!
                </Typography>
              </Alert>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default EnhancedEnergyDashboard;