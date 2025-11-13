import { apiClient } from './client';

interface SettingRecord {
  key: string;
  value: string;
  description: string | null;
  updatedAt: string;
}

interface ListSettingsResponse {
  success: boolean;
  data: SettingRecord[];
}

interface UpdateSettingResponse {
  success: boolean;
  data: SettingRecord;
}

export const adminSettingsApi = {
  list: async (): Promise<SettingRecord[]> => {
    const response = await apiClient.get<ListSettingsResponse>('/settings');
    if (!response.success) {
      throw new Error('Failed to load admin settings');
    }
    return response.data;
  },

  update: async (key: string, value: string, description?: string | null): Promise<SettingRecord> => {
    const response = await apiClient.post<UpdateSettingResponse>('/settings', { key, value, description });
    if (!response.success) {
      throw new Error('Failed to update setting');
    }
    return response.data;
  },
};
