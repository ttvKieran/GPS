import React, { useState, useMemo, useEffect } from 'react';
import { 
  Box, Typography, Grid, Card, CardContent, Chip, Stack, Avatar, IconButton, 
  Fab, TextField, MenuItem, FormControl, InputLabel, Select, 
  Button, Fade, Grow, Divider, InputAdornment, Tooltip, Paper, Pagination
} from '@mui/material';
import { useTaskContext } from '../contexts/TaskContext';
import { rankTasksByEnergy } from '../utils/aiService';
import { formatDate } from '../utils/dateUtils';
import TaskItem from '../components/TaskItem';
import TaskForm from '../components/TaskForm';
import AddIcon from '@mui/icons-material/Add';
import FilterListIcon from '@mui/icons-material/FilterList';
import SearchIcon from '@mui/icons-material/Search';
import SortIcon from '@mui/icons-material/Sort';
import ListAltIcon from '@mui/icons-material/ListAlt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import OverdueIcon from '@mui/icons-material/Schedule';
import BatteryFullIcon from '@mui/icons-material/BatteryFull';
import AutoAwesome from '@mui/icons-material/AutoAwesome';

export default function TaskList() {
  const { 
    tasks, 
    currentEnergy, 
    getEnergyBasedSuggestions,
    getEnergyLevelKey,
    ENERGY_LEVELS, 
    TASK_TYPES,
    getTaskAnalytics
  } = useTaskContext();
  
  const [openTaskForm, setOpenTaskForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterEnergy, setFilterEnergy] = useState('all');
  const [sortBy, setSortBy] = useState('dueDate');
  const [aiOrder, setAiOrder] = useState(null); // array ids khi dùng AI sort
  const [aiSorting, setAiSorting] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Pagination
  const [page, setPage] = useState(1); // 1
  const [pageSize, setPageSize] = useState(10);
  const pageSizeOptions = [5, 10, 20, 50];

  const suggestions = getEnergyBasedSuggestions();

  const filteredTasks = useMemo(() => {
    let filtered = tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           task.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || task.type === filterType;
      const matchesStatus = filterStatus === 'all' || 
                           (filterStatus === 'completed' && task.status === 'completed') ||
                           (filterStatus === 'pending' && task.status === 'pending') ||
                           (filterStatus === 'overdue' && task.status === 'pending' && new Date(task.dueDate) < new Date());
      const matchesEnergy = filterEnergy === 'all' || task.energyRequired === filterEnergy;
      
      return matchesSearch && matchesType && matchesStatus && matchesEnergy;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'ai': {
          if (aiOrder && aiOrder.length) {
            const aiIndex = (id) => {
              const idx = aiOrder.indexOf(id);
              return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
            };
            return aiIndex(a.id) - aiIndex(b.id);
          }
          // fallback
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          const pdiff = (priorityOrder[b.priority]||1) - (priorityOrder[a.priority]||1);
          if (pdiff !== 0) return pdiff;
          return new Date(a.dueDate) - new Date(b.dueDate);
        }
        case 'dueDate':
          return new Date(a.dueDate) - new Date(b.dueDate);
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'title':
          return a.title.localeCompare(b.title);
        case 'type':
          return a.type.localeCompare(b.type);
        case 'energy':
          const energyOrder = { high: 3, medium: 2, low: 1 };
          return energyOrder[b.energyRequired] - energyOrder[a.energyRequired];
        default:
          return 0;
      }
    });

    return filtered;
  }, [tasks, searchTerm, filterType, filterStatus, filterEnergy, sortBy]);

  const handleAISort = async () => {
    try {
      setAiSorting(true);
      const result = await rankTasksByEnergy(filteredTasks, currentEnergy);
      if (result.success) {
        setAiOrder(result.order);
        setSortBy('ai');
        setPage(1);
      }
    } catch (e) {
      console.warn('AI sort error:', e);
    } finally {
      setAiSorting(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [searchTerm, filterType, filterStatus, filterEnergy, sortBy]);

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(filteredTasks.length / pageSize));
    if (page > maxPage) setPage(maxPage);
  }, [filteredTasks.length, pageSize]);


  const paginatedTasks = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredTasks.slice(start, start + pageSize);
  }, [filteredTasks, page, pageSize]);
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const pendingTasks = tasks.filter(t => t.status === 'pending').length;
  const overdueTasks = tasks.filter(t => t.status === 'pending' && new Date(t.dueDate) < new Date()).length;

  const handleEditTask = (task) => {
    setEditingTask(task);
    setOpenTaskForm(true);
  };

  const handleCloseForm = () => {
    setOpenTaskForm(false);
    setEditingTask(null);
  };

  const StatCard = ({ title, value, icon, color, delay = 0 }) => (
    <Grow in={true} timeout={500 + delay * 100}>
      <Card sx={{
        background: `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`,
        border: `1px solid ${color}30`,
        borderRadius: 2,
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 4px 12px ${color}25`
        }
      }}>
        <CardContent sx={{ p: 2 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar sx={{ bgcolor: `${color}20`, color: color, width: 40, height: 40 }}>
              {icon}
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight={700} color={color}>
                {value}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {title}
              </Typography>
            </Box>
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
              <ListAltIcon />
            </Avatar>
            <Box>
              <Typography variant="h4" fontWeight={800} sx={{
                background: 'linear-gradient(135deg, #1565c0 0%, #1976d2 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                Danh sách nhiệm vụ
              </Typography>
              <Typography variant="body1" color="text.secondary" fontWeight={500}>
                Quản lý nhiệm vụ dựa trên năng lượng cá nhân
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Fade>
      <Paper 
        elevation={0} 
        sx={{ 
          position: 'sticky', 
          top: 0, 
          zIndex: 10, 
          bgcolor: 'background.paper', 
          borderBottom: '1px solid', 
          borderColor: 'divider', 
          py: 1, 
          mb: 2 
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, px: 1 }}>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />} 
            onClick={() => setOpenTaskForm(true)}
          >
            Thêm nhiệm vụ
          </Button>
        </Box>
      </Paper>

      {/* Current Energy  */}
      <Fade in={true} timeout={600}>
        <Paper elevation={1} sx={{ p: 2, mb: 3, bgcolor: 'primary.50', borderRadius: 2 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <BatteryFullIcon sx={{ color: ENERGY_LEVELS[getEnergyLevelKey(currentEnergy)]?.color }} />
            <Typography variant="body1">
              <strong>Năng lượng hiện tại:</strong> {ENERGY_LEVELS[getEnergyLevelKey(currentEnergy)]?.label}
            </Typography>
          </Stack>
        </Paper>
      </Fade>

      {/* Statistic */}
      <Grid container spacing={2} mb={4} sx={{justifyContent: 'space-evenly'}}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Tổng nhiệm vụ" 
            value={totalTasks} 
            icon={<ListAltIcon />} 
            color="#1976d2"
            delay={0}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Hoàn thành" 
            value={completedTasks} 
            icon={<CheckCircleIcon />} 
            color="#2e7d32"
            delay={1}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Đang thực hiện" 
            value={pendingTasks} 
            icon={<PendingIcon />} 
            color="#ed6c02"
            delay={2}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Quá hạn" 
            value={overdueTasks} 
            icon={<OverdueIcon />} 
            color="#d32f2f"
            delay={3}
          />
        </Grid>
      </Grid>

      {/* Filter and Search */}
      <Fade in={true} timeout={1000}>
        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={700} mb={2}>
              <FilterListIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Lọc và tìm kiếm
            </Typography>
            <Grid container spacing={2} alignItems="center">
              {/* Search */}
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Tìm kiếm nhiệm vụ..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              {/* Filter with Type */}
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Loại</InputLabel>
                  <Select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    label="Loại"
                  >
                    <MenuItem value="all">Tất cả</MenuItem>
                    {Object.entries(TASK_TYPES).map(([key, config]) => (
                      <MenuItem key={key} value={key}>
                        {config.icon} {config.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Filter with Status */}
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Trạng thái</InputLabel>
                  <Select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    label="Trạng thái"
                  >
                    <MenuItem value="all">Tất cả</MenuItem>
                    <MenuItem value="pending">Đang thực hiện</MenuItem>
                    <MenuItem value="completed">Hoàn thành</MenuItem>
                    <MenuItem value="overdue">Quá hạn</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Năng lượng</InputLabel>
                  <Select
                    value={filterEnergy}
                    onChange={(e) => setFilterEnergy(e.target.value)}
                    label="Năng lượng"
                  >
                    <MenuItem value="all">Tất cả</MenuItem>
                    {Object.entries(ENERGY_LEVELS).map(([key, config]) => (
                      <MenuItem key={key} value={config.value}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <BatteryFullIcon sx={{ color: config.color, fontSize: 16 }} />
                          {config.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Sort */}
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Sắp xếp</InputLabel>
                  <Select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    label="Sắp xếp"
                    startAdornment={<SortIcon sx={{ mr: 1 }} />}
                  >
                    <MenuItem value="dueDate">Hạn cuối</MenuItem>
                    <MenuItem value="priority">Ưu tiên</MenuItem>
                    <MenuItem value="energy">Năng lượng</MenuItem>
                    <MenuItem value="title">Tiêu đề</MenuItem>
                    <MenuItem value="type">Loại</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={1}>
                <Typography variant="body2" color="text.secondary">
                  {filteredTasks.length} nhiệm vụ
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Fade>

      {/*  Suggestions */}
      {/* 1 button khi click sẽ cho AI sắp xếp công việc người dùng hiệu quả theo mức năng lượng */}
      <Fade in={true} timeout={1200}>
        <Card sx={{ mb: 3, borderRadius: 2, bgcolor: 'warning.50' }}>
          <CardContent sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="subtitle1" fontWeight={600} sx={{ display: 'flex', alignItems: 'center' }}>
              <AutoAwesome sx={{ mr: 1, verticalAlign: 'middle' }} />
              Sắp xếp thông minh theo năng lượng hiện tại
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button 
                variant="contained" 
                color="primary" 
                startIcon={<AutoAwesome />} 
                onClick={handleAISort}
                disabled={aiSorting}
              >
                {aiSorting ? 'Đang sắp xếp…' : 'Sắp xếp bằng AI'}
              </Button>
              {sortBy === 'ai' && (
                <Button variant="text" onClick={() => setSortBy('dueDate')}>
                  Trở về sắp xếp theo hạn
                </Button>
              )}
            </Stack>
          </CardContent>
        </Card>
      </Fade>

      {filteredTasks.length > 0 && (
        <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">
            Hiển thị {Math.min((page - 1) * pageSize + 1, filteredTasks.length)}–{Math.min(page * pageSize, filteredTasks.length)} trên {filteredTasks.length} nhiệm vụ
          </Typography>
          <Stack direction="row" alignItems="center" spacing={2}>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Mỗi trang</InputLabel>
              <Select
                value={pageSize}
                label="Mỗi trang"
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              >
                {pageSizeOptions.map((opt) => (
                  <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Pagination
              count={Math.max(1, Math.ceil(filteredTasks.length / pageSize))}
              page={page}
              onChange={(e, value) => setPage(value)}
              shape="rounded"
              color="primary"
              size="small"
              showFirstButton
              showLastButton
            />
          </Stack>
        </Box>
      )}

      {/* Tasks List */}
      <Grid container spacing={2}>
        {paginatedTasks.length > 0 ? (
          paginatedTasks.map((task, index) => (
            <Grid item xs={12} key={task.id} sx={{width:'100%'}}>
              <Grow in={true} timeout={800 + index * 100}>
                <div>
                  <TaskItem 
                    task={task} 
                    onEdit={() => handleEditTask(task)}
                    index={index}
                  />
                </div>
              </Grow>
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Card sx={{ borderRadius: 2, textAlign: 'center', p: 4 }}>
              <Typography variant="h6" color="text.secondary" mb={2}>
                Không tìm thấy nhiệm vụ nào
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                {searchTerm || filterType !== 'all' || filterStatus !== 'all' || filterEnergy !== 'all' 
                  ? 'Thử điều chỉnh bộ lọc để xem nhiều kết quả hơn'
                  : 'Bạn chưa có nhiệm vụ nào. Hãy tạo nhiệm vụ đầu tiên!'}
              </Typography>
              <Button 
                variant="contained" 
                startIcon={<AddIcon />}
                onClick={() => setOpenTaskForm(true)}
              >
                Tạo nhiệm vụ đầu tiên
              </Button>
            </Card>
          </Grid>
        )}
      </Grid>
      {filteredTasks.length > pageSize && (
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Pagination
            count={Math.max(1, Math.ceil(filteredTasks.length / pageSize))}
            page={page}
            onChange={(e, value) => setPage(value)}
            shape="rounded"
            color="primary"
            showFirstButton
            showLastButton
          />
        </Box>
      )}

      <TaskForm 
        open={openTaskForm} 
        onClose={handleCloseForm}
        task={editingTask}
      />
    </Box>
  );
}
