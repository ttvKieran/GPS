import React, { useState } from 'react';
import { Box, Typography, useMediaQuery, Grid, Paper, Chip, Stack, Card, CardContent, LinearProgress, Avatar, Fade, Grow, Tabs, Tab } from '@mui/material';
import { useTaskContext } from '../contexts/TaskContext';
import { formatDate } from '../utils/dateUtils';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import SchoolIcon from '@mui/icons-material/School';
import WorkIcon from '@mui/icons-material/Work';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ErrorBoundary from '../components/ErrorBoundary';

export default function Dashboard() {
  const { tasks, getTaskAnalytics } = useTaskContext();
  const [currentTab, setCurrentTab] = useState(0);
  const isDesktop = useMediaQuery('(min-width:1024px)');
  
  const analytics = getTaskAnalytics();
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pending = tasks.filter(t => t.status === 'pending').length;
  const overdue = tasks.filter(t => t.status === 'pending' && new Date(t.dueDate) < new Date()).length;
  const completionRate = analytics.completionRate;
  
  const byType = analytics.tasksByType;

  const nextTasks = tasks
    .filter(t => t.status === 'pending' && new Date(t.dueDate) > new Date())
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 3);

  const recentTasks = tasks
    .filter(t => t.status === 'completed')
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
    .slice(0, 3);

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const StatCard = ({ title, value, icon, color, delay = 0 }) => (
    <Grow in={true} timeout={500 + delay * 100}>
      <Card sx={{
        height: '100%',
        background: `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`,
        border: `1px solid ${color}30`,
        borderRadius: 3,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 8px 25px ${color}25`,
          borderColor: `${color}50`
        }
      }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Box>
              <Typography variant="body2" color="text.secondary" fontWeight={500} mb={1}>
                {title}
              </Typography>
              <Typography variant="h3" fontWeight={800} color={color} sx={{ lineHeight: 1 }}>
                {value}
              </Typography>
            </Box>
            <Avatar sx={{ 
              bgcolor: `${color}20`, 
              color: color, 
              width: 56, 
              height: 56,
              '& svg': { fontSize: 28 }
            }}>
              {icon}
            </Avatar>
          </Stack>
        </CardContent>
      </Card>
    </Grow>
  );

  return (
    <Box>
      {/* Header */}
      <Fade in={true} timeout={800}>
        <Box sx={{ mb: 4 }}>
          <Stack direction="row" alignItems="center" spacing={2} mb={2}>
            <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
              <DashboardIcon />
            </Avatar>
            <Box>
              <Typography variant="h4" fontWeight={800} sx={{
                background: 'linear-gradient(135deg, #1565c0 0%, #1976d2 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                Dashboard
              </Typography>
              <Typography variant="body1" color="text.secondary" fontWeight={500}>
                Tổng quan công việc và quản lý năng lượng
              </Typography>
            </Box>
          </Stack>

          {/* Tab */}
          <Tabs 
            value={currentTab} 
            onChange={handleTabChange}
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab 
              icon={<AssignmentIcon />} 
              label="Tổng quan nhiệm vụ"
              iconPosition="start"
            />
          </Tabs>
        </Box>
      </Fade>

      {/* Tab Content */}
      {currentTab === 0 && (
        <Box>
          {/* Statistics Cards */}
          <Grid container spacing={3} mb={4} sx={{justifyContent: 'space-evenly'}}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard 
                title="Tổng nhiệm vụ" 
                value={total} 
                icon={<AssignmentIcon />} 
                color="#1976d2"
                delay={0}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard 
                title="Đã hoàn thành" 
                value={completed} 
                icon={<CheckCircleIcon />} 
                color="#2e7d32"
                delay={1}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard 
                title="Đang thực hiện" 
                value={pending} 
                icon={<PendingIcon />} 
                color="#ed6c02"
                delay={2}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard 
                title="Quá hạn" 
                value={overdue} 
                icon={<TrendingUpIcon />} 
                color="#d32f2f"
                delay={3}
              />
            </Grid>
          </Grid>

          {/* Progress Section */}
          <Fade in={true} timeout={1000}>
            <Card sx={{ mb: 4, borderRadius: 3, border: '1px solid #e0e0e0' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>Tiến độ hoàn thành</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ width: '100%', mr: 2 }}>
                    <LinearProgress 
                      variant="determinate" 
                      value={completionRate} 
                      sx={{ 
                        height: 12, 
                        borderRadius: 6,
                        bgcolor: '#f0f0f0',
                        '& .MuiLinearProgress-bar': {
                          borderRadius: 6,
                          background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)'
                        }
                      }} 
                    />
                  </Box>
                  <Typography variant="h6" fontWeight={700} color="primary.main">
                    {completionRate}%
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Bạn đã hoàn thành {completed} trong tổng số {total} nhiệm vụ
                </Typography>
              </CardContent>
            </Card>
          </Fade>

          {/* Task Categories */}
          <Fade in={true} timeout={1200}>
            <Card sx={{ mb: 4, borderRadius: 3, border: '1px solid #e0e0e0' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} mb={3}>Phân loại nhiệm vụ</Typography>
                <Grid container spacing={2} sx={{justifyContent: 'space-between'}}>
                  {Object.entries(byType).map(([type, count], index) => (
                    <Grid item xs={12} sm={4} key={type} sx={{minWidth: '150px'}}>
                      <Grow in={true} timeout={800 + index * 200}>
                        <Box sx={{
                          p: 2,
                          borderRadius: 2,
                          border: `2px solid`,
                          borderColor: 'primary.main',
                          bgcolor: 'primary.main',
                          color: 'white',
                          textAlign: 'center',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'scale(1.05)',
                            boxShadow: 3
                          }
                        }}>
                          <Avatar sx={{ 
                            bgcolor: 'rgba(255,255,255,0.2)', 
                            color: 'white',
                            mx: 'auto',
                            mb: 1,
                            width: 48,
                            height: 48
                          }}>
                            <AssignmentIcon />
                          </Avatar>
                          <Typography variant="h4" fontWeight={800}>{count}</Typography>
                          <Typography variant="body2" fontWeight={600}>{type}</Typography>
                        </Box>
                      </Grow>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Fade>

          {/* Recent and Upcoming */}
          <Grid container spacing={3} sx={{justifyContent: 'space-between'}}>
            {/* Upcoming*/}
            <Grid item xs={12} md={6} sx={{maxWidth:isDesktop ? '48%' : '100%'}}>
              <Fade in={true} timeout={1400}>
                <Card sx={{ borderRadius: 3, border: '1px solid #e0e0e0', height: 'fit-content' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" alignItems="center" spacing={2} mb={2}>
                      <Avatar sx={{ bgcolor: 'warning.main' }}>
                        <CalendarTodayIcon />
                      </Avatar>
                      <Typography variant="h6" fontWeight={700}>Nhiệm vụ sắp tới</Typography>
                    </Stack>
                    {nextTasks.length > 0 ? (
                      <Stack spacing={2}>
                        {nextTasks.map((task, index) => (
                          <Grow in={true} timeout={1000 + index * 200} key={task.id}>
                            <Paper elevation={1} sx={{ 
                              p: 2, 
                              borderRadius: 2,
                              border: '1px solid #f0f0f0',
                              '&:hover': { 
                                boxShadow: 2,
                                borderColor: '#e0e0e0'
                              },
                              transition: 'all 0.3s ease'
                            }}>
                              <Typography variant="subtitle2" fontWeight={600} mb={0.5}>
                                {task.title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" mb={1}>
                                {task.description}
                              </Typography>
                              <Stack direction="row" alignItems="center" justifyContent="space-between">
                                <Chip 
                                  label={task.type} 
                                  color="primary" 
                                  size="small"
                                />
                                <Typography variant="caption" color="text.secondary">
                                  {formatDate(task.dueDate)}
                                </Typography>
                              </Stack>
                            </Paper>
                          </Grow>
                        ))}
                      </Stack>
                    ) : (
                      <Typography variant="body2" color="text.secondary" textAlign="center" py={2}>
                        Không có nhiệm vụ sắp tới
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Fade>
            </Grid>

            <Grid item xs={12} md={6} sx={{maxWidth:isDesktop ? '48%' : '100%'}}>
              <Fade in={true} timeout={1600}>
                <Card sx={{ borderRadius: 3, border: '1px solid #e0e0e0', height: 'fit-content' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" alignItems="center" spacing={2} mb={2}>
                      <Avatar sx={{ bgcolor: 'success.main' }}>
                        <CheckCircleIcon />
                      </Avatar>
                      <Typography variant="h6" fontWeight={700}>Hoàn thành gần đây</Typography>
                    </Stack>
                    {recentTasks.length > 0 ? (
                      <Stack spacing={2}>
                        {recentTasks.map((task, index) => (
                          <Grow in={true} timeout={1200 + index * 200} key={task.id}>
                            <Paper elevation={1} sx={{ 
                              p: 2, 
                              borderRadius: 2,
                              border: '1px solid #f0f0f0',
                              bgcolor: '#f8fff8',
                              '&:hover': { 
                                boxShadow: 2,
                                borderColor: '#e0e0e0'
                              },
                              transition: 'all 0.3s ease'
                            }}>
                              <Typography variant="subtitle2" fontWeight={600} mb={0.5}>
                                {task.title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" mb={1}>
                                {task.description}
                              </Typography>
                              <Stack direction="row" alignItems="center" justifyContent="space-between">
                                <Chip 
                                  label={task.type} 
                                  color="success" 
                                  size="small"
                                />
                                <Typography variant="caption" color="text.secondary">
                                  {formatDate(task.completedAt)}
                                </Typography>
                              </Stack>
                            </Paper>
                          </Grow>
                        ))}
                      </Stack>
                    ) : (
                      <Typography variant="body2" color="text.secondary" textAlign="center" py={2}>
                        Chưa có nhiệm vụ hoàn thành
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Fade>
            </Grid>
          </Grid>
        </Box>
      )}
    </Box>
  );
}
