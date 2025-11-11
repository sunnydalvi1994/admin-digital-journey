import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  TextField,
  InputAdornment,
  Chip,
  Tooltip
} from '@mui/material';
import { Search, Visibility, Edit, MoreVert } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import '../../styles/pages/adminDashboard.css';

const mockLeadsData = [
  {
    applicationId: 'LN2410258053',
    name: 'Ramesh Kumar',
    status: 'Partial Completed',
    completedPercent: 60,
    branch: 'Delhi',
    loan: 'Home Loan',
    lastUpdated: '2024-05-09T10:15:27'
  },
  {
    applicationId: 'LN2410258054',
    name: 'Priya Sharma',
    status: 'Pending',
    completedPercent: 20,
    branch: 'Mumbai',
    loan: 'Vehicle Loan',
    lastUpdated: '2024-05-08T14:30:45'
  },
  {
    applicationId: 'LN2410258055',
    name: 'Amit Patel',
    status: 'Completed',
    completedPercent: 100,
    branch: 'Bangalore',
    loan: 'Personal Loan',
    lastUpdated: '2024-05-07T09:20:15'
  }
];

export default function Dashboard() {
  const [leads, setLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setLeads(mockLeadsData);
  }, []);

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return '#f6cac2ff';
      case 'partial completed':
        return '#aab1aaff';
      case 'completed':
        return '#8dc58dff';
      default:
        return '#757575';
    }
  };

  const filteredLeads = leads.filter((lead) =>
    Object.values(lead).some((value) =>
      value.toString().toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <Box className="dashboard-container">
      <Box className="dashboard-header">
        <Typography variant="h6" className="dashboard-title">
          Module-One
        </Typography>
        <Typography variant="body2" className="breadcrumb">
          Dashboard / Module-One
        </Typography>
      </Box>

      <Paper className="dashboard-paper">
        <Box className="search-container">
          <TextField
            placeholder="Search Leads"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              )
            }}
            className="search-field"
          />
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow className="table-header-row">
                <TableCell>Application ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Completed %</TableCell>
                <TableCell>Branch</TableCell>
                <TableCell>Loan</TableCell>
                <TableCell>Last Updated On</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredLeads.map((lead) => (
                <TableRow key={lead.applicationId} className="table-row">
                  <TableCell>{lead.applicationId}</TableCell>
                  <TableCell>{lead.name}</TableCell>
                  <TableCell>
                    <Chip
                      label={lead.status}
                      size="small"
                      sx={{
                        backgroundColor: getStatusColor(lead.status),
                        color: '#fff',
                        fontWeight: 500
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box className="progress-container">
                      <Box className="progress-bar" sx={{ width: `${lead.completedPercent}%` }} />
                      <Typography variant="caption">{lead.completedPercent}%</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{lead.branch}</TableCell>
                  <TableCell>{lead.loan}</TableCell>
                  <TableCell>
                    {new Date(lead.lastUpdated).toLocaleString('en-IN', {
                      year: 'numeric',
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </TableCell>
                  <TableCell align="center">
                    <Box className="action-buttons">
                      <Tooltip title="View Details" arrow placement="top">
                        <IconButton
                          size="small"
                          className="action-btn view-btn"
                          onClick={() => navigate(`/admin/details/${lead.applicationId}`)}
                        >
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit Application" arrow placement="top">
                        <IconButton size="small" className="action-btn edit-btn">
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="More Options" arrow placement="top">
                        <IconButton size="small" className="action-btn more-btn">
                          <MoreVert fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
