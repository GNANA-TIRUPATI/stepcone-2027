import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { NoticeBanner } from '../components/common/NoticeBanner';

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'PG / M.Tech'];

export function SignupPage() {
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [department, setDepartment] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('3rd Year');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleNext = () => {
    setError('');
    if (name.trim().length < 2) {
      setError('Full name is required (min 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^\d{10,15}$/.test(phone.replace(/[\s\-()+]/g, ''))) {
      setError('Please enter a valid 10–15 digit mobile number.');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (college.trim().length < 2 || department.trim().length < 2) {
      setError('College and department are required.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.signup({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        college: college.trim(),
        department: department.trim(),
        year_of_study: yearOfStudy,
        password,
      });
      setUser(res.user);
      navigate('/profile', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell auth-page">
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
                19th Edition · GMRIT, Rajam
              </p>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--t-text-3)', margin: 0 }}>
              Create one participant account to pre-fill event registrations and download confirmation passes.
            </p>
          </div>

          <div className="auth-form-pane">
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '12px' }}>Create Account</h1>

            <ol className="su-steps">
              <li className={step === 1 ? 'is-current' : 'is-done'}>
                <div className="su-bar" />
                <span className="su-name">1. Personal Details</span>
              </li>
              <li className={step === 2 ? 'is-current' : ''}>
                <div className="su-bar" />
                <span className="su-name">2. Academic &amp; Security</span>
              </li>
            </ol>

            {error && (
              <div className="mb-3">
                <NoticeBanner variant="error">{error}</NoticeBanner>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              {step === 1 ? (
                <>
                  <div className="mb-3">
                    <label htmlFor="su-name" className="form-label fw-bold">Full Name *</label>
                    <input
                      id="su-name"
                      type="text"
                      className="sc-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="su-email" className="form-label fw-bold">Email Address *</label>
                    <input
                      id="su-email"
                      type="email"
                      className="sc-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label htmlFor="su-phone" className="form-label fw-bold">Mobile Number *</label>
                    <input
                      id="su-phone"
                      type="tel"
                      className="sc-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                  <button type="button" onClick={handleNext} className="btn-pill btn-pill--solid w-100">
                    Continue to Step 2
                  </button>
                </>
              ) : (
                <>
                  <div className="mb-3">
                    <label htmlFor="su-college" className="form-label fw-bold">College / Institution *</label>
                    <input
                      id="su-college"
                      type="text"
                      className="sc-input"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      required
                    />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label htmlFor="su-dept" className="form-label fw-bold">Department *</label>
                      <input
                        id="su-dept"
                        type="text"
                        className="sc-input"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder="CSE / ECE / ..."
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label htmlFor="su-year" className="form-label fw-bold">Year *</label>
                      <select
                        id="su-year"
                        className="sc-select"
                        value={yearOfStudy}
                        onChange={(e) => setYearOfStudy(e.target.value)}
                      >
                        {YEARS.map((y) => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label htmlFor="su-pass" className="form-label fw-bold">Password (min 8 chars) *</label>
                    <input
                      id="su-pass"
                      type="password"
                      className="sc-input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label htmlFor="su-pass2" className="form-label fw-bold">Confirm Password *</label>
                    <input
                      id="su-pass2"
                      type="password"
                      className="sc-input"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>

                  <div className="d-flex gap-2">
                    <button type="button" onClick={() => setStep(1)} className="btn-pill btn-pill--line">
                      Back
                    </button>
                    <button type="submit" disabled={loading} className="btn-pill btn-pill--solid flex-fill">
                      {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                  </div>
                </>
              )}
            </form>

            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--t-line)', fontSize: '0.92rem' }}>
              Already registered?{' '}
              <Link to="/login" style={{ color: 'var(--t-olive-dark)', fontWeight: 700 }}>
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
