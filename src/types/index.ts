export type Role = 'Admin' | 'Accountant' | 'Viewer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Paid';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  amount: number;
  status: InvoiceStatus;
  createdAt: string; // ISO format date string
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
