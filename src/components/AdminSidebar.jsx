import React from 'react';
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Box, IconButton } from '@mui/material';
import { Dashboard, ViewList, Settings, People, ChevronLeft } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/components/adminSidebar.css';

export default function AdminSidebar({ open, toggleSidebar, isMobile }) {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { text: 'Module 1', icon: <People />, path: '/admin/dashboard' },
    { text: 'Module 2', icon: <ViewList />, path: '/admin/module2' },
    { text: 'Module 3', icon: <Settings />, path: '/admin/module3' }
  ];

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'persistent'}
      anchor="left"
      open={open}
      onClose={toggleSidebar}
      className="admin-sidebar"
      classes={{ paper: 'admin-sidebar-paper' }}
    >
      <Box className="sidebar-header">
        {isMobile && (
          <IconButton onClick={toggleSidebar}>
            <ChevronLeft />
          </IconButton>
        )}
      </Box>
      <List className="sidebar-list">
        {menuItems.map((item) => (
          <ListItem
            button
            key={item.text}
            onClick={() => {
              navigate(item.path);
              if (isMobile) toggleSidebar();
            }}
            className={location.pathname === item.path ? 'active' : ''}
          >
            <ListItemIcon className="sidebar-icon">{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
}
