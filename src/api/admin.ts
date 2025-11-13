import { apiClient } from './client';

export interface OverviewMetrics {
  lifetimeClicks: number;
  confirmedOrders: number;
  pendingCommission: number;
  confirmedCommission: number;
  paidOut: number;
  withdrawableCommission: number;
}

interface OverviewResponse {
  success: boolean;
  data: OverviewMetrics;
}

interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface PaymentRecord {
  id: number;
  userId: number;
  amount: number;
  status: 'requested' | 'approved' | 'paid' | 'declined';
  paymentDate: string | null;
  adminRemarks: string | null;
  transactionRef: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CommissionRecord {
  id: number;
  orderId: number;
  affiliateLinkId: number | null;
  amount: number;
  status: 'pending' | 'confirmed' | 'returned';
  confirmationDate: string | null;
  createdAt: string;
}

export interface AffiliateLinkRecord {
  id: number;
  userId: number;
  userName?: string | null;
  url: string;
  trackingUrl: string;
  source: string | null;
  status: 'approved' | 'pending' | 'rejected';
  adminRemarks: string | null;
  lastReviewedAt: string | null;
  createdAt: string;
}

export const adminApi = {
  fetchOverview: async (): Promise<OverviewMetrics> => {
    const response = await apiClient.get<OverviewResponse>('/analytics/overview');
    if (!response.success) {
      throw new Error('Failed to load overview metrics');
    }
    return response.data;
  },

  fetchPayments: async (params?: Record<string, string>): Promise<PaginatedResponse<PaymentRecord>> => {
    const searchParams = new URLSearchParams({ page: '1', pageSize: '10', ...(params ?? {}) }).toString();
    return apiClient.get<PaginatedResponse<PaymentRecord>>(`/payments?${searchParams}`);
  },

  fetchCommissions: async (params?: Record<string, string>): Promise<PaginatedResponse<CommissionRecord>> => {
    const searchParams = new URLSearchParams({ page: '1', pageSize: '10', ...(params ?? {}) }).toString();
    return apiClient.get<PaginatedResponse<CommissionRecord>>(`/commissions?${searchParams}`);
  },

  updatePaymentStatus: async (
    id: number,
    payload: {
      status: 'approved' | 'paid' | 'declined';
      transactionRef?: string | null;
      adminRemarks?: string | null;
      paymentDate?: string | null;
    },
  ): Promise<PaymentRecord> => {
    const response = await apiClient.patch<{ success: boolean; data: PaymentRecord }>(`/payments/${id}`, payload);
    if (!response.success) {
      throw new Error('Failed to update payment status');
    }
    return response.data;
  },

  updateCommissionStatus: async (
    id: number,
    payload: { status: 'pending' | 'confirmed' | 'returned'; confirmationDate?: string | null },
  ): Promise<void> => {
    const response = await apiClient.patch<{ success: boolean }>(`/commissions/${id}`, payload);
    if (!response.success) {
      throw new Error('Failed to update commission status');
    }
  },

  fetchLinks: async (params?: Record<string, string>): Promise<PaginatedResponse<AffiliateLinkRecord>> => {
    const query = new URLSearchParams(params ?? { page: '1', pageSize: '20' }).toString();
    return apiClient.get<PaginatedResponse<AffiliateLinkRecord>>(`/links?${query}`);
  },

  updateLinkStatus: async (
    id: number,
    payload: { status: 'approved' | 'rejected'; adminRemarks?: string | null },
  ): Promise<AffiliateLinkRecord> => {
    const response = await apiClient.patch<{ success: boolean; data: AffiliateLinkRecord }>(`/links/${id}/status`, payload);
    if (!response.success) {
      throw new Error('Failed to update link status');
    }
    return response.data;
  },
};

