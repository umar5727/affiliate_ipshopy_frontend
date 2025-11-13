import { useState } from 'react';
import { CreateLinkModal } from '../components/CreateLinkModal';
import { useCreatorSettings } from '../contexts/CreatorSettingsContext';

export const HomePage = () => {
  const { settings } = useCreatorSettings();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  return (
    <>
      <section className="home">
        <div className="container">
          <div className="home__hero">
            <div className="home__video">
              <div className="video-frame">
                <iframe
                  src={settings.video_home_url ?? 'https://www.youtube.com/embed/Fo9B4y2zUwI'}
                  title="How to create your Ipshopy affiliate link"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </div>
            <div className="home__content">
              <span className="tag">Get started</span>
              <h1>Your creator hub, streamlined.</h1>
              <p>
                Watch the quick walkthrough to see how creators are generating affiliate links in seconds. Then share your favourite
                Ipshopy products with your audience, track real-time performance, and enjoy manual payouts vetted by the Ipshopy team.
              </p>
              <ul className="checked-list">
                <li>Curated product catalogue ready for your next campaign</li>
                <li>Live dashboards that track clicks, sales, and confirmed commission</li>
                <li>Hands-on payment reviews so you get paid accurately</li>
              </ul>
            </div>
          </div>

          <div className="home__form card">
            <div>
              <h2>Create a new affiliate link</h2>
              <p className="muted">
                Share the product you want to promote. We’ll capture every click and sale so you can monitor performance instantly.
              </p>
              {settings.payout_minimum_threshold && (
                <p className="muted">
                  Minimum confirmed commission for withdrawals: ₹{Number(settings.payout_minimum_threshold).toLocaleString('en-IN')} • Payout window: {settings.payout_window_days ?? '7'} days
                </p>
              )}
            </div>
            <div className="home__cta">
              <button type="button" className="button button--primary button--lg" onClick={() => setIsCreateModalOpen(true)}>
                Launch create link wizard
              </button>
              <p className="muted home__cta-note">
                You’ll share your channel URL and the product you’d like to promote. A trackable link appears instantly inside the popup.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CreateLinkModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />
    </>
  );
};

