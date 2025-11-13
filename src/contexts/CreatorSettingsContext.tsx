import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { creatorApi } from '../api/creator';

interface CreatorSettings {
  video_login_url: string | null;
  video_home_url: string | null;
  video_payments_url: string | null;
  payout_minimum_threshold: string | null;
  payout_window_days: string | null;
}

interface CreatorSettingsValue {
  settings: CreatorSettings;
  isLoading: boolean;
  refresh: () => Promise<void>;
}

const DEFAULT_SETTINGS: CreatorSettings = {
  video_login_url: 'https://www.youtube.com/embed/ger8FFzjmDU',
  video_home_url: 'https://www.youtube.com/embed/Fo9B4y2zUwI',
  video_payments_url: 'https://www.youtube.com/embed/zRQp0y1BqgU',
  payout_minimum_threshold: '1000',
  payout_window_days: '7',
};

const CreatorSettingsContext = createContext<CreatorSettingsValue | null>(null);

export const useCreatorSettings = () => {
  const ctx = useContext(CreatorSettingsContext);
  if (!ctx) {
    throw new Error('useCreatorSettings must be used inside CreatorSettingsProvider');
  }
  return ctx;
};

export const CreatorSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<CreatorSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = async () => {
    setIsLoading(true);
    try {
      const data = await creatorApi.fetchSettings();
      setSettings((prev) => ({ ...prev, ...data }));
    } catch (error) {
      console.error('Failed to fetch creator settings', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const value = useMemo(
    () => ({
      settings,
      isLoading,
      refresh,
    }),
    [settings, isLoading],
  );

  return <CreatorSettingsContext.Provider value={value}>{children}</CreatorSettingsContext.Provider>;
};
