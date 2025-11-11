import React, { useRef, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { MdAccountCircle } from 'react-icons/md';
import { Button, Box, Divider, MenuItem, Typography, IconButton, Popover } from '@mui/material';

// Remove unused imports
// import { Icon } from '@iconify/react';
// import personFill from '@iconify/icons-eva/person-fill';
// import MenuPopover from './MenuPopover';

const MENU_OPTIONS = [
  {
    label: 'Login',
    path: '/login'
  }
];

export default function AccountPopover() {
  const anchorRef = useRef(null);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };
  const handleAccountClick = () => {
    handleClose();
    setTimeout(() => {
      navigate('/login', { replace: true });
    }, 100);
  };
  return (
    <>
      <IconButton
        ref={anchorRef}
        size="large"
        onClick={handleOpen}
        sx={{ marginRight: '-0.75rem', color: 'white' }}
      >
        <MdAccountCircle size={24} />
      </IconButton>

      <Popover
        open={open}
        onClose={handleClose}
        anchorEl={anchorRef.current}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{
          width: 220,
          '& .MuiPopover-paper': {
            width: 220,
            marginTop: 1
          }
        }}
      >
        <Box sx={{ my: 1.5, px: 2.5 }}>
          <Typography variant="subtitle1" noWrap>
            Admin Account
          </Typography>
        </Box>

        <Divider sx={{ my: 1 }} />

        {MENU_OPTIONS.map((option) => (
          <MenuItem
            key={option.label}
            onClick={handleAccountClick}
            sx={{ typography: 'body2', py: 1, px: 2.5 }}
          >
            {option.label}
          </MenuItem>
        ))}

        {/* <Box sx={{ p: 2, pt: 1.5 }}>
          <Button fullWidth color="inherit" variant="outlined" onClick={handleClose}>
            Logout
          </Button>
        </Box> */}
      </Popover>
    </>
  );
}
