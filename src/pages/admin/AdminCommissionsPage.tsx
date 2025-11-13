import { useCallback, useEffect, useRef, useState } from 'react';
import { adminApi, type CommissionRecord } from '../../api/admin';
import { useToast } from '../../contexts/ToastContext';

const formatCurrency = (amount: number) =>
  amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 });

const formatDate = (value: string | null) => {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

type CommissionStatusFilter = 'all' | 'pending' | 'confirmed' | 'returned';

export const AdminCommissionsPage = () => {
  const { showToast } = useToast();
  const isMountedRef = useRef(true);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingIds, setProcessingIds] = useState<Set<number>>(() => new Set());
  const [filters, setFilters] = useState<{ status: CommissionStatusFilter }>({ status: 'pending' });
  const [pagination, setPagination] = useState<{ page: number; totalPages: number }>({ page: 1, totalPages: 1 });

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchCommissions = useCallback(
    async (page = 1, append = false) => {
      setLoading(true);
      setError(null);
      try {
        const params: Record<string, string> = { page: page.toString(), pageSize: '10' };
        if (filters.status !== 'all') {
          params.status = filters.status;
        }

        const response = await adminApi.fetchCommissions(params);
        if (!isMountedRef.current) return;
        setPagination({ page: response.pagination.page, totalPages: response.pagination.totalPages });
        setCommissions((prev) => (append ? [...prev, ...response.data] : response.data));
      } catch (err) {
        if (!isMountedRef.current) return;
        const message = (err as Error).message ?? 'Failed to fetch commissions';
        setError(message);
        showToast(message, 'error');
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    },
    [filters.status, showToast],
  );

  useEffect(() => {
    fetchCommissions(1, false);
  }, [fetchCommissions]);

  const handleStatusChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setCommissions([]);
    setPagination({ page: 1, totalPages: 1 });
    setFilters({ status: event.target.value as CommissionStatusFilter });
  };

  const handleLoadMore = () => {
    if (!loading && pagination.page < pagination.totalPages) {
      fetchCommissions(pagination.page + 1, true);
    }
  };

  const updateProcessing = (id: number, active: boolean) => {
    setProcessingIds((prev) => {
      const next = new Set(prev);
      if (active) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleCommissionAction = async (commission: CommissionRecord, status: 'confirmed' | 'returned') => {
    updateProcessing(commission.id, true);
    try {
      await adminApi.updateCommissionStatus(commission.id, {
        status,
        confirmationDate: status === 'confirmed' ? new Date().toISOString() : null,
      });
      showToast(status === 'confirmed' ? 'Commission confirmed' : 'Commission marked as returned');
      await fetchCommissions(1, false);
    } catch (err) {
      showToast((err as Error).message ?? 'Failed to update commission', 'error');
    } finally {
      updateProcessing(commission.id, false);
    }
  };

  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <div>
          <h1>Commissions</h1>
          <p className="muted">
            Track every creator commission from order placement through the confirmation window. Actions below let you confirm
            payouts or flag returns.
          </p>
        </div>
        <div className="header-actions">
          <select value={filters.status} onChange={handleStatusChange}>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="returned">Returned</option>
            <option value="all">All</option>
          </select>
          <button type="button" className="button button--ghost" onClick={() => fetchCommissions(1, false)} disabled={loading}>
            Refresh
          </button>
        </div>
      </div>

      {loading && commissions.length === 0 && <div className="alert alert--info">Loading commissions…</div>}
      {error && <div className="alert alert--error">{error}</div>}
      {!loading && !error && commissions.length === 0 && <p className="muted">No commissions match the selected filter.</p>}

      {commissions.length > 0 && (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Commission ID</th>
                <th>Order ID</th>
                <th>Link ID</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Created</th>
                <th>Confirmed</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {commissions.map((commission) => (
                <tr key={commission.id}>
                  <td>#{commission.id}</td>
                  <td>{commission.orderId}</td>
                  <td>{commission.affiliateLinkId ?? '—'}</td>
                  <td>{formatCurrency(commission.amount)}</td>
                  <td>
                    <span
                      className={
                        commission.status === 'confirmed'
                          ? 'status-pill status-pill--success'
                          : commission.status === 'returned'
                          ? 'status-pill status-pill--danger'
                          : 'status-pill status-pill--warning'
                      }
                    >
                      {commission.status}
                    </span>
                  </td>
                  <td>{formatDate(commission.createdAt)}</td>
                  <td>{formatDate(commission.confirmationDate)}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="button button--sm button--primary"
                        onClick={() => handleCommissionAction(commission, 'confirmed')}
                        disabled={processingIds.has(commission.id) || commission.status !== 'pending'}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        className="button button--sm button--outline"
                        onClick={() => handleCommissionAction(commission, 'returned')}
                        disabled={processingIds.has(commission.id) || commission.status !== 'pending'}
                      >
                        Mark returned
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination.page < pagination.totalPages && (
        <button
          type="button"
          className="button button--outline links-load-more"
          onClick={handleLoadMore}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Load more'}
        </button>
      )}
    </section>
  );
};


