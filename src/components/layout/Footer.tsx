import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { api } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

export function Footer() {
  const [visits, setVisits] = useState<number>(1900);
  const { lite, toggleLite } = useTheme();

  useEffect(() => {
    const key = 'sc27-visit-counted';
    const already = sessionStorage.getItem(key) === '1';
    if (!already) {
      sessionStorage.setItem(key, '1');
      api
        .recordVisit()
        .then((d) => setVisits(d.visits))
        .catch(() => {});
    } else {
      api
        .getStats()
        .then((d) => setVisits(d.visits))
        .catch(() => {});
    }
  }, []);

  const digits = String(visits).padStart(6, '0').split('');

  return (
    <footer className="sf">
      <div className="sx-in">
        <div className="sf-grid">
          <div>
            <p className="sf-logo">
              STEPCONE <b>2027</b>
            </p>
            <p className="sf-theme" style={{ fontWeight: 700, marginBottom: '10px' }}>
              <span className="g">Genesis</span> to <span className="r">Regenesis</span> · 19th Edition
            </p>
            <p className="sf-about" style={{ fontSize: '0.92rem', lineHeight: 1.65 }}>
              National-level annual technical project and paper contest symposium hosted by GMR Institute of Technology
              (Deemed to be University), Rajam, Andhra Pradesh on 29–30 January 2027.
            </p>
          </div>

          <div className="sf-col">
            <h2>Explore</h2>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/events">Events &amp; Tracks</Link></li>
              <li><Link to="/about">About &amp; Schedule</Link></li>
              <li><Link to="/team">Organizing Committee</Link></li>
              <li><Link to="/register">Register Now</Link></li>
            </ul>
          </div>

          <div className="sf-col">
            <h2>Portal</h2>
            <ul>
              <li><Link to="/login">Participant Login</Link></li>
              <li><Link to="/signup">Create Account</Link></li>
              <li><Link to="/profile">My Dashboard</Link></li>
              <li><Link to="/admin/login">Admin Console</Link></li>
              <li><Link to="/terms">Terms &amp; Guidelines</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
            </ul>
          </div>

          <div className="sf-col">
            <h2>Venue &amp; Contact</h2>
            <p className="sf-address" style={{ fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '12px' }}>
              <MapPin size={15} style={{ marginRight: 6, verticalAlign: 'text-bottom' }} />
              GMR Nagar, Rajam, Vizianagaram District, Andhra Pradesh – 532127, India
            </p>
            <p style={{ fontSize: '0.88rem', marginBottom: '6px' }}>
              <Mail size={14} style={{ marginRight: 6 }} />
              <a href="mailto:stepcone@gmrit.org">stepcone@gmrit.org</a>
            </p>
            <p style={{ fontSize: '0.88rem', marginBottom: '14px' }}>
              <Phone size={14} style={{ marginRight: 6 }} />
              <a href="tel:+918941252944">+91-8941-252944</a>
            </p>
            <a
              href="https://maps.google.com/?q=GMR+Institute+of+Technology+Rajam+Andhra+Pradesh"
              target="_blank"
              rel="noreferrer"
              className="btn-pill btn-pill--line sf-map"
              style={{ height: '38px', fontSize: '0.84rem', padding: '0 16px' }}
            >
              Open Campus Map <ExternalLink size={14} />
            </a>
          </div>
        </div>

        <div className="sf-counter">
          <div>
            <div className="sf-counter-label" style={{ fontWeight: 700, fontSize: '0.9rem' }}>
              Portal Visit Counter (Local DB)
            </div>
            <div className="sf-counter-note" style={{ fontSize: '0.8rem', opacity: 0.85 }}>
              Local reconstruction portal — not connected to the external GMRIT production server
            </div>
          </div>

          <div className="sf-digits" aria-label={`Visit count ${visits}`}>
            {digits.map((d, i) => (
              <span key={i} className="sf-digit">
                {d}
              </span>
            ))}
          </div>

          <p className="sf-lite">
            <button type="button" onClick={toggleLite}>
              {lite ? 'Disable Lite Mode (Enable Animations)' : 'Switch to Lite Mode (Reduced Motion)'}
            </button>
          </p>
        </div>
      </div>

      <div className="sf-bar">
        <div className="sx-in sf-bar-inner">
          <p className="sf-copy m-0">
            © 2027 STEPCONE · GMRIT Deemed to be University, Rajam. All rights reserved.
          </p>
          <p className="sf-devs m-0">
            19th Edition · 29–30 January 2027
          </p>
        </div>
      </div>
    </footer>
  );
}
