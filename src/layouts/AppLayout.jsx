import React, { useState } from 'react';
import { Container, Box, CssBaseline, AppBar, Toolbar, Typography, Avatar, Stack, IconButton, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Divider, useMediaQuery, Fade, Slide } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ListAltIcon from '@mui/icons-material/ListAlt';
import BatteryFullIcon from '@mui/icons-material/BatteryFull';
import PsychologyIcon from '@mui/icons-material/Psychology';
import ViewKanbanIcon from '@mui/icons-material/ViewKanban';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import InfoIcon from '@mui/icons-material/Info';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import { Link, useLocation } from 'react-router-dom';

import avatarUser from '../assets/images/image.png';
import hackathonGraphic from '../assets/hackathon-graphic.svg';

const drawerWidth = 260;
const transitionDuration = 300; 
const transitionEasing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';

export default function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const isDesktop = useMediaQuery('(min-width:1024px)');
  const navItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, to: '/' },
    { text: 'Tasks', icon: <ListAltIcon />, to: '/tasks' },
    { text: 'Energy Task Board', icon: <ViewKanbanIcon />, to: '/energy-board' },
    { text: 'Quản lý năng lượng', icon: <BatteryFullIcon />, to: '/energy' },
    { text: 'AI Panel', icon: <PsychologyIcon />, to: '/ai-test' },
    { text: 'Calendar', icon: <CalendarMonthIcon />, to: '/calendar' },
    { text: 'GPS Test', icon: <GpsFixedIcon />, to: '/gps-test' },
  ];

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'white' }}>
      {/* Header sidebar */}
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        p: 1.5,
        // borderBottom: '1px solid #f0f0f0',
      }}>
        <Box
          component="img"
          src={avatarUser}
          alt="Logo"
          sx={{
            width: 40,
            height: 40,
            mr: 1.5,
            border: '2px solid #e3f2fd',
            borderRadius: '50%',
            boxShadow: '0 2px 8px rgba(25, 118, 210, 0.15)'
          }}
        />
        <Typography variant="h6" fontWeight={500} color="#1565c0" sx={{ flexGrow: 1 }}>
          Student Todo
        </Typography>
        <IconButton
          onClick={toggleSidebar}
          sx={{
            p: 0.5,
            '&:hover': {
              bgcolor: '#f5f5f5',
              transform: 'scale(1.1)'
            },
            transition: 'all 0.4s ease'
          }}
        >
          <ChevronLeftIcon sx={{ fontSize: 24 }} />
        </IconButton>
      </Box>

      {/* Navigation Menu */}
      <Box sx={{ flexGrow: 1, p: 1 }}>
        <List sx={{ pt: 1 }}>
          {navItems.map((item, index) => (
            <Fade in={true} timeout={300 + index * 100} key={item.text}>
              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={Link}
                  to={item.to}
                  selected={location.pathname === item.to}
                  onClick={() => !isDesktop && setSidebarOpen(false)}
                  sx={{
                    borderRadius: 2,
                    mx: 1,
                    py: 1.5,
                    '&.Mui-selected': {
                      bgcolor: 'linear-gradient(135deg, #e3f2fd 0%, #f0f7ff 100%)',
                      color: '#1565c0',
                      fontWeight: 700,
                      boxShadow: '0 2px 8px rgba(25, 118, 210, 0.15)',
                      '& .MuiListItemIcon-root': { color: '#1565c0' }
                    },
                    '&:hover': {
                      bgcolor: '#f8f9ff',
                      transform: 'translateX(4px)',
                      boxShadow: '0 2px 12px rgba(25, 118, 210, 0.1)'
                    },
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  <ListItemIcon sx={{
                    color: location.pathname === item.to ? '#1565c0' : '#757575',
                    minWidth: 40,
                    transition: 'color 0.4s ease'
                  }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    sx={{
                      '& .MuiTypography-root': {
                        fontWeight: location.pathname === item.to ? 600 : 400,
                        fontSize: '0.95rem'
                      }
                    }}
                  />
                </ListItemButton>
              </ListItem>
            </Fade>
          ))}
        </List>
      </Box>

      {/* Footer */}
      <Box sx={{
        p: 2,
        textAlign: 'center',
        borderTop: '1px solid #f0f0f0',
        background: 'linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)'
      }}>
        <Typography variant="caption" color="#888" sx={{ fontSize: 12, fontWeight: 500 }}>
          NAVER Vietnam AI Hackathon
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc', display: 'flex' }}>
      <CssBaseline />

      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          borderRadius: 0,
          bgcolor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(224, 224, 224, 0.5)',
          color: 'black',
          zIndex: 1300,
          width: { lg: `calc(100% - ${isDesktop && sidebarOpen ? drawerWidth : 0}px)` },
          ml: { lg: isDesktop && sidebarOpen ? `${drawerWidth}px` : 0 },
          transition: `all ${transitionDuration}ms ${transitionEasing}`,
          boxShadow: '0 1px 20px rgba(0, 0, 0, 0.05)'
        }}
      >
        <Toolbar sx={{ minHeight: 70, px: 3 }}>
          <Stack direction="row" alignItems="center" spacing={2} sx={{ flexGrow: 1 }}>
            {!sidebarOpen &&
              <IconButton
                edge="start"
                color="inherit"
                aria-label="menu"
                onClick={toggleSidebar}
                sx={{
                  mr: 1,
                  p: 1,
                  '&:hover': {
                    bgcolor: '#f5f5f5',
                    transform: 'scale(1.05)'
                  },
                  transition: 'all 0.4s ease'
                }}
              >
                <MenuIcon fontSize="large" />
              </IconButton>
            }
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ display: { xs: 'none', sm: 'flex' } }}>
            <Box
              component="img"
              src={hackathonGraphic}
              alt="Hackathon"
              sx={{
                width: 32,
                height: 32,
                objectFit: 'contain'
              }}
            />
            <Typography
              variant="body1"
              sx={{
                color: '#666',
                fontWeight: 500,
                opacity: 0.8
              }}
            >
              NAVER Vietnam AI Hackathon
            </Typography>
          </Stack>
        </Toolbar>
      </AppBar>

      <Drawer
        variant={isDesktop ? 'persistent' : 'temporary'}
        anchor="left"
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            border: 'none',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            zIndex: 1200
          },
        }}
      >
        {drawer}
      </Drawer>

      {!isDesktop && sidebarOpen && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(0, 0, 0, 0.3)',
            zIndex: 1100,
            transition: 'opacity 0.4s ease'
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3 },
          mt: 9,
          ml: { lg: isDesktop && sidebarOpen ? `${drawerWidth}px` : 0 },
          transition: 'margin 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          minHeight: 'calc(100vh - 72px)',
          display: 'flex',
          width: '100%', 
          justifyContent: 'center',
          alignItems: 'center',
          // border: '1px solid black',
          background: 'white'
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: 1200,
            display: 'flex',
            justifyContent: 'center',
            // border: '1px solid black'
          }}
        >
          <Fade in={true} timeout={800}>
            <Box sx={{
              width: '100%',
              borderRadius: 2,
              border: '1px solid rgba(224, 224, 224, 0.5)',
              p: { xs: 3, sm: 4 },
              minHeight: '75vh',
              transition: 'all 0.4s ease',
              '&:hover': {
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
                transform: 'translateY(-2px)'
              }
            }}>
              {children}
            </Box>
          </Fade>
        </Box>
      </Box>
    </Box>
  );
}
