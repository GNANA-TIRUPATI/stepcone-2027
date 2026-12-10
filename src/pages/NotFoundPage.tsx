import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="page-shell page-not-found">
      <div className="sx-in text-center" style={{ paddingTop: '60px', paddingBottom: '60px' }}>
        <span className="sx-chip">404</span>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 800 }}>Page Not Found</h1>
        <p style={{ color: 'var(--t-text-2)', maxWidth: '48ch', margin: '0 auto 24px' }}>
          The requested STEPCONE 2027 route could not be found. Return home or browse active events.
        </p>
        <div className="d-flex justify-content-center gap-2 flex-wrap">
          <Link to="/" className="btn-pill btn-pill--solid">Return Home</Link>
          <Link to="/events" className="btn-pill btn-pill--line">Browse Events</Link>
        </div>
      </div>
    </div>
  );
}
