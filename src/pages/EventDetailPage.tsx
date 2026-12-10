import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock, MapPin, Phone, Users } from 'lucide-react';
import { api, StepconeEvent } from '../services/api';
import { NoticeBanner } from '../components/common/NoticeBanner';

export function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [event, setEvent] = useState<StepconeEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getEvent(slug)
      .then((d) => {
        setEvent(d.event);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="page-shell sx-in text-center" style={{ paddingTop: '140px' }}>
        <p style={{ color: 'var(--t-text-2)' }}>Loading event details...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="page-shell sx-in text-center" style={{ paddingTop: '140px' }}>
        <h1>Event not found</h1>
        <p style={{ color: 'var(--t-text-2)' }}>{error || 'This event does not exist.'}</p>
        <Link to="/events" className="btn-pill btn-pill--solid">
          Back to All Events
        </Link>
      </div>
    );
  }

  return (
    <div className="page-shell ed-page" style={{ paddingBottom: '100px' }}>
      <div className="sx-in">
        <Link
          to="/events"
          className="btn-pill btn-pill--line"
          style={{ height: '38px', padding: '0 16px', fontSize: '0.86rem', marginBottom: '22px' }}
        >
          <ArrowLeft size={15} /> Back to Events
        </Link>

        <div className="card-w" style={{ padding: 'clamp(22px, 4vw, 38px)', marginBottom: '28px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
            <span className="ed-tag ed-tag--cat">{event.category}</span>
            <span className="ed-tag">Stage: {event.stage}</span>
            <span className="ed-tag">{event.department}</span>
            <span className="ed-tag">
              {event.registration_open ? 'Registration Open' : 'Registration Closed'}
            </span>
          </div>

          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.7rem)', fontWeight: 800, margin: '0 0 10px' }}>
            {event.title}
          </h1>
          <p style={{ fontSize: '1.08rem', color: 'var(--t-text-2)', lineHeight: 1.65, maxWidth: '72ch' }}>
            {event.description}
          </p>

          <dl className="ed-facts-grid">
            <div className="ed-fact">
              <dt><Calendar size={14} style={{ marginRight: 6 }} /> Date</dt>
              <dd>{event.event_date}</dd>
            </div>
            <div className="ed-fact">
              <dt><Clock size={14} style={{ marginRight: 6 }} /> Timing</dt>
              <dd>{event.event_time}</dd>
            </div>
            <div className="ed-fact">
              <dt><MapPin size={14} style={{ marginRight: 6 }} /> Venue</dt>
              <dd>{event.venue}</dd>
            </div>
            <div className="ed-fact">
              <dt><Users size={14} style={{ marginRight: 6 }} /> Team Size</dt>
              <dd>
                {event.team_min === event.team_max
                  ? `${event.team_min} participant`
                  : `${event.team_min}–${event.team_max} participants`}
              </dd>
            </div>
          </dl>

          <NoticeBanner variant="info">
            <strong>Official Confirmation Note:</strong> Core event dates (29–30 January 2027) and GMRIT Rajam venue
            are confirmed. Final registration fee, room number, and exact slot timings are subject to the official
            GMRIT STEPCONE 2027 circular.
          </NoticeBanner>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '22px' }}>
            {event.registration_open ? (
              <Link to={`/register?event=${event.id}`} className="btn-pill btn-pill--solid">
                Register for {event.title} <ArrowRight size={16} />
              </Link>
            ) : (
              <button type="button" disabled className="btn-pill btn-pill--line" style={{ opacity: 0.6 }}>
                Registrations Closed
              </button>
            )}
            <Link to="/about#contact" className="btn-pill btn-pill--line">
              Ask Event Query
            </Link>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          <div className="card-w" style={{ padding: '26px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '14px' }}>Rules &amp; Eligibility</h2>
            <p style={{ fontSize: '0.94rem', color: 'var(--t-blue)', fontWeight: 700, marginBottom: '12px' }}>
              Eligibility: {event.eligibility}
            </p>
            <ul style={{ paddingLeft: '18px', margin: 0, display: 'grid', gap: '10px', color: 'var(--t-text-2)' }}>
              {event.rules.map((rule, idx) => (
                <li key={idx} style={{ lineHeight: 1.55 }}>
                  {rule}
                </li>
              ))}
            </ul>
          </div>

          <div className="card-w" style={{ padding: '26px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '14px' }}>Competition Rounds</h2>
            {event.rounds.length === 0 ? (
              <p style={{ color: 'var(--t-text-2)' }}>Round details will be updated via official GMRIT circular.</p>
            ) : (
              <ul className="ed-rounds">
                {event.rounds.map((r) => (
                  <li key={r.no}>
                    <div className="ed-round-no">ROUND {r.no}</div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '4px 0' }}>{r.title}</h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--t-text-2)' }}>{r.desc}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {event.coordinators.length > 0 && (
          <div className="card-w" style={{ padding: '26px', marginTop: '24px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '14px' }}>Coordinators &amp; Contacts</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
              {event.coordinators.map((c, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '16px',
                    borderRadius: '14px',
                    border: '1px solid var(--t-line)',
                    background: 'var(--t-raised)',
                  }}
                >
                  <span className="ed-tag ed-tag--cat" style={{ marginBottom: '8px' }}>
                    {c.role}
                  </span>
                  <div style={{ fontWeight: 800, fontSize: '1rem' }}>{c.name}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--t-text-2)', marginBottom: '6px' }}>{c.dept}</div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--t-olive-dark)', fontWeight: 700 }}>
                    <Phone size={13} style={{ marginRight: 5 }} /> {c.phone}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {event.registration_open && (
        <div className="ed-mobilebar">
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--t-text-3)', fontWeight: 700 }}>TEAM SIZE</div>
            <div style={{ fontWeight: 800 }}>
              {event.team_min}–{event.team_max} members
            </div>
          </div>
          <Link to={`/register?event=${event.id}`} className="btn-pill btn-pill--solid" style={{ height: '42px' }}>
            Register Now <ArrowRight size={15} />
          </Link>
        </div>
      )}
    </div>
  );
}
