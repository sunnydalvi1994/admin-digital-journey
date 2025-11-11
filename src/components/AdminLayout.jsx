import React, { useState } from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import AdminHeader from './AdminHeader';
import AdminSidebar from './AdminSidebar';
import AdminFooter from './AdminFooter';
import '../styles/components/adminLayout.css';

export default function AdminLayout({ children }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <Box className="admin-layout">
      <AdminHeader toggleSidebar={toggleSidebar} />
      <AdminSidebar open={sidebarOpen} toggleSidebar={toggleSidebar} isMobile={isMobile} />
      <Box
        className="admin-content"
        sx={{
          marginLeft: !isMobile && sidebarOpen ? '240px' : 0,
          transition: 'margin-left 0.3s'
        }}
      >
        <Box className="admin-main">{children}</Box>
        <AdminFooter />
      </Box>
    </Box>
  );
}
