import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Chip,
  Avatar,
  Card,
  CardContent,
  Switch,
  FormControlLabel,
  Slider,
  Paper
} from '@mui/material';
import {
  Add as AddIcon,
  Psychology as PsychologyIcon,
  BatteryFull as BatteryIcon,
  AutoAwesome as AIIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import { useTaskContext } from '../contexts/TaskContext';
import { enhanceTaskWithAI as enhanceWithAI, isAIAvailable } from '../utils/aiService';
import { format } from 'date-fns';

const TaskForm = ({ open, onClose, task = null }) => {
  const { addTask, updateTask, enhanceTaskWithAI, ENERGY_LEVELS, TASK_TYPES } = useTaskContext();
  
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    type: task?.type || 'ROUTINE',
    priority: task?.priority || 'medium',
    energyRequired: task?.energyRequired || 'medium',
    dueDate: task?.dueDate || format(new Date(Date.now() + 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    estimatedDuration: task?.estimatedDuration || 30,
    enableAI: false
  });

  const [aiEnhancing, setAiEnhancing] = useState(false);

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSliderChange = (field) => (event, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAIEnhancement = async () => {
    if (!formData.title || !formData.description) {
      alert('Vui lòng nhập tiêu đề và mô tả trước khi dùng AI!');
      return;
    }

    setAiEnhancing(true);
    try {
      console.log('Starting AI enhancement for task:', {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        hasTitle: !!formData.title,
        hasDescription: !!formData.description
      });
      
      if (isAIAvailable()) {
        const taskForAI = {
          id: 'temp-' + Date.now(), 
          title: formData.title,
          description: formData.description,
          type: formData.type,
          priority: formData.priority,
          energyLevel: formData.energyRequired, 
          energyRequired: formData.energyRequired,
          estimatedDuration: formData.estimatedDuration,
          currentContext: {
            currentEnergy: 7,
            todayTasks: 0,
            completedToday: 0
          }
        };

        const result = await enhanceWithAI(taskForAI);
        console.log('AI enhancement result:', result);
        if (result.success && result.enhancedTask) {
          const enhanced = result.enhancedTask;
          
          setFormData(prev => ({
            ...prev,
            description: enhanced.description || enhanced.optimizedDescription || prev.description,
            energyRequired: enhanced.energyRequired || enhanced.energyLevel || prev.energyRequired,
            estimatedDuration: enhanced.estimatedTime || enhanced.estimatedDuration || prev.estimatedDuration,
            aiSuggestions: enhanced.breakdown || result.aiSuggestions || enhanced.subtasks || enhanced.suggestions || [
              'Task enhanced with AI insights',
              'Optimized based on your requirements',
              enhanced.energyOptimization || 'Energy usage optimized for better productivity'
            ].filter(Boolean),
            title: enhanced.title || prev.title
          }));
        } else {
          throw new Error(result.error || 'AI enhancement failed - no enhanced task returned');
        }
      } else {
        const taskTypeConfig = TASK_TYPES[formData.type] || TASK_TYPES.ROUTINE;
        
        const smartSuggestions = {
          optimizedDescription: `${formData.description}\n\n💡 Smart suggestions:\n- Break this task into smaller, manageable steps\n- Set aside focused time without distractions\n- Prepare necessary materials beforehand`,
          suggestedBreakdown: [
            '📋 Preparation: Gather resources and plan approach',
            '⚡ Execution: Focus on core task with energy level ' + formData.energyRequired,
            '✅ Review: Check results and make improvements'
          ],
          recommendedEnergy: taskTypeConfig.energyRequirement || formData.energyRequired,
          estimatedTime: Math.max(30, formData.estimatedDuration + 15)
        };

        setFormData(prev => ({
          ...prev,
          description: smartSuggestions.optimizedDescription,
          energyRequired: smartSuggestions.recommendedEnergy,
          estimatedDuration: smartSuggestions.estimatedTime,
          aiSuggestions: smartSuggestions.suggestedBreakdown
        }));
      }

      console.log('Task enhancement completed successfully');
    } catch (error) {
      console.error('AI Enhancement Error:', error);
      alert(`Lỗi tối ưu hóa AI: ${error.message}`);
    } finally {
      setAiEnhancing(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    
    const taskData = {
      ...formData,
      createdAt: new Date().toISOString(),
      aiEnhanced: formData.enableAI
    };

    if (task) {
      updateTask(task.id, taskData);
    } else {
      addTask(taskData);
    }

    onClose();
  };

  const getEnergyColor = (level) => {
    return ENERGY_LEVELS[level.toUpperCase()]?.color || '#757575';
  };

  const getTaskTypeConfig = (type) => {
    return TASK_TYPES[type] || TASK_TYPES.ROUTINE;
  };

  const priorityLabels = {
    low: { label: 'Thấp', color: '#4CAF50' },
    medium: { label: 'Trung bình', color: '#FF9800' },
    high: { label: 'Cao', color: '#f44336' }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <AddIcon color="primary" />
          <Typography variant="h6">
            {task ? 'Sửa nhiệm vụ' : 'Tạo nhiệm vụ mới'}
          </Typography>
        </Box>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Grid container spacing={3}>
            {/* Information cơ bản */}
            <Grid item xs={12} sx={{width: '30%'}}>
              <TextField
                fullWidth
                required
                label="Tiêu đề nhiệm vụ"
                value={formData.title}
                onChange={handleChange('title')}
                placeholder="Ví dụ: Hoàn thành bài tập Toán cao cấp"
              />
            </Grid>

            {/* Loại công việc và mức năng lượng */}
            <Grid item xs={12} sm={6} sx={{width: '40%'}}>
              <FormControl fullWidth>
                <InputLabel>Loại nhiệm vụ</InputLabel>
                <Select
                  value={formData.type}
                  onChange={handleChange('type')}
                  label="Loại nhiệm vụ"
                >
                  {Object.entries(TASK_TYPES).map(([key, config]) => (
                    <MenuItem key={key} value={key}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <span>{config.icon}</span>
                        <span>{config.label}</span>
                        <Chip 
                          size="small" 
                          label={ENERGY_LEVELS[config.energyRequirement.toUpperCase()]?.label}
                          sx={{ bgcolor: getEnergyColor(config.energyRequirement) }}
                        />
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} sx={{width: '23%'}}>
              <FormControl fullWidth>
                <InputLabel>Mức độ ưu tiên</InputLabel>
                <Select
                  value={formData.priority}
                  onChange={handleChange('priority')}
                  label="Mức độ ưu tiên"
                >
                  {Object.entries(priorityLabels).map(([key, config]) => (
                    <MenuItem key={key} value={key}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box
                          sx={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            bgcolor: config.color
                          }}
                        />
                        <span>{config.label}</span>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sx={{width: '100%'}}>
              <TextField
                fullWidth
                required
                multiline
                rows={3}
                label="Mô tả chi tiết"
                value={formData.description}
                onChange={handleChange('description')}
                placeholder="Mô tả cụ thể về nhiệm vụ cần thực hiện..."
              />
            </Grid>

            {/* Năng lượng yêu cầu cho công việc */}
            <Grid item xs={12} sx={{width: '80%'}}>
              <Typography variant="subtitle1" gutterBottom>
                <BatteryIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Mức năng lượng cần thiết
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {Object.entries(ENERGY_LEVELS).map(([key, config]) => (
                  <Card
                    key={key}
                    sx={{
                      cursor: 'pointer',
                      border: formData.energyRequired === config.value ? 2 : 1,
                      borderColor: formData.energyRequired === config.value ? config.color : 'divider',
                      minWidth: 120,
                      transition: 'all 0.2s'
                    }}
                    onClick={() => setFormData(prev => ({ ...prev, energyRequired: config.value }))}
                  >
                    <CardContent sx={{ textAlign: 'center', py: 2 }}>
                      <BatteryIcon sx={{ color: config.color, mb: 1 }} />
                      <Typography variant="body2" fontWeight="medium">
                        {config.label}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </Grid>

            {/* Time */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Hạn cuối"
                value={formData.dueDate}
                onChange={handleChange('dueDate')}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="body2" gutterBottom>
                <ScheduleIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Thời gian dự kiến: {formData.estimatedDuration} phút
              </Typography>
              <Slider
                value={formData.estimatedDuration}
                onChange={handleSliderChange('estimatedDuration')}
                min={15}
                max={240}
                step={15}
                marks={[
                  { value: 15, label: '15m' },
                  { value: 60, label: '1h' },
                  { value: 120, label: '2h' },
                  { value: 240, label: '4h' }
                ]}
                valueLabelDisplay="auto"
                valueLabelFormat={(value) => `${value} phút`}
              />
            </Grid>

            {/* AI để tối ưu mô tả công việc và đề xuất thêm */}
            <Grid item xs={12} sx={{width: '100%'}}>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'primary.50' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AIIcon color="primary" />
                    <Typography variant="subtitle1" fontWeight={600}>
                      Tối ưu hóa với AI
                    </Typography>
                    {isAIAvailable() && (
                      <Chip 
                        label="AI Active" 
                        size="small" 
                        color="primary" 
                        variant="outlined"
                      />
                    )}
                  </Box>
                  <Button
                    variant={isAIAvailable() ? "contained" : "outlined"}
                    size="small"
                    onClick={handleAIEnhancement}
                    disabled={aiEnhancing || !formData.title || !formData.description}
                    startIcon={<PsychologyIcon />}
                    color="primary"
                  >
                    {aiEnhancing ? 'Đang tối ưu...' : (isAIAvailable() ? 'Tối ưu với AI' : 'Tối ưu thông minh')}
                  </Button>
                </Box>
                
                {formData.aiSuggestions && (
                  <Box sx={{ mt: 2, p: 2, bgcolor: 'success.50', borderRadius: 1, border: 1, borderColor: 'success.200' }}>
                    <Typography variant="body2" gutterBottom fontWeight={600} color="success.dark">
                      {isAIAvailable() ? '🤖 Gợi ý từ AI:' : '💡 Gợi ý thông minh:'}
                    </Typography>
                    {formData.aiSuggestions.map((suggestion, index) => (
                      <Typography key={index} variant="body2" color="text.secondary" sx={{ ml: 2, mb: 0.5 }}>
                        {index + 1}. {suggestion}
                      </Typography>
                    ))}
                  </Box>
                )}
                
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  {isAIAvailable() ? 
                    '🤖 AI sẽ phân tích nhiệm vụ và đưa ra gợi ý tối ưu dựa trên loại công việc và mức năng lượng' :
                    '💡 Hệ thống sẽ đưa ra gợi ý thông minh để tối ưu hóa nhiệm vụ (thêm API key để sử dụng AI thực)'
                  }
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose}>
            Hủy
          </Button>
          <Button 
            type="submit" 
            variant="contained"
            startIcon={<AddIcon />}
          >
            {task ? 'Cập nhật' : 'Tạo nhiệm vụ'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default TaskForm;
