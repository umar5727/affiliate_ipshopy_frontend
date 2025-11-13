import { useCallback, useEffect, useRef, useState } from 'react';
import { adminApi, type AffiliateLinkRecord } from '../../api/admin';
import { useToast } from '../../contexts/ToastContext';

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

type LinkStatusFilter = 'pending' | 'approved' | 'rejected' | 'all';

export const AdminCreatorsPage = () => {
  const { showToast } = useToast();
  const isMountedRef = useRef(true);

  const [linkList, setLinkList] = useState<AffiliateLinkRecord[]>([]);
  const [linksLoading, setLinksLoading] = useState(true);
  const [linksError, setLinksError] = useState<string | null>(null);
  const [linkProcessingIds, setLinkProcessingIds] = useState<Set<number>>(() => new Set());
  const [linkFilters, setLinkFilters] = useState<{ status: LinkStatusFilter; search: string }>({
    status: 'pending',
    search: '',
  });
  const [linkSearchInput, setLinkSearchInput] = useState('');
  const [pagination, setPagination] = useState<{ page: number; totalPages: number }>({ page: 1, totalPages: 1 });

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchLinks = useCallback(
    async (page = 1, append = false) => {
      setLinksLoading(true);
      setLinksError(null);
      try {
        const params: Record<string, string> = { page: page.toString(), pageSize: '10' };
        if (linkFilters.status !== 'all') {
          params.status = linkFilters.status;
        }
        if (linkFilters.search) {
          params.search = linkFilters.search;
        }

        const response = await adminApi.fetchLinks(params);
        if (!isMountedRef.current) return;
        setPagination({ page: response.pagination.page, totalPages: response.pagination.totalPages });
        setLinkList((prev) => (append ? [...prev, ...response.data] : response.data));
      } catch (err) {
        if (!isMountedRef.current) return;
        const message = (err as Error).message ?? 'Failed to load links';
        setLinksError(message);
        showToast(message, 'error');
        if (!append) {
          setLinkList([]);
        }
      } finally {
        if (isMountedRef.current) {
          setLinksLoading(false);
        }
      }
    },
    [linkFilters.search, linkFilters.status, showToast],
  );

  useEffect(() => {
    fetchLinks(1, false);
  }, [fetchLinks]);

  const handleStatusFilterChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setPagination({ page: 1, totalPages: 1 });
    setLinkList([]);
    setLinkFilters((prev) => ({ ...prev, status: event.target.value as LinkStatusFilter }));
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPagination({ page: 1, totalPages: 1 });
    setLinkList([]);
    setLinkFilters((prev) => ({ ...prev, search: linkSearchInput.trim() }));
  };

  const handleResetFilters = () => {
    setLinkSearchInput('');
    setPagination({ page: 1, totalPages: 1 });
    setLinkList([]);
    setLinkFilters({ status: 'pending', search: '' });
  };

  const handleLoadMore = () => {
    if (pagination.page < pagination.totalPages && !linksLoading) {
      fetchLinks(pagination.page + 1, true);
    }
  };

  const handleLinkAction = async (link: AffiliateLinkRecord, status: 'approved' | 'rejected') => {
    setLinkProcessingIds((prev) => new Set(prev).add(link.id));
    try {
      let adminRemarks: string | null | undefined;
      if (status === 'rejected') {
        const input = window.prompt('Add a reason for rejection (optional)');
        adminRemarks = input ? input.trim() : null;
      }

      await adminApi.updateLinkStatus(link.id, {
        status,
        adminRemarks,
      });
      showToast(status === 'approved' ? 'Link approved' : 'Link rejected');
      await fetchLinks(1, false);
    } catch (error) {
      showToast((error as Error).message ?? 'Failed to update link', 'error');
    } finally {
      setLinkProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(link.id);
        return next;
      });
    }
  };

  const handleCopyTracking = async (link: AffiliateLinkRecord) => {
    try {
      await navigator.clipboard.writeText(link.trackingUrl);
      showToast('Tracking link copied to clipboard');
    } catch (error) {
      showToast('Unable to copy link automatically. Please copy manually.', 'error');
    }
  };

  return (
    <section className="admin-card">
      <div className="admin-card__header">
        <div>
          <h1>Creators &amp; Links</h1>
          <p className="muted">
            Review creator-submitted affiliate links, apply approvals or rejections, and keep notes that sync to creator
            notifications instantly.
          </p>
        </div>
        <div className="header-actions">
          <select value={linkFilters.status} onChange={handleStatusFilterChange}>
            <option value="pending">Pending review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="all">All</option>
          </select>
          <button type="button" className="button button--ghost" onClick={() => fetchLinks(1, false)} disabled={linksLoading}>
            Refresh
          </button>
        </div>
      </div>

      <div className="links-filters">
        <form onSubmit={handleSearchSubmit}>
          <input
            type="search"
            value={linkSearchInput}
            onChange={(event) => setLinkSearchInput(event.target.value)}
            placeholder="Search by URL or creator"
          />
          <button type="submit" className="button button--sm button--primary">
            Search
          </button>
        </form>
        <button type="button" className="button button--sm button--outline" onClick={handleResetFilters}>
          Reset
        </button>
      </div>

      {linksLoading && linkList.length === 0 && <div className="alert alert--info">Loading links for review…</div>}
      {linksError && <div className="alert alert--error">Unable to load links: {linksError}</div>}
      {!linksLoading && !linksError && linkList.length === 0 && (
        <p className="muted">No links match the selected filters.</p>
      )}
      {linkList.length > 0 && (
        <div className="admin-table-wrapper">
          <table className="admin-table admin-table--stackable">
            <thead>
              <tr>
                <th>Link ID</th>
                <th>Creator</th>
                <th>Product URL</th>
                <th>Tracking URL</th>
                <th>Channel</th>
                <th>Status</th>
                <th>Remarks</th>
                <th>Submitted</th>
                <th>Last Reviewed</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {linkList.map((link) => (
                <tr key={link.id}>
                  <td data-label="Link ID">#{link.id}</td>
                  <td data-label="Creator">{link.userName ? `${link.userName} (#${link.userId})` : `#${link.userId}`}</td>
                  <td data-label="Product URL">
                    <a href={link.url} target="_blank" rel="noreferrer">
                      {link.url}
                    </a>
                  </td>
                  <td data-label="Tracking URL">
                    <div className="link-copy-cell">
                      <span className="link-copy-cell__text">{link.trackingUrl}</span>
                      <button
                        type="button"
                        className="button button--sm button--ghost"
                        onClick={() => handleCopyTracking(link)}
                      >
                        Copy
                      </button>
                    </div>
                  </td>
                  <td data-label="Channel">{link.source || '—'}</td>
                  <td data-label="Status">
                    <span
                      className={
                        link.status === 'approved'
                          ? 'status-pill status-pill--success'
                          : link.status === 'rejected'
                          ? 'status-pill status-pill--danger'
                          : 'status-pill status-pill--pending'
                      }
                    >
                      {link.status}
                    </span>
                  </td>
                  <td data-label="Remarks">{link.adminRemarks || '—'}</td>
                  <td data-label="Submitted">{formatDate(link.createdAt)}</td>
                  <td data-label="Last Reviewed">{formatDate(link.lastReviewedAt)}</td>
                  <td data-label="Actions">
                    <div className="table-actions">
                      <button
                        type="button"
                        className="button button--sm button--primary"
                        disabled={linkProcessingIds.has(link.id) || link.status === 'approved'}
                        onClick={() => handleLinkAction(link, 'approved')}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="button button--sm button--danger"
                        disabled={linkProcessingIds.has(link.id) || link.status === 'rejected'}
                        onClick={() => handleLinkAction(link, 'rejected')}
                      >
                        Reject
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
          disabled={linksLoading}
        >
          {linksLoading ? 'Loading…' : 'Load more'}
        </button>
      )}
    </section>
  );
};


