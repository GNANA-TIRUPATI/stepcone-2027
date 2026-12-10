import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { NoticeBanner } from '../components/common/NoticeBanner';

export function AdminLoginPage() {
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login({ email: email.trim(), password });
      if (res.user.role !== 'admin') {
        await api.logout();
        setUser(null);
        setError('This account does not have administrator privileges.');
        return;
      }
      setUser(res.user);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell al-page">
      <div className="sx-in" style={{ maxWidth: '460px' }}>
        <div className="card-w p-4">
          <div className="d-flex align-items-center gap-2 mb-2" style={{ color: 'var(--t-green)' }}>
            <ShieldCheck size={22} />
            <span style={{ fontWeight: 800, fontSize: '0.85rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Protected Area
            </span>
          </div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '6px' }}>Admin Console Login</h1>
          <p className="al-sub" style={{ fontSize: '0.92rem', color: 'var(--t-text-2)', marginBottom: '18px' }}>
            Sign in with your local STEPCONE 2027 administrator credentials configured in <code>.env</code>.
          </p>

          {error && (
            <div className="mb-3">
              <NoticeBanner variant="error">{error}</NoticeBanner>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="adm-email" className="form-label fw-bold">Admin Email</label>
              <input
                id="adm-email"
                type="email"
                className="sc-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="adm-pass" className="form-label fw-bold">Password</label>
              <input
                id="adm-pass"
                type="password"
                className="sc-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={loading} className="btn-pill btn-pill--solid w-100">
              {loading ? 'Verifying...' : 'Sign In to Admin Console'}
            </button>
          </form>

          <div className="mt-3 text-center">
            <Link to="/login" style={{ fontSize: '0.88rem', color: 'var(--t-text-2)' }}>
              ← Back to Participant Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
