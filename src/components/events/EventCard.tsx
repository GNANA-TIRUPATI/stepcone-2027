import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Users } from 'lucide-react';
import { StepconeEvent } from '../../services/api';

export function EventCard({ event }: { event: StepconeEvent }) {
  return (
    <article className="event-card">
      <div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          <span className="ed-tag ed-tag--cat">{event.category}</span>
          <span className="ed-tag">{event.stage}</span>
          {!event.registration_open && <span className="ed-tag">Closed</span>}
        </div>

        <h3 style={{ fontSize: '1.22rem', fontWeight: 800, margin: '0 0 8px' }}>{event.title}</h3>
        <p style={{ margin: '0 0 12px', fontSize: '0.84rem', fontWeight: 700, color: 'var(--t-blue)' }}>
          {event.department}
        </p>
        <p style={{ margin: '0 0 16px', fontSize: '0.93rem', color: 'var(--t-text-2)', lineHeight: 1.58 }}>
          {event.tagline}
        </p>
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '14px',
            paddingTop: '12px',
            marginBottom: '14px',
            borderTop: '1px solid var(--t-line)',
            fontSize: '0.83rem',
            color: 'var(--t-text-2)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={14} color="var(--t-blue)" /> {event.event_date}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Users size={14} color="var(--t-green)" />{' '}
            {event.team_min === event.team_max
              ? `${event.team_min} member`
              : `${event.team_min}–${event.team_max} members`}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link
            to={`/events/${event.slug}`}
            className="btn-pill btn-pill--line"
            style={{ flex: 1, height: '40px', padding: '0 14px', fontSize: '0.88rem' }}
          >
            Details
          </Link>
          {event.registration_open ? (
            <Link
              to={`/register?event=${event.id}`}
              className="btn-pill btn-pill--solid"
              style={{ flex: 1, height: '40px', padding: '0 14px', fontSize: '0.88rem' }}
            >
              Register <ArrowRight size={14} />
            </Link>
          ) : (
            <span
              className="btn-pill btn-pill--line"
              style={{ flex: 1, height: '40px', padding: '0 14px', fontSize: '0.88rem', opacity: 0.6, cursor: 'not-allowed' }}
            >
              Closed
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
