import React, { useState } from 'react';
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Link,
  CircularProgress,
  Grid,
  InputAdornment,
  IconButton,
  Tooltip,
  Alert,
  MenuItem
} from '@mui/material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import { useAuth } from '../context/AuthContext';
import { register } from '../api/auth';

const PRIMARY_COLOR = '#6b46c1'; // Vibrant purple from design

export function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('Viewer');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const { login: authLogin } = useAuth();
  const navigate = useNavigate();

  const validateEmail = (val: string) => /^[\w-.+]+@([\w-]+\.)+[\w-]{2,4}$/.test(val);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    if (val.length > 0 && !validateEmail(val)) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError(null);
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPassword(val);
    if (val.length > 0 && val.length < 8) {
      setPasswordError('Password must be at least 8 characters');
    } else {
      setPasswordError(null);
    }
    
    // Check confirm password if it's already typed
    if (confirmPassword.length > 0 && val !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match');
    } else if (confirmPassword.length > 0) {
      setConfirmPasswordError(null);
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setConfirmPassword(val);
    if (val.length > 0 && val !== password) {
      setConfirmPasswordError('Passwords do not match');
    } else {
      setConfirmPasswordError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      return;
    }

    if (password !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      const response = await register({ email, password, role });
      authLogin(response.token, response.user);
      navigate('/invoices');
    } catch (err: unknown) {
      setError((err as Error).message || 'Signup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Grid container sx={{ minHeight: '100vh' }}>
      {/* Left Marketing Panel - Hidden on xs/sm */}
      <Grid 
        item 
        xs={12} 
        md={6} 
        sx={{ 
          bgcolor: PRIMARY_COLOR, 
          color: 'white',
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: { md: 6, lg: 8 },
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Decorative Background Elements */}
        <Box sx={{ position: 'absolute', top: '10%', right: '-10%', width: 400, height: 400, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.03)' }} />
        <Box sx={{ position: 'absolute', bottom: '20%', left: '10%', width: 200, height: 200, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.05)' }} />

        {/* Logo Header */}
        <Box sx={{ zIndex: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <ViewInArIcon fontSize="large" />
          <Typography variant="h6" fontWeight="bold" letterSpacing={1}>
            EAZYCAPTURE
          </Typography>
        </Box>

        {/* Main Marketing Copy */}
        <Box sx={{ zIndex: 1, mt: -10 }}>
          <Typography variant="h3" fontWeight={800} gutterBottom sx={{ lineHeight: 1.2 }}>
            Accounting,
            <br />
            <span style={{ opacity: 0.7, fontWeight: 500 }}>automated with Intelligence.</span>
          </Typography>
          <Typography variant="body1" sx={{ mt: 3, maxWidth: 450, opacity: 0.85, fontSize: '1.1rem', lineHeight: 1.6 }}>
            Transform your accounting practice with intelligent automation. Let AI handle the routine while you focus on what matters.
          </Typography>
        </Box>

        {/* Bottom Stats */}
        <Box sx={{ zIndex: 1, display: 'flex', gap: { md: 4, lg: 8 } }}>
          <Box>
            <Typography variant="h4" fontWeight="bold">98%</Typography>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>Time saved on<br/>data entry</Typography>
          </Box>
          <Box>
            <Typography variant="h4" fontWeight="bold">500+</Typography>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>Firms<br/>transformed</Typography>
          </Box>
          <Box>
            <Typography variant="h4" fontWeight="bold">99.9%</Typography>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>Accuracy<br/>rate</Typography>
          </Box>
        </Box>
      </Grid>

      {/* Right Form Panel */}
      <Grid 
        item 
        xs={12} 
        md={6} 
        sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          bgcolor: 'background.paper',
          p: 4
        }}
      >
        <Box sx={{ maxWidth: 400, width: '100%' }}>
          <Box sx={{ mb: 4 }}>
            <Typography component="h1" variant="h4" fontWeight="bold" gutterBottom>
              Create an account
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Sign up to get started with intelligent accounting
            </Typography>
          </Box>
          
          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Typography variant="body2" fontWeight="bold" sx={{ mb: 1 }}>Email address</Typography>
            <Tooltip title="Enter a valid email address to register" placement="top-start">
              <TextField
                required
                fullWidth
                id="email"
                placeholder="you@company.com"
                name="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={handleEmailChange}
                error={Boolean(emailError)}
                helperText={emailError}
                sx={{ mb: 2 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Tooltip>

            <Typography variant="body2" fontWeight="bold" sx={{ mb: 1 }}>Role</Typography>
            <Tooltip title="Select your initial system role" placement="top-start">
              <TextField
                required
                fullWidth
                select
                id="role"
                name="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                sx={{ mb: 2 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
              >
                <MenuItem value="Viewer">Viewer</MenuItem>
                <MenuItem value="Accountant">Accountant</MenuItem>
                <MenuItem value="Admin">Admin</MenuItem>
              </TextField>
            </Tooltip>

            <Typography variant="body2" fontWeight="bold" sx={{ mb: 1 }}>Password</Typography>
            <Tooltip title="Must be at least 8 characters" placement="top-start">
              <TextField
                required
                fullWidth
                name="password"
                placeholder="Create a strong password"
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={handlePasswordChange}
                error={Boolean(passwordError)}
                helperText={passwordError}
                sx={{ mb: 2 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <Tooltip title={showPassword ? "Hide password" : "Show password"}>
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                    </InputAdornment>
                  )
                }}
              />
            </Tooltip>

            <Typography variant="body2" fontWeight="bold" sx={{ mb: 1 }}>Confirm Password</Typography>
            <Tooltip title="Re-enter your password to confirm" placement="top-start">
              <TextField
                required
                fullWidth
                name="confirmPassword"
                placeholder="Confirm your password"
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                error={Boolean(confirmPasswordError)}
                helperText={confirmPasswordError}
                sx={{ mb: 4 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <Tooltip title={showConfirmPassword ? "Hide password" : "Show password"}>
                        <IconButton
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          edge="end"
                          size="small"
                        >
                          {showConfirmPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                    </InputAdornment>
                  )
                }}
              />
            </Tooltip>

            <Tooltip title="Click to create your account">
              <Box>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={isLoading || Boolean(emailError) || Boolean(passwordError) || Boolean(confirmPasswordError)}
                  endIcon={isLoading ? undefined : <ArrowForwardIcon />}
                  sx={{ 
                    py: 1.5, 
                    fontWeight: 'bold',
                    bgcolor: PRIMARY_COLOR,
                    '&:hover': { bgcolor: '#5a3bb0' },
                    borderRadius: 2,
                    textTransform: 'none',
                    fontSize: '1rem'
                  }}
                >
                  {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
                </Button>
              </Box>
            </Tooltip>

            <Box textAlign="center" sx={{ mt: 4 }}>
              <Typography variant="body2" color="text.secondary">
                Already have an account?{' '}
                <Link component={RouterLink} to="/login" color="primary" sx={{ fontWeight: 'bold', textDecoration: 'none' }}>
                  Sign in
                </Link>
              </Typography>
            </Box>
          </Box>
        </Box>
      </Grid>
    </Grid>
  );
}
