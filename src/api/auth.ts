import { apiClient } from './client';

interface RequestOtpResponse {
  success: boolean;
  message: string;
  debug?: { otp: string };
}

interface VerifyOtpResponse {
  success: boolean;
  isNew: boolean;
  user: {
    id: number;
    name: string;
    mobileNumber: string;
    role: 'affiliate' | 'admin';
    status: 'active' | 'pending' | 'suspended';
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
}

interface RefreshTokenResponse {
  success: boolean;
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
}

interface RegistrationData {
  name: string;
  channelLink?: string;
  appLink?: string;
  websiteLink?: string;
}

export const authApi = {
  requestOtp: async (mobileNumber: string): Promise<void> => {
    const response = await apiClient.post<RequestOtpResponse>('/auth/otp/request', {
      mobileNumber,
    });
    if (!response.success) {
      throw new Error('Failed to request OTP');
    }
  },

  verifyOtp: async (
    mobileNumber: string,
    otp: string,
    registrationData?: RegistrationData,
  ): Promise<VerifyOtpResponse> => {
    const response = await apiClient.post<VerifyOtpResponse>('/auth/otp/verify', {
      mobileNumber,
      otp,
      ...registrationData,
    });
    if (!response.success) {
      throw new Error('Failed to verify OTP');
    }
    return response;
  },

  refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse['tokens']> => {
    const response = await apiClient.post<RefreshTokenResponse>('/auth/refresh', {
      refreshToken,
    });
    if (!response.success) {
      throw new Error('Failed to refresh token');
    }
    return response.tokens;
  },
};

