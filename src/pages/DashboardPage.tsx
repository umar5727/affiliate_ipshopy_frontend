import { useEffect, useMemo, useState } from 'react';
import { apiClient } from '../api/client';
import { creatorApi } from '../api/creator';

type Metric = {
  label: string;
  value: string;
  trend: string;
};

interface OverviewResponse {
  success: boolean;
  data: {
    lifetimeClicks: number;
    confirmedOrders: number;
    pendingCommission: number;
    confirmedCommission: number;
    paidOut: number;
    withdrawableCommission: number;
  };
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
  status: 'approved' | 'rejected' | 'pending';
}

const formatCurrency = (amount: number) =>
  amount.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  });

export const DashboardPage = () => {
  const [metricsResponse, setMetricsResponse] = useState<OverviewResponse['data'] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [links, setLinks] = useState<LinkPerformanceRecord[]>([]);
  const [linksError, setLinksError] = useState<string | null>(null);
  const [linksLoading, setLinksLoading] = useState(false);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiClient.get<OverviewResponse>('/analytics/overview');
        setMetricsResponse(response.data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  useEffect(() => {
    const fetchLinks = async () => {
      try {
        setLinksLoading(true);
        setLinksError(null);
        const data = await creatorApi.fetchLinkPerformance();
        setLinks(data);
      } catch (err) {
        setLinksError((err as Error).message ?? 'Failed to load link performance');
      } finally {
        setLinksLoading(false);
      }
    };

    fetchLinks();
  }, []);

  const metrics: Metric[] = useMemo(() => {
    if (!metricsResponse) {
      return [
        { label: 'Lifetime Clicks', value: '—', trend: 'Connect to API' },
        { label: 'Confirmed Orders', value: '—', trend: 'Connect to API' },
        { label: 'Pending Commission', value: '—', trend: 'Awaiting data' },
        { label: 'Paid Out', value: '—', trend: 'Awaiting data' },
      ];
    }

    return [
      { label: 'Lifetime Clicks', value: metricsResponse.lifetimeClicks.toLocaleString(), trend: 'Tracked via link events' },
      { label: 'Confirmed Orders', value: metricsResponse.confirmedOrders.toLocaleString(), trend: 'All time' },
      {
        label: 'Pending Commission',
        value: formatCurrency(metricsResponse.pendingCommission),
        trend: 'Waiting for return window',
      },
      { label: 'Paid Out', value: formatCurrency(metricsResponse.paidOut), trend: 'Manual approvals' },
    ];
  }, [metricsResponse]);

  return (
    <section>
      <div className="container dashboard">
        <header className="section-header">
          <div>
            <h1>Affiliate Performance</h1>
            <p>Unified analytics for every Ipshopy creator, across links and platforms.</p>
          </div>
          <div className="filters">
            <select defaultValue="last_7">
              <option value="yesterday">Yesterday</option>
              <option value="last_7">Last 7 days</option>
              <option value="last_30">Last 30 days</option>
              <option value="all_time">All time</option>
            </select>
          </div>
        </header>

        {error && <div className="alert alert--error">Unable to load metrics: {error}</div>}
        {loading && <div className="alert alert--info">Loading metrics from API…</div>}

        <div className="grid-metrics">
          {metrics.map((metric) => (
            <article key={metric.label} className="metric-card">
              <span className="metric-label">{metric.label}</span>
              <span className="metric-value">{metric.value}</span>
              <span className="metric-trend">{metric.trend}</span>
            </article>
          ))}
        </div>

        <div className="dashboard-grid">
          <div className="card">
            <h3>Referral Links</h3>
            {linksLoading && <p className="muted">Loading link performance…</p>}
            {linksError && <div className="alert alert--error">{linksError}</div>}
            {!linksLoading && !linksError && links.length === 0 && (
              <p className="muted">Create your first link from the home page to see performance here.</p>
            )}
            {!linksLoading && !linksError && links.length > 0 && (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Link</th>
                      <th>Clicks</th>
                      <th>Orders</th>
                      <th>Earnings</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {links.slice(0, 5).map((link) => (
                      <tr key={link.id}>
                        <td>
                          <a href={link.trackingUrl} target="_blank" rel="noreferrer">
                            {link.trackingUrl}
                          </a>
                        </td>
                        <td>{link.clicks}</td>
                        <td>{link.orders}</td>
                        <td>₹{link.earnings.toLocaleString('en-IN')}</td>
                        <td>
                          <span className={link.status === 'approved' ? 'status-pill status-pill--success' : link.status === 'rejected' ? 'status-pill status-pill--danger' : 'status-pill status-pill--pending'}>
                            {link.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="card">
            <h3>Order Timeline</h3>
            <p className="muted">
              OpenCart webhooks queue order events instantly—no impact to checkout—and update commission status in the background.
            </p>
            <ul className="timeline">
              <li>
                <span className="timeline-dot" />
                <div>
                  <strong>Order #10452</strong>
                  <p>Pending → Confirmation on 24 Nov (return window 7 days)</p>
                </div>
              </li>
              <li>
                <span className="timeline-dot" />
                <div>
                  <strong>Order #10412</strong>
                  <p>Confirmed and ready for withdrawal.</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

