import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { NoticeBanner } from '../components/common/NoticeBanner';

export function LoginPage() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/profile';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetMsg, setResetMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login({ email: email.trim(), password });
      setUser(res.user);
      navigate(res.user.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetNotice = async () => {
    setError('');
    setResetMsg('');
    if (!email.trim()) {
      setError('Enter your email address above first to check password reset options.');
      return;
    }
    try {
      const res = await api.requestResetInfo(email.trim());
      setResetMsg(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check reset.');
    }
  };

  return (
    <div className="page-shell lg-page">
      <div className="sx-in" style={{ maxWidth: '920px' }}>
        <div className="auth-card">
          <div className="auth-brand">
            <div>
              <img src="/assets/stepcone_favicon.png" alt="STEPCONE" width={48} height={48} />
              <h2 className="hx-title" style={{ marginTop: '16px', fontSize: '1.6rem' }}>
                STEPCONE 2027
              </h2>
              <p style={{ color: 'var(--t-text-2)', lineHeight: 1.6 }}>
                <strong style={{ color: 'var(--t-blue)' }}>Genesis</strong> to{' '}
                <strong style={{ color: 'var(--t-green)' }}>Regenesis</strong>
                <br />
                29–30 January 2027 · GMRIT, Rajam
              </p>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--t-text-3)', margin: 0 }}>
              Access your participant dashboard, registered event passes, and team confirmations.
            </p>
          </div>

          <div className="auth-form-pane">
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '6px' }}>Participant Login</h1>
            <p style={{ color: 'var(--t-text-2)', marginBottom: '20px', fontSize: '0.94rem' }}>
              Sign in with your STEPCONE 2027 account.
            </p>

            {error && (
              <div className="mb-3">
                <NoticeBanner variant="error">{error}</NoticeBanner>
              </div>
            )}
            {resetMsg && (
              <div className="mb-3">
                <NoticeBanner variant="info">{resetMsg}</NoticeBanner>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="login-email" className="form-label fw-bold">
                  Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: 13, top: 14, color: 'var(--t-text-3)' }} />
                  <input
                    id="login-email"
                    type="email"
                    className="sc-input"
                    style={{ paddingLeft: '38px' }}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@college.edu.in"
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="login-password" className="form-label fw-bold">
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: 13, top: 14, color: 'var(--t-text-3)' }} />
                  <input
                    id="login-password"
                    type={showPass ? 'text' : 'password'}
                    className="sc-input"
                    style={{ paddingLeft: '38px', paddingRight: '42px' }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPass((v) => !v)}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: 9,
                      background: 'none',
                      border: 0,
                      color: 'var(--t-text-3)',
                      cursor: 'pointer',
                    }}
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="d-flex justify-content-between align-items-center mb-3">
                <button
                  type="button"
                  onClick={handleResetNotice}
                  style={{
                    background: 'none',
                    border: 0,
                    padding: 0,
                    color: 'var(--t-olive-dark)',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Forgot password?
                </button>
                <Link to="/admin/login" style={{ fontSize: '0.86rem', color: 'var(--t-text-2)' }}>
                  Admin Portal →
                </Link>
              </div>

              <button type="submit" disabled={loading} className="btn-pill btn-pill--solid w-100">
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--t-line)', fontSize: '0.92rem' }}>
              New to STEPCONE 2027?{' '}
              <Link to="/signup" style={{ color: 'var(--t-olive-dark)', fontWeight: 700 }}>
                Create a Participant Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
