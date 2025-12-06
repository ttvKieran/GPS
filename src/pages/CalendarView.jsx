// CalendarView.jsx - Lịch biểu công việc với energy tracking
import React, { useState, useMemo } from 'react';
import { 
  Box, Typography, Grid, Paper, Card, CardContent, Stack, 
  IconButton, Avatar, Chip, Tooltip, Badge, Fade, Zoom,
  Button, useTheme, alpha, Dialog, DialogTitle, DialogContent,
  Divider
} from '@mui/material';
import { 
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  CalendarMonth as CalendarIcon,
  Today as TodayIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  BatteryFull as HighEnergyIcon,
  Battery60 as MediumEnergyIcon,
  Battery20 as LowEnergyIcon,
  Add as AddIcon,
  Psychology as AIIcon
} from '@mui/icons-material';
import { useTaskContext } from '../contexts/TaskContext';
import TaskForm from '../components/TaskForm';


const getMonthStart = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
const getMonthEnd = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);
const getWeekStart = (date) => {
  const day = date.getDay();
  const diff = date.getDate() - (day === 0 ? 6 : day - 1); // Monday start
  return new Date(date.setDate(diff));
};
const getWeekEnd = (date) => {
  const start = getWeekStart(new Date(date));
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
};
const isSameDay = (date1, date2) => {
  return date1.toDateString() === date2.toDateString();
};
const isSameMonth = (date1, date2) => {
  return date1.getMonth() === date2.getMonth() && date1.getFullYear() === date2.getFullYear();
};
const isToday = (date) => isSameDay(date, new Date());
const addMonths = (date, months) => {
  const newDate = new Date(date);
  newDate.setMonth(newDate.getMonth() + months);
  return newDate;
};
const formatDate = (date, format) => {
  const options = {
    'd': date.getDate().toString(),
    'MMMM yyyy': date.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' }),
    'EEEE, dd MMMM yyyy': date.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }),
    'dd/MM': date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
    'HH:mm dd/MM': `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')} ${date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}`
  };
  return options[format] || date.toLocaleDateString('vi-VN');
};

const EnergyIndicator = ({ energyLevel }) => {
  const configs = {
    HIGH: { icon: <HighEnergyIcon />, color: '#4CAF50' },
    MEDIUM: { icon: <MediumEnergyIcon />, color: '#FF9800' },
    LOW: { icon: <LowEnergyIcon />, color: '#2196F3' }
  };
  
  const config = configs[energyLevel] || configs.MEDIUM;
  
  return (
    <Tooltip title={`Năng lượng ${energyLevel.toLowerCase()}`}>
      <Avatar 
        sx={{ 
          width: 16, 
          height: 16, 
          bgcolor: config.color,
          '& .MuiSvgIcon-root': { fontSize: 10 }
        }}
      >
        {config.icon}
      </Avatar>
    </Tooltip>
  );
};

