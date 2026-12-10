import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Plus, ShieldCheck } from 'lucide-react';
import { api, Announcement, Registration } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { NoticeBanner } from '../components/common/NoticeBanner';

export function ProfilePage() {
  const { user, logout, setUser } = useAuth();
  const navigate = useNavigate();

  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loadingRegs, setLoadingRegs] = useState(true);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwNotice, setPwNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadData = () => {
    setLoadingRegs(true);
    api
      .getMyRegistrations()
      .then((d) => setRegistrations(d.registrations))
      .catch(() => {})
      .finally(() => setLoadingRegs(false));

    api
      .getAnnouncements()
      .then((d) => setAnnouncements(d.announcements))
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCancel = async (id: number) => {
    await api.cancelRegistration(id);
    loadData();
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwNotice(null);
    try {
      const res = await api.changePassword({ currentPassword, newPassword });
      setPwNotice({ type: 'success', text: res.message });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPwNotice({ type: 'error', text: err instanceof Error ? err.message : 'Unable to update password.' });
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    navigate('/');
  };

  if (!user) return null;

  return (
    <div className="page-shell pf-page">
      <div className="sx-in">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div className="d-flex align-items-center gap-3">
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '16px',
                display: 'grid',
                placeItems: 'center',
                background: 'var(--t-green)',
                color: 'var(--t-on-green)',
                fontWeight: 800,
                fontSize: '1.35rem',
              }}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 style={{ fontSize: '1.7rem', fontWeight: 800, margin: 0 }}>{user.name}</h1>
              <div style={{ color: 'var(--t-text-2)', fontSize: '0.92rem' }}>
                {user.email} · {user.college}
              </div>
            </div>
          </div>

          <div className="d-flex gap-2 flex-wrap">
            {user.role === 'admin' && (
              <Link to="/admin" className="btn-pill btn-pill--line">
                <ShieldCheck size={16} /> Admin Console
              </Link>
            )}
            <Link to="/register" className="btn-pill btn-pill--solid">
              <Plus size={16} /> Register for Event
            </Link>
            <button type="button" onClick={handleLogout} className="btn-pill btn-pill--line">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-8">
            <div className="card-w p-4 mb-4">
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '16px' }}>
                My Event Registrations ({registrations.length})
              </h2>

              {loadingRegs ? (
                <p style={{ color: 'var(--t-text-2)' }}>Loading registrations...</p>
              ) : registrations.length === 0 ? (
                <div>
                  <p style={{ color: 'var(--t-text-2)' }}>You have not registered for any events yet.</p>
                  <Link to="/events" className="btn-pill btn-pill--solid">
                    Explore Events
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {registrations.map((reg) => (
                    <div
                      key={reg.id}
                      style={{
                        padding: '16px',
                        borderRadius: '14px',
                        border: '1px solid var(--t-line)',
                        background: 'var(--t-raised)',
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                        <div>
                          <span className="ed-tag ed-tag--cat me-2">{reg.registration_code}</span>
                          <span className="ed-tag" style={{ textTransform: 'uppercase' }}>{reg.status}</span>
                          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '8px 0 4px' }}>
                            {reg.event_title}
                          </h3>
                          <div style={{ fontSize: '0.88rem', color: 'var(--t-text-2)' }}>
                            {reg.event_date} · {reg.venue}
                          </div>
                          {reg.team_name && (
                            <div style={{ fontSize: '0.86rem', color: 'var(--t-blue)', fontWeight: 700, marginTop: '4px' }}>
                              Team: {reg.team_name} ({1 + reg.members.length} member{reg.members.length ? 's' : ''})
                            </div>
                          )}
                        </div>

                        <div className="d-flex gap-2">
                          <Link
                            to={`/registration/${reg.registration_code}`}
                            className="btn-pill btn-pill--line"
                            style={{ height: '36px', padding: '0 14px', fontSize: '0.82rem' }}
                          >
                            Pass
                          </Link>
                          {reg.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() => handleCancel(reg.id)}
                              className="btn-pill btn-pill--line"
                              style={{ height: '36px', padding: '0 14px', fontSize: '0.82rem', color: '#f87171' }}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card-w p-4 mb-4">
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '12px' }}>Participant Profile</h2>
              <dl style={{ margin: 0, display: 'grid', gap: '8px', fontSize: '0.92rem' }}>
                <div>
                  <dt style={{ color: 'var(--t-text-3)', fontSize: '0.78rem' }}>DEPARTMENT</dt>
                  <dd style={{ margin: 0, fontWeight: 700 }}>{user.department || 'Not specified'}</dd>
                </div>
                <div>
                  <dt style={{ color: 'var(--t-text-3)', fontSize: '0.78rem' }}>YEAR OF STUDY</dt>
                  <dd style={{ margin: 0, fontWeight: 700 }}>{user.year_of_study || 'Not specified'}</dd>
                </div>
                <div>
                  <dt style={{ color: 'var(--t-text-3)', fontSize: '0.78rem' }}>MOBILE</dt>
                  <dd style={{ margin: 0, fontWeight: 700 }}>{user.phone || 'Not specified'}</dd>
                </div>
              </dl>
            </div>

            <div className="card-w p-4 mb-4">
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '12px' }}>Security</h2>
              <details>
                <summary style={{ cursor: 'pointer', fontWeight: 700, color: 'var(--t-olive-dark)' }}>
                  Change Password
                </summary>
                <form onSubmit={handlePasswordChange} className="mt-3">
                  {pwNotice && (
                    <div className="mb-2">
                      <NoticeBanner variant={pwNotice.type}>{pwNotice.text}</NoticeBanner>
                    </div>
                  )}
                  <input
                    type="password"
                    className="sc-input mb-2"
                    placeholder="Current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                  <input
                    type="password"
                    className="sc-input mb-2"
                    placeholder="New password (min 8 chars)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn-pill btn-pill--solid w-100" style={{ height: '38px' }}>
                    Update Password
                  </button>
                </form>
              </details>
            </div>

            <div className="card-w p-4">
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '12px' }}>Announcements</h2>
              <div style={{ display: 'grid', gap: '10px' }}>
                {announcements.map((a) => (
                  <div key={a.id} style={{ fontSize: '0.88rem', borderBottom: '1px solid var(--t-line)', paddingBottom: '8px' }}>
                    <strong>{a.title}</strong>
                    <div style={{ color: 'var(--t-text-2)' }}>{a.body}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
