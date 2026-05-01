import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Button, 
  Typography, 
  TextField, 
  Card,
  CardContent,
  CircularProgress,
  MenuItem,
  Alert,
  InputAdornment,
  Grid,
  Divider,
  Snackbar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import { getInvoiceById, createInvoice, updateInvoice } from '../api/invoices';
import { InvoiceStatus } from '../types';

export function InvoiceForm() {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  
  const [customerName, setCustomerName] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<InvoiceStatus>('Draft');
  const [originalStatus, setOriginalStatus] = useState<InvoiceStatus>('Draft');
  
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [nameError, setNameError] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<string | null>(null);
  
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    if (isEditMode && id) {
      const fetchInvoice = async () => {
        try {
          const invoice = await getInvoiceById(id);
          setCustomerName(invoice.customerName);
          setAmount(invoice.amount.toString());
          setStatus(invoice.status);
          setOriginalStatus(invoice.status);
        } catch (err) {
          setError('Failed to load invoice details.');
        } finally {
          setLoading(false);
        }
      };
      fetchInvoice();
    }
  }, [isEditMode, id]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomerName(val);
    if (val.trim().length > 0 && val.trim().length < 3) {
      setNameError('Customer name must be at least 3 characters');
    } else {
      setNameError(null);
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setAmount(val);
    const num = parseFloat(val);
    if (val.length > 0 && (Number.isNaN(num) || num <= 0)) {
      setAmountError('Amount must be a valid number greater than $0.00');
    } else {
      setAmountError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    let isValid = true;
    
    if (customerName.trim().length < 3) {
      setNameError('Customer name must be at least 3 characters');
      isValid = false;
    }
    
    const numAmount = parseFloat(amount);
    if (Number.isNaN(numAmount) || numAmount <= 0) {
      setAmountError('Amount must be a valid number greater than $0.00');
      isValid = false;
    }

    if (!isValid) return;

    setSaving(true);
    try {
      if (isEditMode && id) {
        await updateInvoice(id, { customerName, amount: numAmount, status });
      } else {
        await createInvoice({ customerName, amount: numAmount });
      }
      setSnackbarOpen(true);
      setTimeout(() => navigate('/invoices'), 1500);
    } catch (err: unknown) {
      setError((err as Error).message || 'Failed to save invoice.');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress sx={{ color: '#6b46c1' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', mt: 4, pb: 6 }}>
      <Typography variant="h4" fontWeight="bold" sx={{ color: '#1e293b', mb: 1 }}>
        {isEditMode ? 'Edit Invoice' : 'Create New Invoice'}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
        {isEditMode ? 'Update the details or status of the invoice below.' : 'Fill out the details to generate a new invoice draft.'}
      </Typography>

      <Grid container spacing={4}>
        {/* Left Side: Form */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px 0 rgba(0,0,0,0.05)', border: 'none' }}>
            <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
              {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

              <Box component="form" onSubmit={handleSubmit} noValidate>
                <Typography variant="body2" fontWeight="bold" sx={{ mb: 1, color: '#334155' }}>Customer Name</Typography>
                <TextField
                  required
                  fullWidth
                  placeholder="e.g. Acme Corp"
                  value={customerName}
                  onChange={handleNameChange}
                  error={Boolean(nameError)}
                  helperText={nameError}
                  sx={{ mb: 3 }}
                  InputProps={{
                    sx: { borderRadius: 2, bgcolor: '#f8fafc' },
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                      </InputAdornment>
                    ),
                  }}
                />
                
                <Typography variant="body2" fontWeight="bold" sx={{ mb: 1, color: '#334155' }}>Invoice Amount</Typography>
                <TextField
                  required
                  fullWidth
                  placeholder="0.00"
                  type="number"
                  value={amount}
                  onChange={handleAmountChange}
                  error={Boolean(amountError)}
                  helperText={amountError}
                  sx={{ mb: 3 }}
                  InputProps={{
                    sx: { borderRadius: 2, bgcolor: '#f8fafc' },
                    inputProps: { step: "0.01", min: "0" },
                    startAdornment: (
                      <InputAdornment position="start">
                        <AttachMoneyIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                      </InputAdornment>
                    ),
                  }}
                />

                {isEditMode && (
                  <>
                    <Typography variant="body2" fontWeight="bold" sx={{ mb: 1, color: '#334155' }}>Status</Typography>
                    <TextField
                      select
                      fullWidth
                      value={status}
                      onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
                      sx={{ mb: 4 }}
                      InputProps={{
                        sx: { borderRadius: 2, bgcolor: '#f8fafc' },
                      }}
                    >
                      {originalStatus === 'Draft' && [
                        <MenuItem key="Draft" value="Draft">Draft</MenuItem>,
                        <MenuItem key="Sent" value="Sent">Sent</MenuItem>
                      ]}
                      {originalStatus === 'Sent' && [
                        <MenuItem key="Sent" value="Sent">Sent</MenuItem>,
                        <MenuItem key="Paid" value="Paid">Paid</MenuItem>
                      ]}
                      {originalStatus === 'Paid' && (
                        <MenuItem value="Paid">Paid</MenuItem>
                      )}
                    </TextField>
                  </>
                )}

                <Box sx={{ display: 'flex', gap: 2, mt: isEditMode ? 1 : 4 }}>
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={() => navigate('/invoices')}
                    disabled={saving}
                    startIcon={<CloseIcon />}
                    sx={{ 
                      flex: 1, 
                      py: 1.5, 
                      borderRadius: 2, 
                      textTransform: 'none',
                      fontWeight: 'bold',
                      borderColor: '#cbd5e1',
                      color: '#475569',
                      '&:hover': { borderColor: '#94a3b8', bgcolor: '#f1f5f9' }
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving || Boolean(nameError) || Boolean(amountError) || !customerName || !amount}
                    startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                    sx={{ 
                      flex: 2, 
                      py: 1.5, 
                      borderRadius: 2, 
                      textTransform: 'none',
                      fontWeight: 'bold',
                      bgcolor: '#6b46c1',
                      '&:hover': { bgcolor: '#5a3bb0' },
                      boxShadow: '0 4px 14px 0 rgba(107, 70, 193, 0.39)'
                    }}
                  >
                    {saving ? 'Saving...' : 'Save Invoice'}
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Side: Invoice Preview */}
        <Grid item xs={12} md={6}>
          <Box sx={{ 
            height: '100%', 
            bgcolor: 'white', 
            borderRadius: 3, 
            p: 4, 
            boxShadow: '0 4px 20px 0 rgba(0,0,0,0.05)',
            border: '1px solid rgba(0,0,0,0.05)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Watermark */}
            <Typography variant="h1" sx={{ position: 'absolute', top: 20, right: 20, color: 'rgba(0,0,0,0.02)', fontWeight: 900, transform: 'rotate(-10deg)', pointerEvents: 'none' }}>
              PREVIEW
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 6 }}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#6b46c1', mb: 2 }}>
                  <ViewInArIcon />
                  <Typography variant="h6" fontWeight="bold">EAZYCAPTURE</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">123 Business Avenue</Typography>
                <Typography variant="body2" color="text.secondary">San Francisco, CA 94107</Typography>
              </Box>
              <Box textAlign="right">
                <Typography variant="h4" fontWeight="bold" sx={{ color: '#1e293b', mb: 1 }}>INVOICE</Typography>
                <Typography variant="body2" color="text.secondary">Date: {new Date().toLocaleDateString()}</Typography>
                {isEditMode && <Typography variant="body2" color="text.secondary">Status: <Chip label={status} size="small" sx={{ ml: 1, fontWeight: 'bold' }} /></Typography>}
              </Box>
            </Box>

            <Divider sx={{ my: 4 }} />

            <Box sx={{ mb: 6 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>BILLED TO</Typography>
              <Typography variant="h6" fontWeight="bold" sx={{ color: '#1e293b' }}>
                {customerName || 'Customer Name'}
              </Typography>
            </Box>

            <TableContainer sx={{ mb: 4 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold', borderBottom: '2px solid #e2e8f0' }}>Description</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', borderBottom: '2px solid #e2e8f0' }}>Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ py: 2, borderBottom: 'none' }}>Professional Services</TableCell>
                    <TableCell align="right" sx={{ py: 2, borderBottom: 'none', fontWeight: 'bold' }}>
                      ${parseFloat(amount || '0').toFixed(2)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Box sx={{ minWidth: 200 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                  <Typography variant="body2" fontWeight="bold">${parseFloat(amount || '0').toFixed(2)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">Tax (0%)</Typography>
                  <Typography variant="body2" fontWeight="bold">$0.00</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 2, borderTop: '2px solid #1e293b' }}>
                  <Typography variant="subtitle1" fontWeight="bold">Total</Typography>
                  <Typography variant="subtitle1" fontWeight="bold" color="#6b46c1">${parseFloat(amount || '0').toFixed(2)}</Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </Grid>
      </Grid>

      <Snackbar 
        open={snackbarOpen} 
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity="success" sx={{ width: '100%', borderRadius: 2, fontWeight: 'bold' }}>
          {isEditMode ? 'Invoice updated successfully!' : 'Invoice created successfully!'}
        </Alert>
      </Snackbar>
    </Box>
  );
}
