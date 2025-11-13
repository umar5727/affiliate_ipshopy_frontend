import { useCallback, useEffect, useRef, useState } from 'react';
import { adminApi, type PaymentRecord } from '../../api/admin';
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

type PaymentStatusFilter = 'all' | 'requested' | 'approved' | 'paid' | 'declined';

export const AdminPaymentsPage = () => {
  const { showToast } = useToast();
  const isMountedRef = useRef(true);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingIds, setProcessingIds] = useState<Set<number>>(() => new Set());
  const [filters, setFilters] = useState<{ status: PaymentStatusFilter }>({ status: 'requested' });
  const [pagination, setPagination] = useState<{ page: number; totalPages: number }>({ page: 1, totalPages: 1 });

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchPayments = useCallback(
    async (page = 1, append = false) => {
      setLoading(true);
      setError(null);
      try {
        const params: Record<string, string> = { page: page.toString(), pageSize: '10' };
        if (filters.status !== 'all') {
          params.status = filters.status;
        }

        const response = await adminApi.fetchPayments(params);
        if (!isMountedRef.current) {
          return;
        }
        setPagination({ page: response.pagination.page, totalPages: response.pagination.totalPages });
        setPayments((prev) => (append ? [...prev, ...response.data] : response.data));
      } catch (err) {
        if (!isMountedRef.current) return;
        const message = (err as Error).message ?? 'Failed to fetch payments';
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
    fetchPayments(1, false);
  }, [fetchPayments]);

  const updateProcessing = useCallback((id: number, active: boolean) => {
    setProcessingIds((prev) => {
      const next = new Set(prev);
      if (active) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  }, []);

  const handleStatusChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setPayments([]);
    setPagination({ page: 1, totalPages: 1 });
    setFilters({ status: event.target.value as PaymentStatusFilter });
  };

  const handleLoadMore = () => {
    if (!loading && pagination.page < pagination.totalPages) {
      fetchPayments(pagination.page + 1, true);
    }
  };

  const handlePaymentAction = async (payment: PaymentRecord, status: 'approved' | 'declined' | 'paid') => {
    updateProcessing(payment.id, true);
    try {
      const payload: {
        status: 'approved' | 'declined' | 'paid';
        paymentDate?: string;
        transactionRef?: string | null;
      } = { status };

      if (status === 'paid') {
        payload.paymentDate = new Date().toISOString();
        const transactionRef = window.prompt('Enter transaction reference (optional)');
        if (transactionRef !== null && transactionRef.trim() !== '') {
          payload.transactionRef = transactionRef.trim();
        }
      }

      await adminApi.updatePaymentStatus(payment.id, payload);
      showToast(
        status === 'approved'
          ? 'Payment request approved'
          : status === 'declined'
          ? 'Payment request declined'
          : 'Payment marked as paid',
      );
      await fetchPayments(1, false);
    } catch (err) {
      showToast((err as Error).message ?? 'Failed to update payment', 'error');
    } finally {
      updateProcessing(payment.id, false);
    }
  };

  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <div>
          <h1>Payments</h1>
          <p className="muted">
            Review payout requests and track the lifecycle from request to manual disbursement. Use the filters to jump between
            pending approvals and historic payouts.
          </p>
        </div>
        <div className="header-actions">
          <select value={filters.status} onChange={handleStatusChange}>
            <option value="requested">Pending approval</option>
            <option value="approved">Approved</option>
            <option value="paid">Paid</option>
            <option value="declined">Declined</option>
            <option value="all">All</option>
          </select>
          <button type="button" className="button button--ghost" onClick={() => fetchPayments(1, false)} disabled={loading}>
            Refresh
          </button>
        </div>
      </div>

      {loading && payments.length === 0 && <div className="alert alert--info">Loading payments…</div>}
      {error && <div className="alert alert--error">{error}</div>}
      {!loading && !error && payments.length === 0 && <p className="muted">No payments match the selected filter.</p>}

      {payments.length > 0 && (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Creator ID</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Requested On</th>
                <th>Paid On</th>
                <th>Transaction Ref</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>#{payment.id}</td>
                  <td>{payment.userId}</td>
                  <td>{formatCurrency(payment.amount)}</td>
                  <td>
                    <span
                      className={
                        payment.status === 'paid'
                          ? 'status-pill status-pill--success'
                          : payment.status === 'declined'
                          ? 'status-pill status-pill--danger'
                          : payment.status === 'approved'
                          ? 'status-pill status-pill--warning'
                          : 'status-pill status-pill--pending'
                      }
                    >
                      {payment.status}
                    </span>
                  </td>
                  <td>{formatDate(payment.createdAt)}</td>
                  <td>{formatDate(payment.paymentDate)}</td>
                  <td>{payment.transactionRef || '—'}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="button button--sm button--primary"
                        onClick={() => handlePaymentAction(payment, 'approved')}
                        disabled={processingIds.has(payment.id) || payment.status !== 'requested'}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="button button--sm button--outline"
                        onClick={() => handlePaymentAction(payment, 'paid')}
                        disabled={processingIds.has(payment.id) || payment.status !== 'approved'}
                      >
                        Mark paid
                      </button>
                      <button
                        type="button"
                        className="button button--sm button--danger"
                        onClick={() => handlePaymentAction(payment, 'declined')}
                        disabled={processingIds.has(payment.id) || payment.status !== 'requested'}
                      >
                        Decline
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
        <button type="button" className="button button--outline links-load-more" onClick={handleLoadMore} disabled={loading}>
          {loading ? 'Loading…' : 'Load more'}
        </button>
      )}
    </section>
  );
};


