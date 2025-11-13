import { useState, type FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface OtpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface RegistrationData {
  name: string;
  channelLink: string;
  appLink: string;
  websiteLink: string;
}

export const OtpModal = ({ isOpen, onClose, onSuccess }: OtpModalProps) => {
  const { requestOtp, login } = useAuth();
  const [step, setStep] = useState<'mobile' | 'otp' | 'register'>('mobile');
  const [mobileNumber, setMobileNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [registrationData, setRegistrationData] = useState<RegistrationData>({
    name: '',
    channelLink: '',
    appLink: '',
    websiteLink: '',
  });

  if (!isOpen) return null;

  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const cleanMobile = mobileNumber.replace(/\D/g, '');
      if (cleanMobile.length < 10) {
        setError('Please enter a valid mobile number');
        setIsLoading(false);
        return;
      }

      await requestOtp(cleanMobile);
      setStep('otp');
    } catch (err) {
      setError((err as Error).message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const cleanMobile = mobileNumber.replace(/\D/g, '');
      await login(cleanMobile, otp);
      onSuccess();
      onClose();
      // Reset form
      setStep('mobile');
      setMobileNumber('');
      setOtp('');
      setError('');
    } catch (err: unknown) {
      const errorMessage = (err as { message?: string })?.message || 'Failed to verify OTP';
      if (errorMessage.includes('new affiliate')) {
        setStep('register');
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const cleanMobile = mobileNumber.replace(/\D/g, '');
      await login(cleanMobile, otp, {
        name: registrationData.name,
        channelLink: registrationData.channelLink || undefined,
        appLink: registrationData.appLink || undefined,
        websiteLink: registrationData.websiteLink || undefined,
      });
      onSuccess();
      onClose();
      // Reset form
      setStep('mobile');
      setMobileNumber('');
      setOtp('');
      setRegistrationData({ name: '', channelLink: '', appLink: '', websiteLink: '' });
      setError('');
    } catch (err) {
      setError((err as Error).message || 'Failed to complete registration');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setStep('mobile');
    setMobileNumber('');
    setOtp('');
    setError('');
    setRegistrationData({ name: '', channelLink: '', appLink: '', websiteLink: '' });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            {step === 'mobile' && 'Login'}
            {step === 'otp' && 'Enter OTP'}
            {step === 'register' && 'Complete Registration'}
          </h2>
          <button className="modal-close" onClick={handleClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="modal-body">
          {error && <div className="alert alert--error">{error}</div>}

          {step === 'mobile' && (
            <form onSubmit={handleRequestOtp}>
              <div className="form-group">
                <label htmlFor="mobile">Mobile Number</label>
                <input
                  type="tel"
                  id="mobile"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="Enter your mobile number"
                  required
                  disabled={isLoading}
                />
              </div>
              <button type="submit" className="button button--primary" disabled={isLoading}>
                {isLoading ? 'Sending...' : 'Send OTP'}
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp}>
              <div className="form-group">
                <label htmlFor="otp">Enter OTP</label>
                <input
                  type="text"
                  id="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  required
                  disabled={isLoading}
                />
                <p className="form-help">OTP sent to {mobileNumber}</p>
              </div>
              <button type="submit" className="button button--primary" disabled={isLoading}>
                {isLoading ? 'Verifying...' : 'Verify OTP'}
              </button>
              <button
                type="button"
                className="button button--ghost"
                onClick={() => setStep('mobile')}
                disabled={isLoading}
              >
                Change Number
              </button>
            </form>
          )}

          {step === 'register' && (
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input
                  type="text"
                  id="name"
                  value={registrationData.name}
                  onChange={(e) =>
                    setRegistrationData({ ...registrationData, name: e.target.value })
                  }
                  placeholder="Enter your full name"
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="channelLink">Channel Link</label>
                <input
                  type="url"
                  id="channelLink"
                  value={registrationData.channelLink}
                  onChange={(e) =>
                    setRegistrationData({ ...registrationData, channelLink: e.target.value })
                  }
                  placeholder="https://youtube.com/@yourchannel"
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="appLink">App Link</label>
                <input
                  type="url"
                  id="appLink"
                  value={registrationData.appLink}
                  onChange={(e) =>
                    setRegistrationData({ ...registrationData, appLink: e.target.value })
                  }
                  placeholder="https://play.google.com/store/apps/..."
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="websiteLink">Website URL</label>
                <input
                  type="url"
                  id="websiteLink"
                  value={registrationData.websiteLink}
                  onChange={(e) =>
                    setRegistrationData({ ...registrationData, websiteLink: e.target.value })
                  }
                  placeholder="https://yourwebsite.com"
                  disabled={isLoading}
                />
              </div>
              <button type="submit" className="button button--primary" disabled={isLoading}>
                {isLoading ? 'Registering...' : 'Complete Registration'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

