import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import AdminLayout from '../../components/AdminLayout';

export default function Module2() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Module 2
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="body1" color="text.secondary">
          Module 2 content will be displayed here.
        </Typography>
      </Paper>
    </Box>
  );
}
