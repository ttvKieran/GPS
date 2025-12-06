import React, { createContext, useContext, useState, useEffect } from 'react';
import { format, parseISO, isToday, isYesterday, startOfWeek, endOfWeek } from 'date-fns';
import { enhanceTaskWithAI as aiEnhanceTask, isAIAvailable } from '../utils/aiService';

const TaskContext = createContext();
export const ENERGY_LEVELS = {
  HIGH: { label: 'Năng lượng cao', color: '#4CAF50', value: 'high' },
  MEDIUM: { label: 'Năng lượng trung bình', color: '#FF9800', value: 'medium' },
  LOW: { label: 'Năng lượng thấp', color: '#f44336', value: 'low' }
};

export const TASK_TYPES = {
  CREATIVE: { label: 'Sáng tạo', icon: '', energyRequirement: 'high' },
  ANALYTICAL: { label: 'Phân tích', icon: '', energyRequirement: 'high' },
  ROUTINE: { label: 'Thường nhật', icon: '', energyRequirement: 'low' },
  SOCIAL: { label: 'Giao tiếp', icon: '', energyRequirement: 'medium' },
  LEARNING: { label: 'Học tập', icon: '', energyRequirement: 'medium' }
};

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [energyLogs, setEnergyLogs] = useState([]);
  const [currentEnergy, setCurrentEnergy] = useState(5); // Number 1-10
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const savedTasks = localStorage.getItem('energy_tasks');
    const savedEnergyLogs = localStorage.getItem('energy_logs');
    const savedCurrentEnergy = localStorage.getItem('current_energy');

    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedEnergyLogs) setEnergyLogs(JSON.parse(savedEnergyLogs));
    if (savedCurrentEnergy) setCurrentEnergy(parseInt(savedCurrentEnergy) || 5);
  }, []);
  useEffect(() => {
    localStorage.setItem('energy_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('energy_logs', JSON.stringify(energyLogs));
  }, [energyLogs]);

  useEffect(() => {
    localStorage.setItem('current_energy', currentEnergy.toString());
  }, [currentEnergy])
  const updateCurrentEnergy = (level) => {
    const validLevel = Math.max(1, Math.min(10, parseInt(level)));
    setCurrentEnergy(validLevel);

    const energyLog = {
      id: Date.now(),
      level: validLevel,
      timestamp: new Date().toISOString(),
      timeOfDay: new Date().getHours(),
      notes: `Energy updated to ${validLevel}/10`
    };
    setEnergyLogs(prev => [...prev, energyLog]);
  };

  const getEnergyLevelKey = (energyValue) => {
    const numValue = typeof energyValue === 'number' ? energyValue : parseInt(energyValue) || 5;
    if (numValue >= 7) return 'HIGH';
    if (numValue >= 4) return 'MEDIUM'; 
    return 'LOW';
  };

  useEffect(() => {
    localStorage.setItem('current_energy', currentEnergy);
  }, [currentEnergy]);

  
  const addTask = (taskData) => {
    const newTask = {
      id: Date.now().toString(),
      ...taskData,
      createdAt: new Date().toISOString(),
      status: 'pending',
      completedAt: null,
      energyUsed: null,
      aiEnhanced: false,
      originalEstimate: taskData.energyRequired,
      actualEffort: null
    };
    setTasks(prev => [...prev, newTask]);
  };

  const updateTask = (taskId, updates) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, ...updates } : task
    ));
  };

  const deleteTask = (taskId) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  };

  const completeTask = (taskId, energyUsed) => {
    updateTask(taskId, {
      status: 'completed',
      completedAt: new Date().toISOString(),
      energyUsed: energyUsed || currentEnergy,
      actualEffort: energyUsed
    });
  };

  const uncompleteTask = (taskId) => {
    updateTask(taskId, {
      status: 'pending',
      completedAt: null,
      energyUsed: null,
      actualEffort: null
    });
  };

  const toggleTaskCompletion = (taskId, energyUsed) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    if (task.status === 'completed') {
      uncompleteTask(taskId);
    } else {
      completeTask(taskId, energyUsed);
    }
  };
  const logEnergyLevel = (level, timeOfDay, notes = '') => {
    const energyLog = {
      id: Date.now().toString(),
      level,
      timeOfDay,
      timestamp: new Date().toISOString(),
      notes,
      date: format(new Date(), 'yyyy-MM-dd')
    };
    setEnergyLogs(prev => [...prev, energyLog]);
    setCurrentEnergy(level);
  };

  const getEnergyPattern = () => {
    const today = new Date();
    const weekStart = startOfWeek(today);
    const weekEnd = endOfWeek(today);
    
    return energyLogs.filter(log => {
      const logDate = parseISO(log.timestamp);
      return logDate >= weekStart && logDate <= weekEnd;
    });
  };

  const getTodayEnergyLogs = () => {
    return energyLogs.filter(log => isToday(parseISO(log.timestamp)));
  };

  const getYesterdayEnergyLogs = () => {
    return energyLogs.filter(log => isYesterday(parseISO(log.timestamp)));
  };




  const enhanceTaskWithAI = async (taskId) => {
    if (!isAIAvailable()) {
      console.warn('AI service không khả dụng');
      return {
        success: false,
        error: 'AI không khả dụng. Vui lòng kiểm tra API key.'
      };
    }

    setLoading(true);
    try {
      const task = tasks.find(t => t.id === taskId);
      if (!task) {
        return {
          success: false,
          error: 'Không tìm thấy task'
        };
      }

  
      const result = await aiEnhanceTask({
        title: task.title,
        description: task.description,
        type: task.type,
        priority: task.priority,
        energyLevel: task.energyLevel,
        currentContext: {
          currentEnergy,
          todayTasks: tasks.filter(t => isToday(parseISO(t.createdAt))).length,
          completedToday: tasks.filter(t => t.status === 'completed' && isToday(parseISO(t.updatedAt))).length
        }
      });

      if (result.success && result.enhancedTask) {
        updateTask(taskId, {
          description: result.enhancedTask.description || task.description,
          estimatedTime: result.enhancedTask.estimatedTime || task.estimatedTime,
          priority: result.enhancedTask.priority || task.priority,
          energyLevel: result.enhancedTask.energyLevel || task.energyLevel,
          aiSuggestions: result.aiSuggestions || [],
          suggestedBreakdown: result.enhancedTask.breakdown || [],
          bestTimeSlots: result.enhancedTask.bestTimeSlots || [],
          energyOptimization: result.enhancedTask.energyOptimization || '',
          aiEnhanced: true,
          enhancedAt: new Date().toISOString()
        });

        return {
          success: true,
          enhancedTask: result.enhancedTask,
          aiSuggestions: result.aiSuggestions
        };
      } else {
        return {
          success: false,
          error: result.error || 'Không thể enhance task với AI'
        };
      }

    } catch (error) {
      console.error('AI Enhancement Error:', error);
      return {
        success: false,
        error: 'Lỗi khi xử lý AI enhancement: ' + error.message
      };
    } finally {
      setLoading(false);
    }
  };

  const getEnergyBasedSuggestions = () => {
    const currentTime = new Date().getHours();
    const todayLogs = getTodayEnergyLogs();
    
    const suggestions = [];
    const suitableTasks = tasks.filter(task => {
      if (task.status !== 'pending') return false;
      const taskType = TASK_TYPES[task.type];
      const currentEnergyLevel = getEnergyLevelKey(currentEnergy).toLowerCase();
      return taskType && taskType.energyRequirement === currentEnergyLevel;
    });

    if (suitableTasks.length > 0) {
      suggestions.push({
        type: 'energy_match',
        message: `Bạn có ${suitableTasks.length} nhiệm vụ phù hợp với năng lượng hiện tại (${ENERGY_LEVELS[getEnergyLevelKey(currentEnergy)]?.label})`,
        tasks: suitableTasks.slice(0, 3)
      });
    }
    if (getEnergyLevelKey(currentEnergy) === 'LOW' && currentTime < 18) {
      suggestions.push({
        type: 'rest_suggestion',
        message: 'Năng lượng thấp - Hãy nghỉ ngơi 15-20 phút để phục hồi',
        action: 'break'
      });}
    const recentLog = todayLogs[todayLogs.length - 1];
    if (!recentLog || (Date.now() - new Date(recentLog.timestamp).getTime()) > 3 * 60 * 60 * 1000) {
      suggestions.push({
        type: 'energy_log',
        message: 'Đã lâu chưa ghi nhận năng lượng - Hãy cập nhật trạng thái hiện tại',
        action: 'log_energy'
      });
    }

    return suggestions};
  const getTaskAnalytics = () => {
    const completedTasks = tasks.filter(t => t.status === 'completed');
    const totalTasks = tasks.length;
    
    const analytics = {
      totalTasks,
      completedTasks: completedTasks.length,
      pendingTasks: tasks.filter(t => t.status === 'pending').length,
      completionRate: totalTasks > 0 ? (completedTasks.length / totalTasks * 100).toFixed(1) : 0,
      tasksByType: Object.keys(TASK_TYPES).reduce((acc, type) => {
        acc[type] = tasks.filter(t => t.type === type).length;
        return acc;
      }, {}),
      energyEfficiency: completedTasks.reduce((acc, task) => {
        if (task.energyUsed && task.originalEstimate) {
          acc.total += 1;
          acc.matched += task.energyUsed === task.originalEstimate ? 1 : 0;
        }
        return acc;
      }, { total: 0, matched: 0 }),
      weeklyTrend: getWeeklyCompletionTrend()
    };

    return analytics;
  };

  const getWeeklyCompletionTrend = () => {
    const today = new Date();
    const weekDays = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateString = format(date, 'yyyy-MM-dd');
      
      const dayTasks = tasks.filter(task => 
        task.completedAt && format(parseISO(task.completedAt), 'yyyy-MM-dd') === dateString
      );
      
      weekDays.push({
        date: dateString,
        day: format(date, 'E'),
        completed: dayTasks.length,
        energy: getAverageEnergyForDate(dateString)
      });
    }
    
    return weekDays;
  };

  const getAverageEnergyForDate = (dateString) => {
    const dayLogs = energyLogs.filter(log => 
      format(parseISO(log.timestamp), 'yyyy-MM-dd') === dateString
    );
    
    if (dayLogs.length === 0) return 'medium';
    
    const energyValues = { high: 3, medium: 2, low: 1 };
    const average = dayLogs.reduce((sum, log) => sum + energyValues[log.level], 0) / dayLogs.length;
    
    if (average >= 2.5) return 'high';
    if (average >= 1.5) return 'medium';
    return 'low';
  };
  const value = {
    tasks,
    energyLogs,
    energyHistory: energyLogs,
    currentEnergy,
    aiSuggestions,
    loading,
    addTask,
    updateTask,
    deleteTask,
    completeTask,
    uncompleteTask,
    toggleTaskCompletion,
    logEnergyLevel,
    setCurrentEnergy,
    updateCurrentEnergy,
    getEnergyLevelKey, 
    getEnergyPattern,
    getTodayEnergyLogs,
    getYesterdayEnergyLogs,
    enhanceTaskWithAI,
    getEnergyBasedSuggestions,
    getTaskAnalytics,
    ENERGY_LEVELS,
    TASK_TYPES
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext must be used within TaskProvider');
  }
  return context;
}
