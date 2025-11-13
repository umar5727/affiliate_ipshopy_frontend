import { apiClient } from './client';

interface CreateLinkPayload {
  url: string;
  source?: string | null;
  productId?: number | null;
  name?: string;
  channelLink?: string;
  appLink?: string;
  websiteLink?: string;
}

interface CreateLinkResponse {
  success: boolean;
  data: {
    id: number;
    userId: number;
    productId: number | null;
    url: string;
    trackingUrl: string;
    source: string | null;
    createdAt: string;
    status: 'approved' | 'pending' | 'rejected';
    adminRemarks: string | null;
    lastReviewedAt: string | null;
  };
  profile?: {
    id: number;
    name: string;
    mobileNumber: string;
    channelLink: string | null;
  };
}

interface PaymentRecord {
  id: number;
  userId: number;
  amount: number;
  status: 'requested' | 'approved' | 'paid' | 'declined';
  paymentDate: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PaymentsResponse {
  success: boolean;
  data: PaymentRecord[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

interface CreatorSettingsResponse {
  success: boolean;
  data: Record<string, string | null>;
}

interface LinkPerformanceRecord {
  id: number;
  url: string;
  trackingUrl: string;
  source: string | null;
  createdAt: string;
  clicks: number;
  orders: number;
  earnings: number;
  status: 'approved' | 'pending' | 'rejected';
  adminRemarks: string | null;
}

interface NotificationRecord {
  id: number;
  title: string;
  body: string;
  type: 'info' | 'warning' | 'link_rejected' | 'link_approved';
  readAt: string | null;
  createdAt: string;
}

export const creatorApi = {
  createAffiliateLink: async (payload: CreateLinkPayload) => {
    const response = await apiClient.post<CreateLinkResponse>('/links', payload);
    if (!response.success) {
      throw new Error('Failed to create affiliate link');
    }
    return response;
  },

  fetchPayments: async (params?: Record<string, string>): Promise<PaymentRecord[]> => {
    const query = new URLSearchParams(params ?? {}).toString();
    const path = query ? `/payments?${query}` : '/payments';
    const response = await apiClient.get<PaymentsResponse>(path);
    if (!response.success) {
      throw new Error('Failed to fetch payments');
    }
    return response.data ?? [];
  },

  fetchSettings: async (): Promise<Record<string, string | null>> => {
    const response = await apiClient.get<CreatorSettingsResponse>('/settings/creator');
    if (!response.success) {
      throw new Error('Failed to load creator settings');
    }
    return response.data;
  },

  fetchLinkPerformance: async (): Promise<LinkPerformanceRecord[]> => {
    const response = await apiClient.get<{ success: boolean; data: LinkPerformanceRecord[] }>('/analytics/links');
    if (!response.success) {
      throw new Error('Failed to load link performance');
    }
    return response.data;
  },

  fetchNotifications: async (): Promise<NotificationRecord[]> => {
    const response = await apiClient.get<{ success: boolean; data: NotificationRecord[] }>('/notifications');
    if (!response.success) {
      throw new Error('Failed to load notifications');
    }
    return response.data;
  },

  markNotificationRead: async (id: number): Promise<void> => {
    const response = await apiClient.patch<{ success: boolean }>(`/notifications/${id}`, { read: true });
    if (!response.success) {
      throw new Error('Failed to mark notification as read');
    }
  },
};

