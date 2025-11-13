import { useEffect, useState } from 'react';
import { creatorApi } from '../api/creator';
import { useToast } from '../contexts/ToastContext';

interface LinkRecord {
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

export const LinksPage = () => {
  const { showToast } = useToast();
  const [links, setLinks] = useState<LinkRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copyingId, setCopyingId] = useState<number | null>(null);

  useEffect(() => {
    const fetchLinks = async () => {
      setLoading(true);
      setError(null);
      try {
        const [linkData, notificationData] = await Promise.all([
          creatorApi.fetchLinkPerformance(),
          creatorApi.fetchNotifications(),
        ]);
        setLinks(linkData);
        setNotifications(notificationData);
      } catch (err) {
        const message = (err as Error).message ?? 'Failed to load links';
        setError(message);
        showToast(message, 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchLinks();
  }, [showToast]);

  const getStatusClass = (status: LinkRecord['status']) => {
    if (status === 'approved') {
      return 'status-pill status-pill--success';
    }
    if (status === 'rejected') {
      return 'status-pill status-pill--danger';
    }
    return 'status-pill status-pill--pending';
  };

  const handleCopy = async (link: LinkRecord) => {
    try {
      setCopyingId(link.id);
      await navigator.clipboard.writeText(link.trackingUrl);
      showToast('Link copied to clipboard');
    } catch (err) {
      showToast('Unable to copy automatically. Please copy the link manually.', 'error');
    } finally {
      setCopyingId(null);
    }
  };

  return (
    <section>
      <div className="container card-stack">
        <header className="section-header">
          <div>
            <h1>Your affiliate links</h1>
            <p className="muted">
              Review every Ipshopy product link you’ve created. Approvals from the admin team appear instantly.
            </p>
          </div>
        </header>
        <div className="card">
          <h3>Link library</h3>
          {notifications
            .filter((notification) => notification.type === 'link_rejected')
            .slice(0, 1)
            .map((notification) => (
              <div key={notification.id} className="alert alert--warning">
                {notification.body}
              </div>
            ))}
          {loading && <p className="muted">Loading links…</p>}
          {error && <div className="alert alert--error">{error}</div>}
          {!loading && !error && links.length === 0 && <p className="muted">You haven’t created any affiliate links yet.</p>}
          {!loading && !error && links.length > 0 && (
            <div className="admin-table-wrapper">
              <table className="admin-table admin-table--stackable">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Product link</th>
                    <th>Tracking link</th>
                    <th>Channel source</th>
                    <th>Status</th>
                    <th>Clicks</th>
                    <th>Orders</th>
                    <th>Earnings</th>
                    <th>Remarks</th>
                    <th>Created on</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {links.map((link) => (
                    <tr key={link.id}>
                      <td data-label="ID">#{link.id}</td>
                      <td data-label="Product link">
                        <a href={link.url} target="_blank" rel="noreferrer">
                          {link.url}
                        </a>
                      </td>
                      <td data-label="Tracking link">
                        <div className="link-copy-cell">
                          <span className="link-copy-cell__text">{link.trackingUrl}</span>
                          <button
                            type="button"
                            className="button button--sm button--ghost"
                            onClick={() => handleCopy(link)}
                            disabled={copyingId === link.id}
                          >
                            {copyingId === link.id ? 'Copied!' : 'Copy'}
                          </button>
                        </div>
                      </td>
                      <td data-label="Channel source">{link.source || '—'}</td>
                      <td data-label="Status">
                        <span className={getStatusClass(link.status)}>{link.status}</span>
                      </td>
                      <td data-label="Clicks">{link.clicks}</td>
                      <td data-label="Orders">{link.orders}</td>
                      <td data-label="Earnings">₹{link.earnings.toLocaleString('en-IN')}</td>
                      <td data-label="Remarks">{link.adminRemarks || '—'}</td>
                      <td data-label="Created on">{new Date(link.createdAt).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

