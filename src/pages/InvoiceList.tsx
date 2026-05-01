import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  Typography,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Pagination as MUIPagination,
  Stack,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Alert,
  Tooltip,
  Grid,
  Skeleton,
  Avatar
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SendIcon from '@mui/icons-material/Send';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { getInvoices, deleteInvoice, updateInvoice } from '../api/invoices';
import { Invoice, InvoiceStatus } from '../types';
import { RoleGuard } from '../components/RoleGuard';

// Helper for generic avatar colors
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
function stringToColor(string: string) {
  let hash = 0;
  let i;
  for (i = 0; i < string.length; i += 1) {
    // eslint-disable-next-line no-bitwise
    hash = string.charCodeAt(i) + ((hash << 5) - hash);
  }
  let color = '#';
  for (i = 0; i < 3; i += 1) {
    // eslint-disable-next-line no-bitwise
    const value = (hash >> (i * 8)) & 0xff;
    color += `00${value.toString(16)}`.slice(-2);
  }
  return color;
}

export function InvoiceList() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | ''>('');
  
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState<string | null>(null);
  
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [invoiceToView, setInvoiceToView] = useState<Invoice | null>(null);
  
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');
  
  const [stats, setStats] = useState({ draft: 0, sent: 0, paid: 0 });

  const navigate = useNavigate();

  const showToast = useCallback((message: string, severity: 'success' | 'error') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  }, []);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getInvoices({
        page,
        limit: 10,
        search,
        status: statusFilter
      });
      setInvoices(response.data);
      setTotalPages(response.totalPages);

      const [draftsRes, sentsRes, paidsRes] = await Promise.all([
        getInvoices({ page: 1, limit: 1, status: 'Draft' }),
        getInvoices({ page: 1, limit: 1, status: 'Sent' }),
        getInvoices({ page: 1, limit: 1, status: 'Paid' })
      ]);
      setStats({ 
        draft: draftsRes.total, 
        sent: sentsRes.total,
        paid: paidsRes.total 
      });
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to fetch invoices', error);
      showToast('Failed to load invoices. Please refresh.', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, showToast]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  const handleMarkSent = async (id: string) => {
    try {
      await updateInvoice(id, { status: 'Sent' });
      showToast('Invoice marked as Sent successfully!', 'success');
      fetchInvoices();
    } catch (error: unknown) {
      const errorMsg = (error as any)?.response?.data?.error || (error as any)?.message || 'Failed to mark as sent.';
      showToast(errorMsg, 'error');
    }
  };

  const handleMarkPaid = async (id: string) => {
    try {
      await updateInvoice(id, { status: 'Paid' });
      showToast('Invoice marked as Paid successfully!', 'success');
      fetchInvoices();
    } catch (error: unknown) {
      const errorMsg = (error as any)?.response?.data?.error || (error as any)?.message || 'Failed to mark as paid.';
      showToast(errorMsg, 'error');
    }
  };

  const handleDeleteClick = (id: string) => {
    setInvoiceToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleViewClick = (invoice: Invoice) => {
    setInvoiceToView(invoice);
    setViewDialogOpen(true);
  };

  const handleViewClose = () => {
    setViewDialogOpen(false);
    setInvoiceToView(null);
  };

  const confirmDelete = async () => {
    if (invoiceToDelete) {
      try {
        await deleteInvoice(invoiceToDelete);
        showToast('Invoice deleted successfully.', 'success');
        fetchInvoices();
      } catch (error: unknown) {
        const errorMsg = (error as any)?.response?.data?.error || (error as any)?.message || 'Failed to delete invoice.';
        showToast(errorMsg, 'error');
      }
    }
    setDeleteDialogOpen(false);
    setInvoiceToDelete(null);
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setInvoiceToDelete(null);
  };

  const getStatusColor = (status: InvoiceStatus) => {
    switch (status) {
      case 'Paid': return '#10b981'; // Green
      case 'Sent': return '#f59e0b'; // Orange
      case 'Draft': return '#6366f1'; // Indigo
      default: return '#6b7280';
    }
  };

  const pieData = [
    { name: 'Draft', value: stats.draft, color: '#6366f1' }, // Indigo
    { name: 'Sent', value: stats.sent, color: '#f59e0b' },   // Orange
    { name: 'Paid', value: stats.paid, color: '#10b981' },   // Green
  ];

  return (
    <Box sx={{ width: '100%', pb: 6 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" sx={{ color: '#1e293b' }}>
            Dashboard
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Manage and track your invoices
          </Typography>
        </Box>
        <RoleGuard allowedRoles={['Admin', 'Accountant']}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/invoices/new')}
            sx={{ 
              borderRadius: 2, 
              bgcolor: '#6b46c1', 
              '&:hover': { bgcolor: '#5a3bb0' },
              px: 3, py: 1.2,
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0 4px 14px 0 rgba(107, 70, 193, 0.39)'
            }}
          >
            Create Invoice
          </Button>
        </RoleGuard>
      </Box>

      {/* Colorful Stat Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card sx={{ 
            borderRadius: 3, 
            background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)', 
            color: 'white',
            boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.4)',
            border: 'none',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <Box sx={{ position: 'absolute', top: '-10%', right: '-10%', width: 150, height: 150, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
            <CardContent sx={{ p: 4, position: 'relative', zIndex: 1 }}>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ opacity: 0.9 }}>Draft Invoices</Typography>
              <Typography variant="h3" fontWeight={800} sx={{ mt: 1 }}>{stats.draft}</Typography>
              <Typography variant="body2" sx={{ mt: 1, opacity: 0.8 }}>Needs to be reviewed & sent</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ 
            borderRadius: 3, 
            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', 
            color: 'white',
            boxShadow: '0 10px 25px -5px rgba(245, 158, 11, 0.4)',
            border: 'none',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <Box sx={{ position: 'absolute', top: '-10%', right: '-10%', width: 150, height: 150, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
            <CardContent sx={{ p: 4, position: 'relative', zIndex: 1 }}>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ opacity: 0.9 }}>Sent Invoices</Typography>
              <Typography variant="h3" fontWeight={800} sx={{ mt: 1 }}>{stats.sent}</Typography>
              <Typography variant="body2" sx={{ mt: 1, opacity: 0.8 }}>Awaiting payment from clients</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ 
            borderRadius: 3, 
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
            color: 'white',
            boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.4)',
            border: 'none',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <Box sx={{ position: 'absolute', top: '-10%', right: '-10%', width: 150, height: 150, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.1)' }} />
            <CardContent sx={{ p: 4, position: 'relative', zIndex: 1 }}>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ opacity: 0.9 }}>Paid Invoices</Typography>
              <Typography variant="h3" fontWeight={800} sx={{ mt: 1 }}>{stats.paid}</Typography>
              <Typography variant="body2" sx={{ mt: 1, opacity: 0.8 }}>Successfully collected revenue</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content Area: Chart + List */}
      <Grid container spacing={4}>
        
        {/* Left Side: Pie Chart */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px 0 rgba(0,0,0,0.05)', border: 'none', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, color: '#1e293b' }}>
                Invoice Status Distribution
              </Typography>
              {stats.draft === 0 && stats.sent === 0 && stats.paid === 0 ? (
                <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="body2" color="text.secondary">No data available</Typography>
                </Box>
              ) : (
                <Box sx={{ height: 300, width: '100%' }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {pieData.map((entry) => (
                          <Cell key={`cell-${entry.name}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                        itemStyle={{ fontWeight: 'bold' }}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Side: Invoice List */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px 0 rgba(0,0,0,0.05)', border: 'none', height: '100%' }}>
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ p: 3, borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, color: '#1e293b' }}>
                  Recent Invoices
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
                  <TextField
                    size="small"
                    placeholder="Search invoices..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    sx={{ minWidth: { xs: '100%', sm: 300 } }}
                    InputProps={{
                      sx: { borderRadius: 2, bgcolor: '#f8fafc' }
                    }}
                  />
                  <TextField
                    select
                    size="small"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as InvoiceStatus | '')}
                    sx={{ minWidth: { xs: '100%', sm: 200 } }}
                    InputProps={{
                      sx: { borderRadius: 2, bgcolor: '#f8fafc' }
                    }}
                  >
                    <MenuItem value="">All Statuses</MenuItem>
                    <MenuItem value="Draft">Draft</MenuItem>
                    <MenuItem value="Sent">Sent</MenuItem>
                    <MenuItem value="Paid">Paid</MenuItem>
                  </TextField>
                </Stack>
              </Box>

              {loading && (
                <Box sx={{ p: 3 }}>
                  {[1, 2, 3, 4, 5].map((val) => (
                    <Skeleton key={`skel-${val}`} animation="wave" height={60} sx={{ mb: 1, borderRadius: 2 }} />
                  ))}
                </Box>
              )}
              
              {!loading && invoices.length === 0 && (
                <Box sx={{ p: 6, textAlign: 'center' }}>
                  <Typography variant="body1" color="text.secondary">No invoices found.</Typography>
                </Box>
              )}
              
              {!loading && invoices.length > 0 && (
                <>
                  <TableContainer>
                    <Table sx={{ minWidth: 600 }}>
                      <TableHead sx={{ bgcolor: '#f8fafc' }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold', color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>Invoice Details</TableCell>
                          <TableCell sx={{ fontWeight: 'bold', color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>Created Date</TableCell>
                          <TableCell sx={{ fontWeight: 'bold', color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>Amount</TableCell>
                          <TableCell sx={{ fontWeight: 'bold', color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>Status</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 'bold', color: '#64748b', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {invoices.map((invoice) => (
                          <TableRow 
                            key={invoice.id}
                            sx={{ '&:last-child td': { border: 0 }, '&:hover': { bgcolor: '#f8fafc' }, transition: 'background-color 0.2s' }}
                          >
                            <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar 
                                  sx={{ 
                                    bgcolor: stringToColor(invoice.customerName), 
                                    width: 36, height: 36, 
                                    fontSize: '1rem', fontWeight: 'bold' 
                                  }}
                                >
                                  {invoice.customerName.charAt(0).toUpperCase()}
                                </Avatar>
                                <Box>
                                  <Typography variant="body1" fontWeight="bold" sx={{ color: '#1e293b' }}>
                                    {invoice.customerName}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                                    ID: {invoice.id.substring(0, 8)}...
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                              <Typography variant="body2" sx={{ color: '#475569' }}>
                                {new Date(Number(invoice.createdAt)).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                              </Typography>
                            </TableCell>
                            <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                              <Typography variant="body1" fontWeight="bold" sx={{ color: '#1e293b' }}>
                                ${invoice.amount.toFixed(2)}
                              </Typography>
                            </TableCell>
                            <TableCell sx={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                              <Chip 
                                label={invoice.status} 
                                size="small"
                                sx={{ 
                                  bgcolor: `${getStatusColor(invoice.status)}15`, 
                                  color: getStatusColor(invoice.status),
                                  fontWeight: 'bold',
                                  borderRadius: 2
                                }} 
                              />
                            </TableCell>
                            <TableCell align="right" sx={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                              <Tooltip title="View Details">
                                <IconButton color="info" onClick={() => handleViewClick(invoice)} size="small" sx={{ mr: 0.5 }}>
                                  <VisibilityIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <RoleGuard allowedRoles={['Admin', 'Accountant']}>
                                {invoice.status === 'Draft' && (
                                  <Tooltip title="Mark as Sent">
                                    <IconButton sx={{ color: '#f59e0b', mr: 0.5 }} onClick={() => handleMarkSent(invoice.id)} size="small">
                                      <SendIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                )}
                                {invoice.status === 'Sent' && (
                                  <Tooltip title="Mark as Paid">
                                    <IconButton sx={{ color: '#10b981', mr: 0.5 }} onClick={() => handleMarkPaid(invoice.id)} size="small">
                                      <CheckCircleIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                )}
                                <Tooltip title="Edit">
                                  <IconButton color="primary" onClick={() => navigate(`/invoices/${invoice.id}/edit`)} size="small" sx={{ mr: 0.5 }}>
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </RoleGuard>
                              <RoleGuard allowedRoles={['Admin']}>
                                <Tooltip title="Delete">
                                  <IconButton color="error" onClick={() => handleDeleteClick(invoice.id)} size="small">
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </RoleGuard>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 3, borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                    <MUIPagination 
                      count={totalPages} 
                      page={page} 
                      onChange={(_, newPage) => setPage(newPage)} 
                      color="primary"
                      shape="rounded"
                    />
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={cancelDelete} PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Delete Invoice</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this invoice? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={cancelDelete} color="inherit" sx={{ borderRadius: 2 }}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained" sx={{ borderRadius: 2 }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onClose={handleViewClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 'bold', borderBottom: '1px solid rgba(0,0,0,0.05)', pb: 2 }}>
          Invoice Details
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {invoiceToView && (
            <Box>
              <Typography variant="subtitle2" color="text.secondary">Customer Name</Typography>
              <Typography variant="body1" fontWeight="bold" sx={{ mb: 2 }}>{invoiceToView.customerName}</Typography>
              
              <Typography variant="subtitle2" color="text.secondary">Amount</Typography>
              <Typography variant="body1" fontWeight="bold" sx={{ mb: 2 }}>${invoiceToView.amount.toFixed(2)}</Typography>
              
              <Typography variant="subtitle2" color="text.secondary">Status</Typography>
              <Chip 
                label={invoiceToView.status} 
                size="small"
                sx={{ 
                  bgcolor: `${getStatusColor(invoiceToView.status)}15`, 
                  color: getStatusColor(invoiceToView.status),
                  fontWeight: 'bold',
                  borderRadius: 2,
                  mt: 0.5
                }} 
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: '1px solid rgba(0,0,0,0.05)' }}>
          <Button onClick={handleViewClose} color="inherit" sx={{ borderRadius: 2 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar 
        open={snackbarOpen} 
        autoHideDuration={4000} 
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbarSeverity} sx={{ width: '100%', borderRadius: 2, fontWeight: 'bold' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
