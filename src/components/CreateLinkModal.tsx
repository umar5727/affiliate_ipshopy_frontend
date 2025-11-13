import { useEffect, useMemo, useState } from 'react';
import { creatorApi } from '../api/creator';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';

interface CreateLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLinkCreated?: (payload: {
    id: number;
    productUrl: string;
    trackingUrl: string;
    source: string | null;
    status: 'approved' | 'pending' | 'rejected';
  }) => void;
}

type ViewState = 'form' | 'success';

export const CreateLinkModal = ({ isOpen, onClose, onLinkCreated }: CreateLinkModalProps) => {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [view, setView] = useState<ViewState>('form');
  const [name, setName] = useState('');
  const [channelLink, setChannelLink] = useState('');
  const [productLink, setProductLink] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdLink, setCreatedLink] = useState<{
    id: number;
    productUrl: string;
    trackingUrl: string;
    source: string | null;
    status: 'approved' | 'pending' | 'rejected';
  } | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  useEffect(() => {
    if (isOpen) {
      setView('form');
      setCopyStatus('idle');
      setCreatedLink(null);
      setProductLink('');
      if (user?.name) {
        setName(user.name);
      }
    } else {
      setProductLink('');
    }
  }, [isOpen, user?.name]);

  const isFormValid = useMemo(() => {
    return name.trim().length > 1 && channelLink.trim().length > 5 && productLink.trim().length > 5;
  }, [name, channelLink, productLink]);

  if (!isOpen) {
    return null;
  }

  const closeModal = () => {
    if (isSubmitting) return;
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFormValid || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await creatorApi.createAffiliateLink({
        url: productLink.trim(),
        source: channelLink.trim() || undefined,
        name: name.trim(),
        channelLink: channelLink.trim() || undefined,
      });

      const linkPayload = {
        id: response.data.id,
        productUrl: response.data.url,
        trackingUrl: response.data.trackingUrl,
        source: response.data.source,
        status: response.data.status,
      } as const;

      setCreatedLink(linkPayload);
      setView('success');
      setCopyStatus('idle');
      setProductLink('');
      if (response.profile?.name) {
        updateUser({ name: response.profile.name });
      } else {
        updateUser({ name: name.trim() });
      }
      onLinkCreated?.(linkPayload);
      showToast('Affiliate link submitted! Copy it below and share with your audience.');
    } catch (error) {
      showToast((error as Error).message ?? 'Failed to create link', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!createdLink) return;
    try {
      await navigator.clipboard.writeText(createdLink.trackingUrl);
      setCopyStatus('copied');
      showToast('Link copied to clipboard');
    } catch (error) {
      setCopyStatus('error');
      showToast('Unable to copy link automatically. Please copy it manually.', 'error');
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={closeModal}>
      <div
        className="modal-content"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <button className="modal-close" type="button" onClick={closeModal} aria-label="Close">
          ×
        </button>

        {view === 'form' && (
          <div className="modal-view">
            <header className="modal-header">
              <h2>Create a new affiliate link</h2>
              <p className="muted">
                Share your channel and the Ipshopy product you plan to promote. We’ll generate a tracking link right away.
              </p>
            </header>

            <div className="modal-body">
              <form className="modal-form" onSubmit={handleSubmit}>
                <label className="form-group">
                  <span>Name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name or creator handle"
                    required
                  />
                </label>
                <label className="form-group">
                  <span>Channel / Social link</span>
                  <input
                    type="url"
                    value={channelLink}
                    onChange={(event) => setChannelLink(event.target.value)}
                    placeholder="https://instagram.com/yourhandle"
                    required
                  />
                </label>
                <label className="form-group">
                  <span>Product link</span>
                  <input
                    type="url"
                    value={productLink}
                    onChange={(event) => setProductLink(event.target.value)}
                    placeholder="https://www.ipshopy.com/product/awesome-item"
                    required
                  />
                </label>
                <button className="button button--primary button--full" type="submit" disabled={!isFormValid || isSubmitting}>
                  {isSubmitting ? 'Creating…' : 'Generate link'}
                </button>
              </form>
            </div>
          </div>
        )}

        {view === 'success' && createdLink && (
          <div className="modal-view modal-success">
            <header className="modal-header">
              <h2>Link ready to share</h2>
              <p className="muted">
                Copy the link below and share it with your audience. We’ll start tracking clicks, orders, and commissions
                instantly.
              </p>
            </header>
            <div className="modal-body">
              <div className="copy-card">
                <span className="copy-card__label">Tracking link</span>
                <div className="copy-card__body">
                  <code className="copy-card__value">{createdLink.trackingUrl}</code>
                  <button type="button" className="button button--sm button--primary" onClick={handleCopy}>
                    {copyStatus === 'copied' ? 'Copied!' : 'Copy link'}
                  </button>
                </div>
                {copyStatus === 'error' && <p className="copy-card__error">Copy failed. Try selecting the link manually.</p>}
              </div>
            </div>
            <footer className="modal-footer">
              <button type="button" className="button button--outline" onClick={closeModal}>
                Close
              </button>
              <button
                type="button"
                className="button button--primary"
                onClick={() => {
                  setView('form');
                  setProductLink('');
                  setProductLink('');
                }}
              >
                Create another link
              </button>
            </footer>
          </div>
        )}
      </div>
    </div>
  );
};


