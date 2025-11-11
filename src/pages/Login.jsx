import React from 'react';
import {
  Grid,
  Box,
  TextField,
  Typography,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Paper
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import '../styles/pages/login.css';
import loginIllustration from '../assets/images/login-left.png';

const LoginPage = () => {
  const [showPassword, setShowPassword] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const navigate = useNavigate();

  const handleLogin = () => {
    // Simple validation (you can enhance this with actual API call)
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    // Mock login - replace with actual API call
    if (email && password.length >= 6) {
      toast.success('Login successful!');
      navigate('/admin/dashboard');
    } else {
      toast.error('Invalid credentials');
    }
  };

  return (
    <Grid container className="login-container">
      {/* Left Side Illustration */}
      <Grid size={{ xs: 12, sm: 6, md: 7 }} className="login-left">
        <img src={loginIllustration} alt="Login Illustration" className="login-image" />
        <Box className="background-overlay"></Box>
      </Grid>

      {/* Right Side Form */}
      <Grid size={{ xs: 12, sm: 6, md: 5 }} className="login-right">
        <Paper elevation={3} className="login-card">
          <Typography variant="h5" className="login-title">
            Digital Journey Login
          </Typography>
          <Typography variant="subtitle2" className="login-subtitle">
            by Kalolytic
          </Typography>

          <Typography variant="h6" className="signin-heading">
            Sign In
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Enter your credentials
          </Typography>

          {/* Email Field */}
          <Box mt={3}>
            <TextField
              fullWidth
              label="Email Address"
              placeholder="Enter your email"
              variant="outlined"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email color="primary" />
                  </InputAdornment>
                )
              }}
            />
          </Box>

          {/* Password Field */}
          <Box mt={2}>
            <TextField
              fullWidth
              label="Password"
              placeholder="Enter 6-digit password"
              type={showPassword ? 'text' : 'password'}
              variant="outlined"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="primary" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
          </Box>

          {/* Remember Me + Reset */}
          <Box mt={2} display="flex" justifyContent="space-between" alignItems="center">
            <FormControlLabel control={<Checkbox color="primary" />} label="Remember Me" />
            <Typography variant="body2" className="reset-text">
              Forgot Password? <span className="reset-link">Reset</span>
            </Typography>
          </Box>

          {/* Sign In Button */}
          <Button fullWidth variant="contained" className="signin-btn" onClick={handleLogin}>
            Sign In
          </Button>

          {/* Sign Up Link */}
          <Typography variant="body2" className="signup-text">
            Have you account? <span className="signup-link">Please Sign Up Here</span>
          </Typography>

          {/* Footer */}
          <Typography variant="caption" className="footer-text">
            © 2022 <span className="footer-highlight">Kalolytic</span>. All rights reserved. <br />
            <span className="footer-links">Privacy Policy | Term of Use</span>
          </Typography>
        </Paper>
      </Grid>
    </Grid>
  );
};

export default LoginPage;
