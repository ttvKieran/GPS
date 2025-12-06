import React from 'react';
// import { RouteObject } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import TaskList from '../pages/TaskList.jsx';
import EnergyManagement from '../pages/EnergyManagement.jsx';
import EnergyTaskBoard from '../pages/EnergyTaskBoard.jsx';
import AITestPage from '../pages/AITestPage.jsx';
import CalendarView from '../pages/CalendarView';
import GPSTestPage from '../pages/GPSTestPage.jsx';
import AppLayout from '../layouts/AppLayout.jsx';

const routes = [
  {
    path: '/',
    element: <AppLayout><Dashboard /></AppLayout>,
  },
  {
    path: '/tasks',
    element: <AppLayout><TaskList /></AppLayout>,
  },
  {
    path: '/energy-board',
    element: <AppLayout><EnergyTaskBoard /></AppLayout>,
  },
  {
    path: '/energy',
    element: <AppLayout><EnergyManagement /></AppLayout>,
  },
  {
    path: '/ai-test',
    element: <AppLayout><AITestPage /></AppLayout>,
  },
  {
    path: '/calendar',
    element: <AppLayout><CalendarView /></AppLayout>,
  },
  {
    path: '/gps-test',
    element: <GPSTestPage />,
  },
];

export default routes;
