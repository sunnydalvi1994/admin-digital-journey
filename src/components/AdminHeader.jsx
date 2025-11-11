import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box
} from '@mui/material';
import { AccountCircle, Lock } from '@mui/icons-material';
import MenuIcon from '@mui/icons-material/Menu';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/images/kalolyticLogo.svg';
import '../styles/components/adminHeader.css';

export default function AdminHeader({ toggleSidebar }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleChangePassword = () => {
    handleMenuClose();
    navigate('/admin/change-password');
  };

  const handleLogout = () => {
    handleMenuClose();
    navigate('/');
  };

  return (
    <AppBar position="fixed" className="admin-header">
      <Toolbar className="admin-toolbar">
        <Typography variant="h6" component="div" sx={{ flexGrow: 0, mr: 2 }}>
          <img
            src={logo}
            className="admin-logo"
            alt="Logo"
            onClick={() => navigate('/admin/dashboard')}
          />
        </Typography>
        <IconButton
          edge="start"
          color="inherit"
          aria-label="menu"
          onClick={toggleSidebar}
          className="menu-icon"
        >
          <MenuIcon />
        </IconButton>

        <Box sx={{ flexGrow: 1 }} />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="body2">Work</Typography>
          <IconButton color="inherit" onClick={handleMenuOpen}>
            <Avatar className='account-icon' >
              <AccountCircle />
            </Avatar>
          </IconButton>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem onClick={handleChangePassword}>
            <Lock sx={{ mr: 1, fontSize: 20 }} /> Change Password
          </MenuItem>
          <MenuItem onClick={handleLogout}>Logout</MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
