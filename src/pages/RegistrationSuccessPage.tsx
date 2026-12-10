import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Download, Printer } from 'lucide-react';
import { api, Registration } from '../services/api';

export function RegistrationSuccessPage() {
  const { code } = useParams<{ code: string }>();
  const [reg, setReg] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!code) return;
    api
      .getRegistrationByCode(code)
      .then((d) => setReg(d.registration))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [code]);

  const downloadReceipt = () => {
    if (!reg) return;
    const text = [
      'STEPCONE 2027 — REGISTRATION CONFIRMATION (LOCAL PORTAL)',
      '========================================================',
      `Registration ID : ${reg.registration_code}`,
      `Status          : ${reg.status.toUpperCase()}`,
      `Event           : ${reg.event_title} (${reg.event_category})`,
      `Event Dates     : ${reg.event_date}`,
      `Venue           : ${reg.venue}`,
      `Participant     : ${reg.participant_name}`,
      `Email           : ${reg.email}`,
      `Phone           : ${reg.phone}`,
      `College         : ${reg.college}`,
      `Department/Year : ${reg.department} · ${reg.year_of_study}`,
      `Type            : ${reg.participation_type}${reg.team_name ? ` (Team: ${reg.team_name})` : ''}`,
      reg.members.length
        ? `Team Members    :\n${reg.members.map((m, i) => `  ${i + 2}. ${m.member_name} (${m.member_email || 'N/A'})`).join('\n')}`
        : '',
      `Submitted At    : ${reg.created_at}`,
      '',
      'Note: Local application confirmation. Final check-in and event slots are subject to official GMRIT circular.',
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reg.registration_code}-confirmation.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="page-shell sx-in text-center" style={{ paddingTop: '140px' }}>
        <p>Loading registration confirmation...</p>
      </div>
    );
  }

  if (error || !reg) {
    return (
      <div className="page-shell sx-in text-center" style={{ paddingTop: '140px' }}>
        <h1>Confirmation Not Found</h1>
        <p style={{ color: 'var(--t-text-2)' }}>{error}</p>
        <Link to="/register" className="btn-pill btn-pill--solid">
          Register for an Event
        </Link>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="sx-in" style={{ maxWidth: '720px' }}>
        <div className="card-w" style={{ padding: 'clamp(24px, 4vw, 38px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', color: 'var(--t-green)' }}>
            <CheckCircle2 size={30} />
            <span style={{ fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: '0.85rem' }}>
              Registration Persisted
            </span>
          </div>

          <h1 style={{ fontSize: 'clamp(1.7rem, 3.6vw, 2.3rem)', fontWeight: 800, marginBottom: '6px' }}>
            {reg.event_title}
          </h1>
          <p style={{ color: 'var(--t-text-2)', marginBottom: '20px' }}>
            Registration ID:{' '}
            <strong className="display-font" style={{ color: 'var(--t-blue)', fontSize: '1.15rem' }}>
              {reg.registration_code}
            </strong>
          </p>

          <dl className="ed-facts-grid">
            <div className="ed-fact">
              <dt>Lead Participant</dt>
              <dd>{reg.participant_name}</dd>
            </div>
            <div className="ed-fact">
              <dt>Status</dt>
              <dd style={{ textTransform: 'uppercase', color: 'var(--t-green)' }}>{reg.status}</dd>
            </div>
            <div className="ed-fact">
              <dt>College</dt>
              <dd>{reg.college}</dd>
            </div>
            <div className="ed-fact">
              <dt>Department &amp; Year</dt>
              <dd>{reg.department} · {reg.year_of_study}</dd>
            </div>
            <div className="ed-fact">
              <dt>Participation</dt>
              <dd>{reg.participation_type === 'team' ? `Team: ${reg.team_name}` : 'Individual'}</dd>
            </div>
            <div className="ed-fact">
              <dt>Event Dates &amp; Venue</dt>
              <dd>{reg.event_date} · {reg.venue}</dd>
            </div>
          </dl>

          {reg.members.length > 0 && (
            <div style={{ marginTop: '14px', marginBottom: '18px' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '8px' }}>Team Members</h2>
              <ul style={{ margin: 0, paddingLeft: '18px', color: 'var(--t-text-2)' }}>
                {reg.members.map((m, idx) => (
                  <li key={idx}>
                    {m.member_name} {m.member_email ? `(${m.member_email})` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '22px' }}>
            <button type="button" className="btn-pill btn-pill--solid" onClick={downloadReceipt}>
              <Download size={16} /> Download Confirmation
            </button>
            <button type="button" className="btn-pill btn-pill--line" onClick={() => window.print()}>
              <Printer size={16} /> Print Pass
            </button>
            <Link to="/profile" className="btn-pill btn-pill--line">
              View My Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
