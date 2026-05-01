import { useState, useEffect, useCallback } from 'react';
import { 
  Box, 
  Typography, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  CircularProgress,
  MenuItem,
  Select,
  useTheme,
  useMediaQuery,
  Card,
  CardContent,
  SelectChangeEvent,
  Avatar,
  Chip,
  Snackbar,
  Alert
} from '@mui/material';
import { User, Role } from '../types';
import { getUsers, updateUserRole } from '../api/users';
import { useAuth } from '../context/AuthContext';

export function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user: currentUser } = useAuth();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId: string, event: SelectChangeEvent<string>) => {
    const newRole = event.target.value as Role;
    setUpdatingId(userId);
    try {
      await updateUserRole(userId, newRole);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (error) {
      setSnackbarMessage('Failed to update role. Please try again.');
      setSnackbarOpen(true);
    } finally {
      setUpdatingId(null);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Admin': return '#f59e0b';
      case 'Accountant': return '#6366f1';
      case 'Viewer': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const renderDesktopView = () => (
    <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px 0 rgba(0,0,0,0.05)', border: 'none' }}>
      <CardContent sx={{ p: 0 }}>
        <TableContainer>
          <Table sx={{ minWidth: 650 }}>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>User</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>Current Role</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>Change Access</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">No users found.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user.id} sx={{ '&:last-child td': { border: 0 }, '&:hover': { bgcolor: '#f8fafc' }, transition: 'background-color 0.2s' }}>
                    <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ bgcolor: '#e2e8f0', color: '#475569', fontWeight: 'bold' }}>
                          {user.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="body1" fontWeight="bold" sx={{ color: '#1e293b' }}>
                            {user.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                            ID: {user.id.substring(0, 8)}...
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.03)', color: '#475569' }}>
                      {user.email}
                    </TableCell>
                    <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                      <Chip 
                        label={user.role} 
                        size="small"
                        sx={{ 
                          bgcolor: `${getRoleColor(user.role)}15`, 
                          color: getRoleColor(user.role),
                          fontWeight: 'bold',
                          borderRadius: 2
                        }} 
                      />
                    </TableCell>
                    <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Select
                          value={user.role}
                          size="small"
                          onChange={(e) => handleRoleChange(user.id, e)}
                          disabled={updatingId === user.id || currentUser?.id === user.id}
                          sx={{ 
                            minWidth: 140, 
                            borderRadius: 2, 
                            bgcolor: '#f8fafc',
                            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0,0,0,0.1)' }
                          }}
                        >
                          <MenuItem value="Admin">Admin</MenuItem>
                          <MenuItem value="Accountant">Accountant</MenuItem>
                          <MenuItem value="Viewer">Viewer</MenuItem>
                        </Select>
                        {updatingId === user.id && (
                          <CircularProgress size={20} sx={{ ml: 2, color: '#6b46c1' }} />
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  const renderMobileView = () => (
    <Box>
      {users.length === 0 ? (
        <Typography align="center" sx={{ py: 3, color: 'text.secondary' }}>No users found.</Typography>
      ) : (
        users.map((user) => (
          <Card key={user.id} sx={{ mb: 2, borderRadius: 3, boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: 'none' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar sx={{ bgcolor: '#e2e8f0', color: '#475569', fontWeight: 'bold' }}>
                  {user.name.charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontSize: '1.1rem', color: '#1e293b' }}>{user.name}</Typography>
                  <Typography variant="body2" sx={{ color: '#64748b' }}>{user.email}</Typography>
                </Box>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 3, gap: 2 }}>
                <Typography variant="body2" fontWeight="bold" sx={{ color: '#475569' }}>Access Level:</Typography>
                <Select
                  value={user.role}
                  size="small"
                  onChange={(e) => handleRoleChange(user.id, e)}
                  disabled={updatingId === user.id || currentUser?.id === user.id}
                  sx={{ 
                    flexGrow: 1, 
                    borderRadius: 2,
                    bgcolor: '#f8fafc'
                  }}
                >
                  <MenuItem value="Admin">Admin</MenuItem>
                  <MenuItem value="Accountant">Accountant</MenuItem>
                  <MenuItem value="Viewer">Viewer</MenuItem>
                </Select>
              </Box>
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );

  return (
    <Box sx={{ width: '100%', pb: 6 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" sx={{ color: '#1e293b' }}>
          User Management
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
          View and modify user access levels across the system.
        </Typography>
      </Box>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
          <CircularProgress sx={{ color: '#6b46c1' }} />
        </Box>
      )}

      {!loading && !isMobile && renderDesktopView()}
      {!loading && isMobile && renderMobileView()}

      <Snackbar 
        open={snackbarOpen} 
        autoHideDuration={6000} 
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbarOpen(false)} severity="error" sx={{ width: '100%', borderRadius: 2 }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