const TaskItem = ({ task }) => {
  const isCompleted = task.status === 'completed';
  const isOverdue = task.status === 'pending' && new Date(task.dueDate) < new Date();
  
  return (
    <Paper
      elevation={0}
      sx={{
        p: 1,
        mb: 0.5,
        borderLeft: `3px solid ${
          isCompleted ? '#4CAF50' : 
          isOverdue ? '#f44336' : 
          '#2196F3'
        }`,
        bgcolor: isCompleted ? alpha('#4CAF50', 0.05) : 
                 isOverdue ? alpha('#f44336', 0.05) : 
                 alpha('#2196F3', 0.05),
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        '&:hover': {
          transform: 'translateX(2px)',
          boxShadow: 1
        }
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        {isCompleted && <CheckCircleIcon sx={{ fontSize: 12, color: '#4CAF50' }} />}
        <Typography 
          variant="caption" 
          sx={{ 
            textDecoration: isCompleted ? 'line-through' : 'none',
            opacity: isCompleted ? 0.7 : 1,
            flex: 1,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
        >
          {task.title}
        </Typography>
        <EnergyIndicator energyLevel={task.energyRequired?.toUpperCase() || 'MEDIUM'} />
        {task.aiEnhanced && <AIIcon sx={{ fontSize: 10, color: '#9C27B0' }} />}
      </Stack>
    </Paper>
  );
};

const CalendarDay = ({ date, tasks, energyLogs, isCurrentMonth, onDayClick, currentEnergy }) => {
  const theme = useTheme();
  const today = isToday(date);
  const dayTasks = tasks.filter(task => isSameDay(new Date(task.dueDate), date));
  const dayEnergyLog = energyLogs.find(log => isSameDay(new Date(log.timestamp), date));
  
  const completedTasks = dayTasks.filter(t => t.status === 'completed').length;
  const totalTasks = dayTasks.length;
  
  const getEnergyColor = (level) => {
    if (level >= 7) return '#4CAF50';
    if (level >= 4) return '#FF9800';
    return '#2196F3';
  };

  return (
    <Card
      sx={{
        height: 120,
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        border: today ? `2px solid ${theme.palette.primary.main}` : '1px solid #e0e0e0',
        bgcolor: !isCurrentMonth ? alpha('#000', 0.02) : 
                 today ? alpha(theme.palette.primary.main, 0.05) : '#ffffff',
        '&:hover': {
          transform: 'scale(1.02)',
          boxShadow: 3,
          borderColor: theme.palette.primary.main
        }
      }}
      onClick={() => onDayClick(date, dayTasks)}
    >
      <CardContent sx={{ p: 1, height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header với ngày và energy indicator */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
          <Typography 
            variant="body2" 
            fontWeight={today ? 700 : 500}
            color={!isCurrentMonth ? 'text.disabled' : today ? 'primary.main' : 'text.primary'}
          >
            {formatDate(date, 'd')}
          </Typography>
          
          {dayEnergyLog && (
            <Badge 
              badgeContent={dayEnergyLog.level}
              sx={{
                '& .MuiBadge-badge': {
                  bgcolor: getEnergyColor(dayEnergyLog.level),
                  color: '#ffffff',
                  fontSize: '0.6rem',
                  minWidth: 14,
                  height: 14
                }
              }}
            >
              <EnergyIndicator energyLevel={dayEnergyLog.level >= 7 ? 'HIGH' : dayEnergyLog.level >= 4 ? 'MEDIUM' : 'LOW'} />
            </Badge>
          )}
        </Stack>

        {/* Task progress */}
        {totalTasks > 0 && (
          <Box sx={{ mb: 1 }}>
            <Stack direction="row" alignItems="center" spacing={0.5} mb={0.5}>
              <Typography variant="caption" color="text.secondary">
                {completedTasks}/{totalTasks}
              </Typography>
              {completedTasks === totalTasks && totalTasks > 0 && (
                <CheckCircleIcon sx={{ fontSize: 12, color: '#4CAF50' }} />
              )}
            </Stack>
            <Box 
              sx={{ 
                height: 3, 
                bgcolor: alpha('#000', 0.1), 
                borderRadius: 1.5,
                overflow: 'hidden'
              }}
            >
              <Box 
                sx={{ 
                  height: '100%', 
                  width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%`,
                  bgcolor: '#4CAF50',
                  transition: 'width 0.3s ease'
                }}
              />
            </Box>
          </Box>
        )}

        {/* Tasks preview */}
        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          {dayTasks.slice(0, 2).map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
          {dayTasks.length > 2 && (
            <Typography variant="caption" color="text.secondary" sx={{ pl: 1 }}>
              +{dayTasks.length - 2} khác...
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

const DayDetailDialog = ({ open, onClose, selectedDate, tasks }) => {
  if (!selectedDate) return null;

  const dayTasks = tasks.filter(task => isSameDay(new Date(task.dueDate), selectedDate));
  const completedTasks = dayTasks.filter(t => t.status === 'completed');
  const pendingTasks = dayTasks.filter(t => t.status === 'pending');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            <CalendarIcon />
          </Avatar>
          <Box>
            <Typography variant="h6">
              {formatDate(selectedDate, 'EEEE, dd MMMM yyyy')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {dayTasks.length} nhiệm vụ
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>
      
      <DialogContent>
        {dayTasks.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body2" color="text.secondary">
              Không có nhiệm vụ nào trong ngày này
            </Typography>
          </Box>
        ) : (
          <Stack spacing={2}>
            {/* Statistics */}
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Paper sx={{ p: 2, bgcolor: alpha('#4CAF50', 0.05) }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <CheckCircleIcon sx={{ color: '#4CAF50' }} />
                    <Box>
                      <Typography variant="h6" color="#4CAF50">
                        {completedTasks.length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Hoàn thành
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>
              <Grid item xs={6}>
                <Paper sx={{ p: 2, bgcolor: alpha('#FF9800', 0.05) }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <ScheduleIcon sx={{ color: '#FF9800' }} />
                    <Box>
                      <Typography variant="h6" color="#FF9800">
                        {pendingTasks.length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Đang thực hiện
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>
            </Grid>

            <Divider />

            {/* Completed Tasks */}
            {completedTasks.length > 0 && (
              <Box>
                <Typography variant="subtitle2" color="text.secondary" mb={1}>
                  ✅ Đã hoàn thành ({completedTasks.length})
                </Typography>
                <Stack spacing={1}>
                  {completedTasks.map((task) => (
                    <Paper key={task.id} sx={{ p: 2, bgcolor: alpha('#4CAF50', 0.05) }}>
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <CheckCircleIcon sx={{ color: '#4CAF50' }} />
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" sx={{ textDecoration: 'line-through' }}>
                            {task.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {task.description}
                          </Typography>
                        </Box>
                        <Stack direction="row" spacing={1}>
                          <EnergyIndicator energyLevel={task.energyRequired?.toUpperCase() || 'MEDIUM'} />
                          {task.aiEnhanced && <AIIcon sx={{ fontSize: 16, color: '#9C27B0' }} />}
                        </Stack>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              </Box>
            )}

            {/* Pending Tasks */}
            {pendingTasks.length > 0 && (
              <Box>
                <Typography variant="subtitle2" color="text.secondary" mb={1}>
                  ⏳ Đang thực hiện ({pendingTasks.length})
                </Typography>
                <Stack spacing={1}>
                  {pendingTasks.map((task) => (
                    <Paper key={task.id} sx={{ p: 2, bgcolor: alpha('#2196F3', 0.05) }}>
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <ScheduleIcon sx={{ color: '#2196F3' }} />
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2">
                            {task.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {task.description}
                          </Typography>
                        </Box>
                        <Stack direction="row" spacing={1}>
                          <EnergyIndicator energyLevel={task.energyRequired?.toUpperCase() || 'MEDIUM'} />
                          {task.aiEnhanced && <AIIcon sx={{ fontSize: 16, color: '#9C27B0' }} />}
                        </Stack>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              </Box>
            )}
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default function CalendarView() {
  const { tasks, energyLogs, currentEnergy } = useTaskContext();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [dayDialogOpen, setDayDialogOpen] = useState(false);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const theme = useTheme();

  // Sinh ra calendar days
  const calendarDays = useMemo(() => {
    const monthStart = getMonthStart(new Date(currentDate));
    const monthEnd = getMonthEnd(new Date(currentDate));
    const calendarStart = getWeekStart(new Date(monthStart));
    const calendarEnd = getWeekEnd(new Date(monthEnd));

    const days = [];
    let current = new Date(calendarStart);
    
    while (current <= calendarEnd) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  }, [currentDate]);

  const weekDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  const handlePrevMonth = () => {
    setCurrentDate(prev => addMonths(prev, -1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prev => addMonths(prev, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleDayClick = (date, dayTasks) => {
    setSelectedDate(date);
    setDayDialogOpen(true);
  };

  const handleAddTask = () => {
    setTaskFormOpen(true);
  };

  // Calendar statistics
  const monthTasks = tasks.filter(task => 
    isSameMonth(new Date(task.dueDate), currentDate)
  );
  const monthCompleted = monthTasks.filter(t => t.status === 'completed').length;
  const monthPending = monthTasks.filter(t => t.status === 'pending').length;

  return (
    <Box sx={{ p: 3, maxWidth: '100vw' }}>
      {/* Header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={4}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
            <CalendarIcon sx={{ fontSize: 28 }} />
          </Avatar>
          <Box>
            <Typography variant="h4" fontWeight={700} color="primary.main">
              Lịch Nhiệm Vụ
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Quản lý và theo dõi công việc theo ngày
            </Typography>
          </Box>
        </Stack>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddTask}
          sx={{ borderRadius: 3 }}
        >
          Thêm nhiệm vụ
        </Button>
      </Stack>

      {/* Calendar Navigation */}
      <Paper sx={{ p: 3, mb: 3, borderRadius: 3 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <IconButton onClick={handlePrevMonth} size="large">
              <ChevronLeftIcon />
            </IconButton>
            
            <Typography variant="h5" fontWeight={600} sx={{ minWidth: 200, textAlign: 'center' }}>
              {formatDate(currentDate, 'MMMM yyyy')}
            </Typography>
            
            <IconButton onClick={handleNextMonth} size="large">
              <ChevronRightIcon />
            </IconButton>
          </Stack>

          {/* <Button
            variant="outlined"
            startIcon={<TodayIcon />}
            onClick={handleToday}
            sx={{ borderRadius: 2 }}
          >
            Hôm nay
          </Button> */}
        </Stack>

        {/* Month Statistics */}
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} sm={4}>
            <Paper sx={{ p: 2, bgcolor: alpha('#2196F3', 0.05), textAlign: 'center' }}>
              <Typography variant="h4" color="#2196F3" fontWeight={700}>
                {monthTasks.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tổng nhiệm vụ tháng này
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Paper sx={{ p: 2, bgcolor: alpha('#4CAF50', 0.05), textAlign: 'center' }}>
              <Typography variant="h4" color="#4CAF50" fontWeight={700}>
                {monthCompleted}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Đã hoàn thành
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Paper sx={{ p: 2, bgcolor: alpha('#FF9800', 0.05), textAlign: 'center' }}>
              <Typography variant="h4" color="#FF9800" fontWeight={700}>
                {monthPending}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Đang thực hiện
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Weekday Header */}
        <Grid container spacing={1} mb={1}>
          {weekDays.map((day) => (
            <Grid item xs key={day}>
              <Typography 
                variant="subtitle2" 
                fontWeight={600}
                color="text.secondary"
                textAlign="center"
                py={1}
              >
                {day}
              </Typography>
            </Grid>
          ))}
        </Grid>

        {/* Calendar */}
        <Grid container spacing={1} sx={{justifyContent: 'start'}}>
          {calendarDays.map((date, index) => (
            <Grid item xs key={date.toISOString()} sx={{minWidth: '19%', maxWidth: '19%'}}>
              <Zoom in timeout={100 + index * 20}>
                <div>
                  <CalendarDay
                    date={date}
                    tasks={tasks}
                    energyLogs={energyLogs}
                    isCurrentMonth={isSameMonth(date, currentDate)}
                    onDayClick={handleDayClick}
                    currentEnergy={currentEnergy}
                  />
                </div>
              </Zoom>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Day Detail Dialog */}
      <DayDetailDialog
        open={dayDialogOpen}
        onClose={() => setDayDialogOpen(false)}
        selectedDate={selectedDate}
        tasks={tasks}
      />




      <TaskForm
        open={taskFormOpen}
        onClose={() => setTaskFormOpen(false)}
      />
    </Box>
  );
}
