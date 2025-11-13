import { useEffect, useMemo, useState } from 'react';
import { creatorApi } from '../api/creator';
import { useToast } from '../contexts/ToastContext';
import { useCreatorSettings } from '../contexts/CreatorSettingsContext';

type FilterPreset = '7' | '30' | 'all';

interface PaymentRecord {
  id: number;
  userId: number;
  amount: number;
  status: 'requested' | 'approved' | 'paid' | 'declined';
  paymentDate: string | null;
  createdAt: string;
  updatedAt: string;
}

const presets: Array<{ label: string; value: FilterPreset }> = [
  { label: 'Last 7 days', value: '7' },
  { label: 'Last 30 days', value: '30' },
  { label: 'All time', value: 'all' },
];

const payoutSteps = [
  'Request withdrawal once you meet the minimum confirmed commission.',
  'Ipshopy reviews and approves the payout request.',
  'Manual transfer (UPI, bank, wallet) executed by the admin team.',
  'Payout marked as paid and logged for finance reconciliation.',
];

export const PaymentsPage = () => {
  const { showToast } = useToast();
  const { settings } = useCreatorSettings();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [filter, setFilter] = useState<FilterPreset>('7');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetch = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await creatorApi.fetchPayments(filter === 'all' ? undefined : { range: filter });
        setPayments(response);
      } catch (err) {
        const message = (err as Error).message ?? 'Failed to load payments';
        setError(message);
        showToast(message, 'error');
      } finally {
        setIsLoading(false);
      }
    };

    fetch();
  }, [filter, showToast]);

  const filteredPayments = useMemo(() => {
    if (filter === 'all') {
      return payments;
    }

    const days = filter === '7' ? 7 : 30;
    const threshold = Date.now() - days * 24 * 60 * 60 * 1000;
    return payments.filter((payment) => new Date(payment.createdAt).getTime() >= threshold);
  }, [filter, payments]);

  const lastPayment = useMemo(() => {
    return payments
      .filter((payment) => payment.status === 'paid')
      .sort((a, b) => new Date(b.paymentDate ?? b.createdAt).getTime() - new Date(a.paymentDate ?? a.createdAt).getTime())[0];
  }, [payments]);


  const confirmedCommission = useMemo(() => {
    return payments
      .filter((payment) => payment.status === 'paid')
      .reduce((total, payment) => total + payment.amount, 0);
  }, [payments]);

  const upcomingCommission = useMemo(() => {
    return payments
      .filter((payment) => payment.status === 'approved' || payment.status === 'requested')
      .reduce((total, payment) => total + payment.amount, 0);
  }, [payments]);

  return (
    <section>
      <div className="container card-stack">
        <header className="section-header">
          <div>
            <h1>Your payouts</h1>
            <p className="muted">
              Track every withdrawal request, confirm recent payouts, and plan ahead for upcoming commission releases.
            </p>
            {settings.payout_minimum_threshold && (
              <p className="muted">
                Minimum withdrawal: ₹{Number(settings.payout_minimum_threshold).toLocaleString('en-IN')} • Payout window: {settings.payout_window_days ?? '7'} days
              </p>
            )}
          </div>
        </header>

        <div className="card">
          <h3>How payouts work</h3>
          <div className="video-frame">
            <iframe
              src={settings.video_payments_url ?? 'https://www.youtube.com/embed/zRQp0y1BqgU'}
              title="Understanding Ipshopy payouts"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>

        <div className="payments-summary card">
          <div className="payments-filters">
            {presets.map((preset) => (
              <button
                key={preset.value}
                type="button"
                className={filter === preset.value ? 'button button--primary' : 'button button--ghost'}
                onClick={() => setFilter(preset.value)}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="payments-metrics">
            <article className="metric-card metric-card--admin">
              <span className="metric-label">Last payment</span>
              <span className="metric-value">
                {lastPayment ? `₹${lastPayment.amount.toLocaleString('en-IN')}` : '—'}
              </span>
              <span className="metric-trend">
                {lastPayment ? new Date(lastPayment.paymentDate ?? lastPayment.createdAt).toLocaleDateString('en-IN') : 'No payouts yet'}
              </span>
            </article>
            <article className="metric-card metric-card--admin">
              <span className="metric-label">Confirmed commission</span>
              <span className="metric-value">₹{confirmedCommission.toLocaleString('en-IN')}</span>
              <span className="metric-trend">Total paid to date</span>
            </article>
            <article className="metric-card metric-card--admin">
              <span className="metric-label">Upcoming commission</span>
              <span className="metric-value">₹{upcomingCommission.toLocaleString('en-IN')}</span>
              <span className="metric-trend">Pending approval or payment</span>
            </article>
          </div>
        </div>

        <div className="card">
          <h3>Recent withdrawal requests</h3>
          {isLoading && <p className="muted">Loading payments…</p>}
          {error && <div className="alert alert--error">{error}</div>}
          {!isLoading && !error && filteredPayments.length === 0 && (
            <p className="muted">No withdrawal activity for this period.</p>
          )}
          {!isLoading && !error && filteredPayments.length > 0 && (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Request ID</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Requested on</th>
                    <th>Paid on</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((payment) => (
                    <tr key={payment.id}>
                      <td>#{payment.id}</td>
                      <td>₹{payment.amount.toLocaleString('en-IN')}</td>
                      <td>{payment.status}</td>
                      <td>{new Date(payment.createdAt).toLocaleDateString('en-IN')}</td>
                      <td>{payment.paymentDate ? new Date(payment.paymentDate).toLocaleDateString('en-IN') : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h3>Payout pipeline</h3>
          <ol className="payout-steps">
            {payoutSteps.map((step, index) => (
              <li key={step}>
                <span className="badge">{index + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

