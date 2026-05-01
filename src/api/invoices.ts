import { Invoice, InvoiceStatus, PaginatedResponse } from '../types';
import { apiClient } from './client';

export interface GetInvoicesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: InvoiceStatus | '';
}

export const getInvoices = async (params: GetInvoicesParams): Promise<PaginatedResponse<Invoice>> => {
  const { page = 1, limit = 10, search = '', status = '' } = params;
  
  interface BackendResponse {
    items: Invoice[];
    totalCount: number;
    page: number;
    limit: number;
  }

  const { data } = await apiClient.get<BackendResponse>('/api/invoices', {
    params: {
      page,
      limit,
      search,
      status
    }
  });
  
  return {
    data: data.items,
    total: data.totalCount,
    page: data.page,
    limit: data.limit,
    totalPages: Math.ceil(data.totalCount / data.limit)
  };
};

export const getInvoiceById = async (id: string): Promise<Invoice> => {
  const { data } = await apiClient.get<Invoice>(`/api/invoices/${id}`);
  return data;
};

export const createInvoice = async (invoiceData: Omit<Invoice, 'id' | 'invoiceNumber' | 'status' | 'createdAt'>): Promise<Invoice> => {
  const { data } = await apiClient.post<Invoice>('/api/invoices', invoiceData);
  return data;
};

export const updateInvoice = async (id: string, invoiceData: Partial<Omit<Invoice, 'id' | 'invoiceNumber' | 'createdAt'>>): Promise<Invoice> => {
  const { data } = await apiClient.patch<Invoice>(`/api/invoices/${id}`, invoiceData);
  return data;
};

export const deleteInvoice = async (id: string): Promise<void> => {
  await apiClient.delete(`/api/invoices/${id}`);
};
