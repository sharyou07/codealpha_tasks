import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { Sparkles, LogIn, Mail, Lock, AlertCircle, ArrowRight, UserCheck } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const redirectUrl = searchParams.get('redirect');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      showToast(`Welcome back, ${user.name}!`, 'success');

      if (redirectUrl) {
        navigate(redirectUrl);
      } else {
        // Spec redirect requirement:
        // USER -> /events, ORGANIZER -> /organizer, ADMIN -> /admin
        if (user.role === 'ADMIN') {
          navigate('/admin');
        } else if (user.role === 'ORGANIZER') {
          navigate('/organizer');
        } else {
          navigate('/events');
        }
      }
    } catch (err: any) {
      console.error('Login failed:', err);
      setError(
        err.response?.data?.message || 'Invalid email or password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (testEmail: string, testPass: string) => {
    setEmail(testEmail);
    setPassword(testPass);
  };

  return (
    <div
      style={{
        maxWidth: '460px',
        margin: '2rem auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem'
      }}
    >
      {/* Brand Header */}
      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '52px',
            height: '52px',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--primary-light)',
            color: '#818CF8',
            marginBottom: '1rem'
          }}
        >
          <LogIn size={26} />
        </div>
        <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>Welcome Back</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem' }}>
          Sign in to access your registered events and dashboard
        </p>
      </div>

      {/* Main Login Card */}
      <div className="card" style={{ padding: '2rem' }}>
        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#F87171',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              marginBottom: '1.25rem'
            }}
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} id="form-login">
          <div className="form-group">
            <label className="form-label" htmlFor="input-login-email">
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={18}
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)'
                }}
              />
              <input
                type="email"
                id="input-login-email"
                className="form-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '2.65rem' }}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label" htmlFor="input-login-password">
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={18}
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)'
                }}
              />
              <input
                type="password"
                id="input-login-password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '2.65rem' }}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg"
            id="btn-submit-login"
            style={{ width: '100%' }}
          >
            <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight size={18} />
          </button>
        </form>

        <div
          style={{
            textAlign: 'center',
            marginTop: '1.5rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            fontSize: '0.875rem',
            color: 'var(--text-secondary)'
          }}
        >
          Don't have an account?{' '}
          <Link
            to="/register"
            id="link-go-to-register"
            style={{ color: '#818CF8', fontWeight: 600, textDecoration: 'underline' }}
          >
            Create one here
          </Link>
        </div>
      </div>

      {/* Quick Test Accounts Quick Fill */}
      <div
        className="card"
        style={{
          padding: '1.25rem',
          background: 'rgba(15, 22, 38, 0.6)',
          border: '1px dashed var(--border-color)'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontSize: '0.85rem',
            fontWeight: 700,
            color: '#A5B4FC',
            marginBottom: '0.75rem'
          }}
        >
          <UserCheck size={16} />
          <span>Quick Demo Logins (Seeded Users):</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => handleQuickLogin('john@example.com', 'password123')}
            className="btn btn-secondary btn-sm"
            id="btn-quick-login-user"
            style={{ justifyContent: 'space-between' }}
          >
            <span>👤 Standard User (John Doe)</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>john@example.com</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickLogin('organizer@example.com', 'password123')}
            className="btn btn-secondary btn-sm"
            id="btn-quick-login-organizer"
            style={{ justifyContent: 'space-between' }}
          >
            <span>⚡ Organizer (TechEvents)</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>organizer@example.com</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickLogin('admin@example.com', 'password123')}
            className="btn btn-secondary btn-sm"
            id="btn-quick-login-admin"
            style={{ justifyContent: 'space-between' }}
          >
            <span>🛡️ Platform Admin</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>admin@example.com</span>
          </button>
        </div>
      </div>
    </div>
  );
};
