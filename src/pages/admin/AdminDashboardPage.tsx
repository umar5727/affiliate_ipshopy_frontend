import { useEffect, useState, useCallback, useRef } from 'react';
import { adminApi, type OverviewMetrics } from '../../api/admin';
import { useAuth } from '../../contexts/AuthContext';

type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

const initialState = <T,>(): AsyncState<T> => ({
  data: null,
  loading: true,
  error: null,
});

const formatCurrency = (amount: number) =>
  amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 });

export const AdminDashboardPage = () => {
  const { user } = useAuth();
  const isMountedRef = useRef(true);
  const [overview, setOverview] = useState<AsyncState<OverviewMetrics>>(initialState);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchOverview = useCallback(async () => {
    setOverview((prev) => ({ ...prev, loading: true }));
    try {
      const data = await adminApi.fetchOverview();
      if (!isMountedRef.current) return;
      setOverview({ data, loading: false, error: null });
    } catch (error) {
      if (!isMountedRef.current) return;
      setOverview({ data: null, loading: false, error: (error as Error).message });
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  return (
    <div className="admin-dashboard">
      <section className="admin-card">
        <div className="admin-card__header">
          <div>
            <h1>Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}</h1>
            <p className="muted">
              Monitor creator performance, approve withdrawals, and manage affiliate settings from a single console.
            </p>
          </div>
        </div>

        <div className="admin-metrics">
          {overview.loading && <div className="alert alert--info">Loading metrics…</div>}
          {overview.error && (
            <div className="alert alert--error">Unable to load metrics: {overview.error}</div>
          )}
          {overview.data && (
            <>
              <article className="metric-card metric-card--admin">
                <span className="metric-label">Withdrawable Commission</span>
                <span className="metric-value">{formatCurrency(overview.data.withdrawableCommission)}</span>
                <span className="metric-trend">Confirmed minus paid out</span>
              </article>
              <article className="metric-card metric-card--admin">
                <span className="metric-label">Pending Commission</span>
                <span className="metric-value">{formatCurrency(overview.data.pendingCommission)}</span>
                <span className="metric-trend">Awaiting return window</span>
              </article>
              <article className="metric-card metric-card--admin">
                <span className="metric-label">Confirmed Orders</span>
                <span className="metric-value">{overview.data.confirmedOrders.toLocaleString()}</span>
                <span className="metric-trend">All time</span>
              </article>
              <article className="metric-card metric-card--admin">
                <span className="metric-label">Total Paid Out</span>
                <span className="metric-value">{formatCurrency(overview.data.paidOut)}</span>
                <span className="metric-trend">Manual payouts marked paid</span>
              </article>
            </>
          )}
        </div>
      </section>
    </div>
  );
};
