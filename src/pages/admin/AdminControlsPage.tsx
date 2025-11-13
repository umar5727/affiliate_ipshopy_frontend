import { useEffect, useState } from 'react';
import { adminSettingsApi } from '../../api/adminSettings';
import { useToast } from '../../contexts/ToastContext';
import { useCreatorSettings } from '../../contexts/CreatorSettingsContext';

const editableKeys: Array<{ key: keyof FormState; label: string; description: string; type?: 'number' }> = [
  { key: 'video_login_url', label: 'Login page video URL', description: 'YouTube embed (use /embed/ links)' },
  { key: 'video_home_url', label: 'Home page video URL', description: 'Creator onboarding video' },
  { key: 'video_payments_url', label: 'Payments page video URL', description: 'Explain payouts to creators' },
  { key: 'payout_minimum_threshold', label: 'Minimum payout threshold (INR)', description: 'Confirmed commission required before a withdrawal', type: 'number' },
  { key: 'payout_window_days', label: 'Payout review window (days)', description: 'How long finance takes to review requests', type: 'number' },
];

interface FormState {
  video_login_url: string;
  video_home_url: string;
  video_payments_url: string;
  payout_minimum_threshold: string;
  payout_window_days: string;
}

const DEFAULT_FORM: FormState = {
  video_login_url: 'https://www.youtube.com/embed/ger8FFzjmDU',
  video_home_url: 'https://www.youtube.com/embed/Fo9B4y2zUwI',
  video_payments_url: 'https://www.youtube.com/embed/zRQp0y1BqgU',
  payout_minimum_threshold: '1000',
  payout_window_days: '7',
};

export const AdminControlsPage = () => {
  const { showToast } = useToast();
  const { refresh: refreshCreatorSettings } = useCreatorSettings();
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const settings = await adminSettingsApi.list();
        const next = { ...DEFAULT_FORM };
        settings.forEach((setting) => {
          if (setting.key in next) {
            next[setting.key as keyof FormState] = setting.value;
          }
        });
        setForm(next);
      } catch (error) {
        showToast((error as Error).message ?? 'Failed to load settings', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [showToast]);

  const handleSave = async (key: keyof FormState) => {
    setSavingKey(key);
    try {
      await adminSettingsApi.update(key, form[key]);
      showToast('Setting updated');
      await refreshCreatorSettings();
    } catch (error) {
      showToast((error as Error).message ?? 'Failed to update setting', 'error');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <section className="admin-card">
      <h1>Dynamic Admin Controls</h1>
      <p className="muted">Manage videos, payout rules, and creator-facing copy without redeploying the application.</p>

      {loading && <div className="alert alert--info">Loading settings…</div>}

      <div className="settings-grid">
        {editableKeys.map((item) => (
          <form key={item.key} className="card" onSubmit={(event) => event.preventDefault()}>
            <h3>{item.label}</h3>
            <p className="muted">{item.description}</p>
            <input
              type={item.type === 'number' ? 'number' : 'url'}
              value={form[item.key] ?? ''}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  [item.key]: event.target.value,
                }))
              }
              placeholder={DEFAULT_FORM[item.key]}
            />
            <button
              type="button"
              className="button button--primary"
              onClick={() => handleSave(item.key)}
              disabled={savingKey === item.key}
            >
              {savingKey === item.key ? 'Saving…' : 'Save setting'}
            </button>
          </form>
        ))}
      </div>
    </section>
  );
};

