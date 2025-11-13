import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OtpModal } from '../components/OtpModal';
import { useAuth } from '../contexts/AuthContext';
import { useCreatorSettings } from '../contexts/CreatorSettingsContext';

export const LoginPage = () => {
  const [showModal, setShowModal] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { settings } = useCreatorSettings();

  const handleSuccess = () => {
    navigate('/home', { replace: true });
  };

  const handleOpen = () => {
    if (isAuthenticated) {
      navigate('/home');
    } else {
      setShowModal(true);
    }
  };

  return (
    <>
      <main className="login-page">
        <section className="login-hero">
          <div className="login-video">
            <div className="video-frame">
              <iframe
                src={settings.video_login_url ?? 'https://www.youtube.com/embed/ger8FFzjmDU'}
                title="Welcome to Ipshopy Affiliates"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
          <div className="login-content">
            <span className="tag">Ipshopy Creator Network</span>
            <h1>Earn more with every recommendation</h1>
            <p>
              Join a fast-growing community of creators leveraging Ipshopy’s curated catalogue. Track performance in real time, request
              payouts on your terms, and unlock exclusive partnership opportunities designed for modern affiliates.
            </p>
            <div className="login-cta">
              <button className="button button--primary" onClick={handleOpen}>
                {isAuthenticated ? 'Go to Home' : 'Join Now'}
              </button>
              <p className="muted">
                Already applied? Enter your mobile number to receive an OTP and access your dashboard instantly.
              </p>
            </div>
          </div>
        </section>

        <section className="login-highlight">
          <div className="card">
            <h2>Why Ipshopy Affiliates?</h2>
            <ul className="checked-list">
              <li>One-click link creation for every Ipshopy product you love</li>
              <li>Real-time insights on clicks, sales, and confirmed commission</li>
              <li>Manual payout reviews that keep trust &amp; transparency front and center</li>
              <li>Admin-curated resources to help you promote smarter across channels</li>
            </ul>
          </div>
        </section>
      </main>

      <OtpModal isOpen={showModal} onClose={() => setShowModal(false)} onSuccess={handleSuccess} />
    </>
  );
};

