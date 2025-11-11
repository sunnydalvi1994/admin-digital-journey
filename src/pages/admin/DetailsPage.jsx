import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Divider,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  TextField,
  FormControl,
  DialogActions
} from '@mui/material';
import { useParams } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import '../../styles/pages/adminDetails.css';
import '../../styles/pages/adminDashboard.css';
import { MoreVert } from '@mui/icons-material';

const mockApplicationData = {
  loanDetails: {
    applicationId: 'LN2410258053',
    loanType: 'Home Loan',
    loanSubtype: 'New Home Loan',
    loanAmount: '₹50,00,000',
    tenure: '20 years',
    interestRate: '8.5% p.a.',
    status: 'Partial Completed',
    branch: 'Delhi'
  },
  personalDetails: {
    fullName: 'Ramesh Kumar',
    dateOfBirth: '15-06-1985',
    gender: 'Male',
    email: 'ramesh.kumar@example.com',
    mobile: '+91 9876543210',
    panNumber: 'ABCDE1234F',
    aadharNumber: 'XXXX-XXXX-5678',
    address: '123, MG Road, New Delhi - 110001'
  },
  incomeDetails: {
    employmentType: 'Salaried',
    employerName: 'Tech Solutions Pvt Ltd',
    designation: 'Senior Software Engineer',
    monthlyIncome: '₹1,20,000',
    annualIncome: '₹14,40,000',
    workExperience: '8 years',
    bankName: 'HDFC Bank',
    accountNumber: 'XXXX-XXXX-4567'
  }
};

export default function DetailsPage() {
  const { applicationId } = useParams();
  const [data, setData] = useState(null);

  // New dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [branchValue, setBranchValue] = useState('');
  const [rejected, setRejected] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    // Simulate API call
    setData(mockApplicationData);
  }, [applicationId]);

  useEffect(() => {
    if (data) {
      setBranchValue(data.loanDetails?.branch || '');
    }
  }, [data]);

  if (!data) return null;

  const openDialog = () => setDialogOpen(true);
  const closeDialog = () => setDialogOpen(false);

  const handleSubmitDialog = () => {
    const payload = {
      applicationId,
      branch: branchValue,
      rejected,
      invalid,
      remarks
    };

    // TODO: call API to save these details
    console.log('View Details dialog submit:', payload);

    // close dialog after submit
    closeDialog();
  };

  const DetailCard = ({ title, details }) => (
    <Paper className="detail-card">
      <Typography variant="h6" className="card-title">
        {title}
      </Typography>
      <Box style={{ display: 'flex', flexWrap: 'wrap', padding: '16px' }}>
        {Object.entries(details).map(([key, value]) => (
          <Box className="detail-item" style={{ flex: '1 1 50%' }} key={key}>
            <Box size={{ md: 6 }} className="detail-box">
              <Typography variant="caption" className="detail-label">
                {key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())}
              </Typography>
              <Typography variant="body1" className="detail-value">
                {value}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Paper>
  );

  return (
    <>
      <Box className="details-container">
        <Box className="dashboard-header">
          <Typography variant="h6" className="dashboard-title">
            Application Details
          </Typography>
          <Typography variant="body2" className="breadcrumb">
            Dashboard /Module-One / {applicationId}
          </Typography>
        </Box>

        <Grid container spacing={3} sx={{ mt: 5 }}>
          <Box className="action-buttons">
            <Tooltip title="Update" arrow placement="top">
              <IconButton
                size="small"
                className="squareIconButton"
                onClick={openDialog} // open the dialog on click
              >
                <MoreVert fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>

          <Grid size={{ md: 12 }}>
            <DetailCard title="Loan Details" details={data.loanDetails} />
          </Grid>
          <Grid size={{ md: 12 }}>
            <DetailCard title="Personal Details" details={data.personalDetails} />
          </Grid>
          <Grid size={{ md: 12 }}>
            <DetailCard title="Income Details" details={data.incomeDetails} />
          </Grid>
        </Grid>

        {/* Dialog for View Details */}
      </Box>
      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        fullWidth
        maxWidth="sm"
        disableScrollLock
        keepMounted
      >
        <DialogTitle>Update Application</DialogTitle>
        <DialogContent dividers>
          <FormControl fullWidth margin="normal">
            <InputLabel id="branch-label">Set Branch</InputLabel>
            <Select
              labelId="branch-label"
              value={branchValue}
              label="Set Branch"
              onChange={(e) => setBranchValue(e.target.value)}
            >
              {/* sample branch options - replace or extend as needed */}
              <MenuItem value="Delhi">Delhi</MenuItem>
              <MenuItem value="Mumbai">Mumbai</MenuItem>
              <MenuItem value="Bengaluru">Bengaluru</MenuItem>
              <MenuItem value="Chennai">Chennai</MenuItem>
            </Select>
          </FormControl>

          <FormControlLabel
            control={
              <Checkbox
                checked={rejected}
                onChange={(e) => setRejected(e.target.checked)}
                color="primary"
              />
            }
            label="Rejected"
            sx={{ mt: 1 }}
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={invalid}
                onChange={(e) => setInvalid(e.target.checked)}
                color="primary"
              />
            }
            label="Invalid"
            sx={{ mt: 1 }}
          />

          <TextField
            label="Remarks (optional)"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            fullWidth
            multiline
            rows={3}
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog} className="prev-btn" color="primary" variant="outlined">
            Cancel
          </Button>
          <Button
            onClick={handleSubmitDialog}
            className="next-btn"
            color="primary"
            variant="contained"
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
