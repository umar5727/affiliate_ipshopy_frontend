import { type FormEvent, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

type Step = 'request' | 'verify';

export const AdminLoginPage = () => {
  const [mobileNumber, setMobileNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<Step>('request');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { requestAdminOtp, loginAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const cleanMobile = (value: string) => value.replace(/\D/g, '').slice(-10);

  const handleRequestOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formatted = cleanMobile(mobileNumber);
    if (formatted.length < 10) {
      setError('Please enter a valid 10 digit mobile number');
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      await requestAdminOtp(formatted);
      setMessage('OTP sent via WhatsApp. Please check your phone.');
      setStep('verify');
      setMobileNumber(formatted);
    } catch (err) {
      setError((err as Error).message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await loginAdmin(cleanMobile(mobileNumber), otp);

      const redirect = searchParams.get('redirect') ?? '/ip/admin/dashboard';
      navigate(redirect, { replace: true });
    } catch (err) {
      setError((err as Error).message || 'Failed to verify OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="admin-card">
      <h1>Admin Login</h1>
      <p className="muted">
        This console is reserved for Ipshopy staff. Enter your registered mobile number to receive a one-time password via WhatsApp and
        unlock reporting, approvals, and configuration tools.
      </p>

      {step === 'request' && (
        <form className="admin-form" onSubmit={handleRequestOtp}>
          <label htmlFor="admin-mobile">Mobile Number</label>
          <input
            id="admin-mobile"
            type="tel"
            value={mobileNumber}
            onChange={(event) => setMobileNumber(event.target.value)}
            placeholder="Enter 10 digit mobile number"
            required
            pattern="[0-9]{10}"
            disabled={loading}
          />
          <button className="button button--primary" type="submit" disabled={loading}>
            {loading ? 'Sending OTP...' : 'Send OTP'}
          </button>
        </form>
      )}

      {step === 'verify' && (
        <form className="admin-form" onSubmit={handleVerifyOtp}>
          <label htmlFor="admin-otp">Enter OTP</label>
          <input
            id="admin-otp"
            type="text"
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="Enter 6 digit OTP"
            maxLength={6}
            required
            disabled={loading}
          />
          <p className="form-help">OTP sent to +91 {mobileNumber}</p>
          <button className="button button--primary" type="submit" disabled={loading}>
            {loading ? 'Verifying OTP...' : 'Verify & Continue'}
          </button>
          <button
            type="button"
            className="button button--ghost"
            onClick={() => {
              setStep('request');
              setOtp('');
              setMessage(null);
              setError(null);
            }}
            disabled={loading}
          >
            Change number
          </button>
        </form>
      )}

      {message && <div className="alert alert--info">{message}</div>}
      {error && <div className="alert alert--error">{error}</div>}
    </section>
  );
};

