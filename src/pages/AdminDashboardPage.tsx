import React, { useEffect, useState } from 'react';
import { Download, LogOut, Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api, Announcement, ContactMessage, Registration, StepconeEvent, User } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { NoticeBanner } from '../components/common/NoticeBanner';

type TabKey = 'overview' | 'registrations' | 'events' | 'participants' | 'messages' | 'announcements';

export function AdminDashboardPage() {
  const { user, logout, setUser } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<TabKey>('overview');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [metrics, setMetrics] = useState({
    totalParticipants: 0,
    totalRegistrations: 0,
    confirmedRegistrations: 0,
    pendingRegistrations: 0,
    totalEvents: 0,
    openMessages: 0,
  });
  const [byEvent, setByEvent] = useState<Array<{ id: number; title: string; category: string; count: number }>>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [regSearch, setRegSearch] = useState('');
  const [regStatusFilter, setRegStatusFilter] = useState('all');

  const [events, setEvents] = useState<StepconeEvent[]>([]);
  const [participants, setParticipants] = useState<User[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});

  // Create event form
  const [evTitle, setEvTitle] = useState('');
  const [evSlug, setEvSlug] = useState('');
  const [evCategory, setEvCategory] = useState<'Technical' | 'Non-Technical' | 'Workshop' | 'Paper Presentation' | 'Project Expo'>('Technical');
  const [evDept, setEvDept] = useState('');
  const [evStage, setEvStage] = useState<'DISCOVER' | 'DESIGN' | 'DEVELOP' | 'DECARBONIZE' | 'DELIVER'>('DEVELOP');
  const [evDesc, setEvDesc] = useState('');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annCat, setAnnCat] = useState('Official');

  const refreshAll = async () => {
    try {
      const [ov, regs, evs, parts, msgs, anns] = await Promise.all([
        api.adminOverview(),
        api.adminRegistrations({ q: regSearch, status: regStatusFilter }),
        api.getEvents(),
        api.adminParticipants(),
        api.adminMessages(),
        api.adminAnnouncements(),
      ]);
      setMetrics(ov.metrics);
      setByEvent(ov.byEvent);
      setRegistrations(regs.registrations);
      setEvents(evs.events);
      setParticipants(parts.participants);
      setMessages(msgs.messages);
      setAnnouncements(anns.announcements);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data.');
    }
  };

  useEffect(() => {
    refreshAll();
  }, [regSearch, regStatusFilter]);

  const handleRegStatus = async (id: number, status: 'confirmed' | 'pending' | 'cancelled') => {
    await api.adminUpdateRegStatus(id, status);
    setNotice(`Registration #${id} updated to ${status}.`);
    refreshAll();
  };

  const handleToggleEventOpen = async (ev: StepconeEvent) => {
    await api.adminUpdateEvent(ev.id, { registration_open: !ev.registration_open });
    setNotice(`Updated registration state for ${ev.title}.`);
    refreshAll();
  };

  const handleDeleteEvent = async (id: number) => {
    await api.adminDeleteEvent(id);
    setNotice('Event removed.');
    refreshAll();
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.adminCreateEvent({
        title: evTitle,
        slug: evSlug || evTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        category: evCategory,
        department: evDept || 'Central',
        stage: evStage,
        tagline: evDesc.slice(0, 120),
        description: evDesc,
      });
      setEvTitle('');
      setEvSlug('');
      setEvDept('');
      setEvDesc('');
      setNotice('New event created.');
      refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create event.');
    }
  };

  const handleReplyMessage = async (id: number) => {
    const reply = (replyDrafts[id] || '').trim();
    if (!reply) return;
    await api.adminReplyMessage(id, reply);
    setNotice(`Reply saved for query #${id}.`);
    refreshAll();
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    await api.adminCreateAnnouncement({
      title: annTitle.trim(),
      body: annBody.trim(),
      category: annCat,
      pinned: true,
    });
    setAnnTitle('');
    setAnnBody('');
    setNotice('Announcement published.');
    refreshAll();
  };

  const handleDeleteAnnouncement = async (id: number) => {
    await api.adminDeleteAnnouncement(id);
    refreshAll();
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    navigate('/');
  };

  return (
    <div className="page-shell adm-shell">
      <div className="sx-in">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <span className="sx-chip mb-1">Admin Operations</span>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.2rem)', fontWeight: 800, margin: 0 }}>
              STEPCONE 2027 Admin Console
            </h1>
            <p style={{ margin: 0, color: 'var(--t-text-2)', fontSize: '0.9rem' }}>
              Signed in as {user?.name} ({user?.email})
            </p>
          </div>
          <div className="d-flex gap-2">
            <a href="/api/admin/registrations/export.csv" className="btn-pill btn-pill--line">
              <Download size={16} /> Export CSV
            </a>
            <button type="button" onClick={handleLogout} className="btn-pill btn-pill--line">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>

        {notice && (
          <div className="mb-3">
            <NoticeBanner variant="success">{notice}</NoticeBanner>
          </div>
        )}
        {error && (
          <div className="mb-3">
            <NoticeBanner variant="error">{error}</NoticeBanner>
          </div>
        )}

        <div className="adm-grid">
          <aside className="adm-side" aria-label="Admin sections">
            {(
              [
                ['overview', 'Overview', metrics.totalRegistrations],
                ['registrations', 'Registrations', registrations.length],
                ['events', 'Events', events.length],
                ['participants', 'Participants', participants.length],
                ['messages', 'Queries', messages.length],
                ['announcements', 'Announcements', announcements.length],
              ] as Array<[TabKey, string, number]>
            ).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                className={`adm-nav-btn ${tab === key ? 'is-active' : ''}`}
                onClick={() => setTab(key)}
              >
                <span>{label}</span>
                <span className="ed-tag">{count}</span>
              </button>
            ))}
          </aside>

          <div>
            {tab === 'overview' && (
              <div className="d-grid gap-4">
                <div className="row g-3">
                  {[
                    ['Registered Users', metrics.totalParticipants],
                    ['Total Registrations', metrics.totalRegistrations],
                    ['Confirmed Entries', metrics.confirmedRegistrations],
                    ['Open Helpdesk Queries', metrics.openMessages],
                  ].map(([lbl, val]) => (
                    <div key={String(lbl)} className="col-sm-6 col-xl-3">
                      <div className="card-w p-3">
                        <div style={{ fontSize: '0.8rem', color: 'var(--t-text-3)', fontWeight: 700 }}>{lbl}</div>
                        <div className="display-font" style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--t-green)' }}>
                          {val}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="card-w p-4">
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px' }}>Registrations by Event</h2>
                  <div className="table-responsive">
                    <table className="table table-sm align-middle mb-0" style={{ color: 'var(--t-ink)' }}>
                      <thead>
                        <tr>
                          <th>Event</th>
                          <th>Category</th>
                          <th className="text-end">Active Entries</th>
                        </tr>
                      </thead>
                      <tbody>
                        {byEvent.map((row) => (
                          <tr key={row.id}>
                            <td className="fw-bold">{row.title}</td>
                            <td>{row.category}</td>
                            <td className="text-end fw-bold">{row.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {tab === 'registrations' && (
              <div className="card-w p-4">
                <div className="d-flex flex-wrap gap-2 justify-content-between mb-3">
                  <input
                    type="search"
                    className="sc-input"
                    style={{ maxWidth: '320px' }}
                    placeholder="Search code, name, email, college..."
                    value={regSearch}
                    onChange={(e) => setRegSearch(e.target.value)}
                  />
                  <select
                    className="sc-select"
                    style={{ maxWidth: '180px' }}
                    value={regStatusFilter}
                    onChange={(e) => setRegStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0" style={{ color: 'var(--t-ink)' }}>
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Participant</th>
                        <th>Event</th>
                        <th>College</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations.map((r) => (
                        <tr key={r.id}>
                          <td className="fw-bold">{r.registration_code}</td>
                          <td>
                            {r.participant_name}
                            <div style={{ fontSize: '0.78rem', color: 'var(--t-text-3)' }}>{r.email}</div>
                          </td>
                          <td>{r.event_title}</td>
                          <td>{r.college}</td>
                          <td style={{ textTransform: 'uppercase', fontWeight: 700 }}>{r.status}</td>
                          <td>
                            <div className="d-flex gap-1">
                              <button
                                type="button"
                                className="ae-chip"
                                onClick={() => handleRegStatus(r.id, 'confirmed')}
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                className="ae-chip"
                                onClick={() => handleRegStatus(r.id, 'cancelled')}
                              >
                                Cancel
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'events' && (
              <div className="d-grid gap-4">
                <form onSubmit={handleCreateEvent} className="card-w p-4">
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px' }}>
                    <Plus size={18} style={{ marginRight: 6 }} /> Add Event Track
                  </h2>
                  <div className="row g-2">
                    <div className="col-md-6">
                      <input
                        className="sc-input"
                        placeholder="Event title *"
                        value={evTitle}
                        onChange={(e) => setEvTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <input
                        className="sc-input"
                        placeholder="URL slug (optional)"
                        value={evSlug}
                        onChange={(e) => setEvSlug(e.target.value)}
                      />
                    </div>
                    <div className="col-md-4">
                      <select
                        className="sc-select"
                        value={evCategory}
                        onChange={(e) => setEvCategory(e.target.value as typeof evCategory)}
                      >
                        <option value="Technical">Technical</option>
                        <option value="Project Expo">Project Expo</option>
                        <option value="Paper Presentation">Paper Presentation</option>
                        <option value="Workshop">Workshop</option>
                        <option value="Non-Technical">Non-Technical</option>
                      </select>
                    </div>
                    <div className="col-md-4">
                      <select
                        className="sc-select"
                        value={evStage}
                        onChange={(e) => setEvStage(e.target.value as typeof evStage)}
                      >
                        <option value="DISCOVER">DISCOVER</option>
                        <option value="DESIGN">DESIGN</option>
                        <option value="DEVELOP">DEVELOP</option>
                        <option value="DECARBONIZE">DECARBONIZE</option>
                        <option value="DELIVER">DELIVER</option>
                      </select>
                    </div>
                    <div className="col-md-4">
                      <input
                        className="sc-input"
                        placeholder="Department (e.g. CSE)"
                        value={evDept}
                        onChange={(e) => setEvDept(e.target.value)}
                      />
                    </div>
                    <div className="col-12">
                      <textarea
                        rows={2}
                        className="sc-textarea"
                        placeholder="Description *"
                        value={evDesc}
                        onChange={(e) => setEvDesc(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <button type="submit" className="btn-pill btn-pill--solid">Create Event</button>
                    </div>
                  </div>
                </form>

                <div className="card-w p-4">
                  <div className="table-responsive">
                    <table className="table table-sm align-middle mb-0" style={{ color: 'var(--t-ink)' }}>
                      <thead>
                        <tr>
                          <th>Title</th>
                          <th>Category</th>
                          <th>Stage</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {events.map((ev) => (
                          <tr key={ev.id}>
                            <td className="fw-bold">{ev.title}</td>
                            <td>{ev.category}</td>
                            <td>{ev.stage}</td>
                            <td>{ev.registration_open ? 'Open' : 'Closed'}</td>
                            <td className="d-flex gap-2">
                              <button type="button" className="ae-chip" onClick={() => handleToggleEventOpen(ev)}>
                                {ev.registration_open ? 'Close' : 'Reopen'}
                              </button>
                              <button
                                type="button"
                                className="ae-chip"
                                aria-label={`Delete ${ev.title}`}
                                onClick={() => handleDeleteEvent(ev.id)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {tab === 'participants' && (
              <div className="card-w p-4">
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px' }}>User Accounts</h2>
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0" style={{ color: 'var(--t-ink)' }}>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>College</th>
                        <th>Dept / Year</th>
                        <th>Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {participants.map((p) => (
                        <tr key={p.id}>
                          <td className="fw-bold">{p.name}</td>
                          <td>{p.email}</td>
                          <td>{p.college}</td>
                          <td>{p.department} · {p.year_of_study}</td>
                          <td style={{ textTransform: 'uppercase' }}>{p.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'messages' && (
              <div className="card-w p-4">
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px' }}>Contact Queries</h2>
                {messages.length === 0 ? (
                  <p style={{ color: 'var(--t-text-2)' }}>No messages received yet.</p>
                ) : (
                  <div className="d-grid gap-3">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        style={{
                          padding: '16px',
                          borderRadius: '14px',
                          border: '1px solid var(--t-line)',
                          background: 'var(--t-raised)',
                        }}
                      >
                        <div className="d-flex justify-content-between">
                          <strong>{m.subject}</strong>
                          <span className="ed-tag">{m.status}</span>
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--t-text-3)', marginBottom: '6px' }}>
                          From {m.name} ({m.email})
                        </div>
                        <p style={{ marginBottom: '10px' }}>{m.message}</p>
                        {m.admin_reply ? (
                          <div style={{ fontSize: '0.88rem', color: 'var(--t-green)' }}>
                            <strong>Reply:</strong> {m.admin_reply}
                          </div>
                        ) : (
                          <div className="d-flex gap-2">
                            <input
                              className="sc-input"
                              placeholder="Write official reply..."
                              value={replyDrafts[m.id] || ''}
                              onChange={(e) => setReplyDrafts((d) => ({ ...d, [m.id]: e.target.value }))}
                            />
                            <button
                              type="button"
                              className="btn-pill btn-pill--solid"
                              style={{ height: '42px' }}
                              onClick={() => handleReplyMessage(m.id)}
                            >
                              Save Reply
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'announcements' && (
              <div className="d-grid gap-4">
                <form onSubmit={handleCreateAnnouncement} className="card-w p-4">
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px' }}>Publish Announcement</h2>
                  <div className="row g-2">
                    <div className="col-md-8">
                      <input
                        className="sc-input"
                        placeholder="Announcement title *"
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <select
                        className="sc-select"
                        value={annCat}
                        onChange={(e) => setAnnCat(e.target.value)}
                      >
                        <option value="Official">Official</option>
                        <option value="Schedule">Schedule</option>
                        <option value="Notice">Notice</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <textarea
                        rows={2}
                        className="sc-textarea"
                        placeholder="Message body *"
                        value={annBody}
                        onChange={(e) => setAnnBody(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <button type="submit" className="btn-pill btn-pill--solid">Publish</button>
                    </div>
                  </div>
                </form>

                <div className="card-w p-4 d-grid gap-2">
                  {announcements.map((a) => (
                    <div
                      key={a.id}
                      className="d-flex justify-content-between align-items-start p-3"
                      style={{ borderRadius: '12px', border: '1px solid var(--t-line)', background: 'var(--t-raised)' }}
                    >
                      <div>
                        <span className="ed-tag me-2">{a.category}</span>
                        <strong>{a.title}</strong>
                        <p className="mb-0 mt-1" style={{ fontSize: '0.9rem', color: 'var(--t-text-2)' }}>{a.body}</p>
                      </div>
                      <button type="button" className="ae-chip" onClick={() => handleDeleteAnnouncement(a.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
