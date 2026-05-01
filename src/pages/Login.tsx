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
  Alert
} from '@mui/material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import { useAuth } from '../context/AuthContext';
import { login } from '../api/auth';

const PRIMARY_COLOR = '#6b46c1'; // Vibrant purple from design

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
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

    setIsLoading(true);
    try {
      const response = await login({ email, password });
      authLogin(response.token, response.user);
      navigate('/invoices');
    } catch (err: unknown) {
      setError((err as Error).message || 'Login failed. Please check your credentials.');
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
          <Box sx={{ mb: 5 }}>
            <Typography component="h1" variant="h4" fontWeight="bold" gutterBottom>
              Welcome back
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Sign in to your account to continue
            </Typography>
          </Box>
          
          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Typography variant="body2" fontWeight="bold" sx={{ mb: 1 }}>Email address</Typography>
            <Tooltip title="Enter your registered email address" placement="top-start">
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
                sx={{ mb: 3 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Tooltip>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="body2" fontWeight="bold">Password</Typography>
              <Typography variant="body2" color="primary" sx={{ cursor: 'pointer', fontWeight: 500 }}>
                Forgot password?
              </Typography>
            </Box>
            <Tooltip title="Enter your password" placement="top-start">
              <TextField
                required
                fullWidth
                name="password"
                placeholder="Enter your password"
                type={showPassword ? 'text' : 'password'}
                id="password"
                autoComplete="current-password"
                value={password}
                onChange={handlePasswordChange}
                error={Boolean(passwordError)}
                helperText={passwordError}
                sx={{ mb: 4 }}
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
                          aria-label="toggle password visibility"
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

            <Tooltip title="Click to authenticate and access your dashboard">
              <Box>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={isLoading || Boolean(emailError) || Boolean(passwordError)}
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
                  {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Sign in'}
                </Button>
              </Box>
            </Tooltip>

            <Box textAlign="center" sx={{ mt: 4 }}>
              <Typography variant="body2" color="text.secondary">
                Don&apos;t have an account?{' '}
                <Link component={RouterLink} to="/signup" color="primary" sx={{ fontWeight: 'bold', textDecoration: 'none' }}>
                  Create one
                </Link>
              </Typography>
            </Box>
          </Box>
        </Box>
      </Grid>
    </Grid>
  );
}
