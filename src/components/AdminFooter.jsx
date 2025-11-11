import React from 'react';
import { Box, Typography } from '@mui/material';
import '../styles/components/adminFooter.css';

export default function AdminFooter() {
  return (
    <Box component="footer" className=" admin-footer">
      <Typography variant="body2">
        Copyright © 2025 <strong className="footer-highlight">Kalolytic Solutions</strong>. All
        rights reserved.
      </Typography>
    </Box>
  );
}
