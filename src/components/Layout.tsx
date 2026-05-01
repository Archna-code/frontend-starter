import { 
  AppBar, 
  Box, 
  Toolbar, 
  Typography, 
  Button, 
  Container,
  Chip,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  useTheme
} from '@mui/material';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import React, { useState } from 'react';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../context/AuthContext';
import { RoleGuard } from './RoleGuard';

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  
  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/login');
  };

  const getRoleColor = (role: string) => {
    if (role === 'Admin') return 'secondary';
    if (role === 'Accountant') return 'warning';
    return 'default';
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#f4f7fe' }}>
      <AppBar 
        position="sticky" 
        elevation={0} 
        sx={{ 
          bgcolor: 'rgba(255, 255, 255, 0.8)', 
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(0,0,0,0.05)',
          color: 'text.primary',
          py: 0.5
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
            {/* Logo area */}
            <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => navigate('/')}>
              <Box sx={{ 
                bgcolor: '#6b46c1', 
                color: 'white', 
                p: 1, 
                borderRadius: 2, 
                display: 'flex', 
                mr: 1.5 
              }}>
                <ViewInArIcon fontSize="small" />
              </Box>
              <Typography variant="h6" fontWeight="bold" letterSpacing={0.5}>
                EAZYCAPTURE
              </Typography>
            </Box>

            {/* Navigation pills */}
            <Box sx={{ flexGrow: 1, display: 'flex', gap: 2, ml: 6 }}>
              {user && (
                <>
                  <Button 
                    onClick={() => navigate('/invoices')}
                    startIcon={<ReceiptLongIcon />}
                    sx={{ 
                      px: 2, py: 1,
                      borderRadius: 3,
                      textTransform: 'none',
                      fontWeight: 600,
                      bgcolor: location.pathname.startsWith('/invoices') ? 'rgba(107, 70, 193, 0.1)' : 'transparent',
                      color: location.pathname.startsWith('/invoices') ? '#6b46c1' : 'text.secondary',
                      '&:hover': { bgcolor: 'rgba(107, 70, 193, 0.05)' }
                    }}
                  >
                    Invoices
                  </Button>
                  <RoleGuard allowedRoles={['Admin']}>
                    <Button 
                      onClick={() => navigate('/users')}
                      startIcon={<PeopleAltIcon />}
                      sx={{ 
                        px: 2, py: 1,
                        borderRadius: 3,
                        textTransform: 'none',
                        fontWeight: 600,
                        bgcolor: location.pathname.startsWith('/users') ? 'rgba(107, 70, 193, 0.1)' : 'transparent',
                        color: location.pathname.startsWith('/users') ? '#6b46c1' : 'text.secondary',
                        '&:hover': { bgcolor: 'rgba(107, 70, 193, 0.05)' }
                      }}
                    >
                      Users
                    </Button>
                  </RoleGuard>
                </>
              )}
            </Box>

            {/* Profile area */}
            {user && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Chip 
                  label={user.role} 
                  color={getRoleColor(user.role) as 'default' | 'secondary' | 'warning'}
                  size="small"
                  sx={{ fontWeight: 'bold', borderRadius: 2 }}
                />
                <IconButton 
                  onClick={handleMenuClick} 
                  size="small"
                  sx={{ ml: 1, border: '2px solid transparent', '&:hover': { borderColor: theme.palette.primary.main } }}
                >
                  <Avatar sx={{ width: 36, height: 36, bgcolor: '#6b46c1', fontSize: '1rem', fontWeight: 'bold' }}>
                    {user.email.charAt(0).toUpperCase()}
                  </Avatar>
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={open}
                  onClose={handleMenuClose}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  PaperProps={{
                    elevation: 3,
                    sx: { mt: 1.5, minWidth: 200, borderRadius: 3, overflow: 'visible' }
                  }}
                >
                  <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                    <Typography variant="subtitle2" fontWeight="bold">Signed in as</Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>{user.email}</Typography>
                  </Box>
                  <MenuItem onClick={handleLogout} sx={{ py: 1.5, color: 'error.main' }}>
                    <LogoutIcon fontSize="small" sx={{ mr: 1.5 }} />
                    <Typography variant="body2" fontWeight="bold">Logout</Typography>
                  </MenuItem>
                </Menu>
              </Box>
            )}
          </Toolbar>
        </Container>
      </AppBar>
      
      <Container component="main" maxWidth="xl" sx={{ mt: 4, mb: 6, flexGrow: 1 }}>
        <Outlet />
      </Container>
    </Box>
  );
}
