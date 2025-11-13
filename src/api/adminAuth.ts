import { apiClient } from './client';
import type { User } from '../contexts/AuthContext';

interface RequestOtpResponse {
  success: boolean;
  message: string;
}

interface VerifyOtpResponse {
  success: boolean;
  admin: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
}

interface RefreshResponse {
  success: boolean;
  admin: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
}

export const adminAuthApi = {
  requestOtp: async (mobileNumber: string): Promise<void> => {
    const response = await apiClient.post<RequestOtpResponse>('/admin/auth/otp/request', { mobileNumber });
    if (!response.success) {
      throw new Error('Failed to request admin OTP');
    }
  },

  verifyOtp: async (mobileNumber: string, otp: string): Promise<VerifyOtpResponse> => {
    const response = await apiClient.post<VerifyOtpResponse>('/admin/auth/otp/verify', {
      mobileNumber,
      otp,
    });
    if (!response.success) {
      throw new Error('Failed to verify admin OTP');
    }
    return response;
  },

  refreshToken: async (refreshToken: string): Promise<RefreshResponse> => {
    const response = await apiClient.post<RefreshResponse>('/admin/auth/refresh', { refreshToken });
    if (!response.success) {
      throw new Error('Failed to refresh admin token');
    }
    return response;
  },
};
