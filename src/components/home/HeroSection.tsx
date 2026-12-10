import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Compass, MapPin } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../../animations/gsapConfig';

// 29 January 2027 09:00:00 AM IST (Asia/Kolkata = UTC+05:30)
const EVENT_START_MS = new Date('2027-01-29T09:00:00+05:30').getTime();
const EVENT_END_MS = new Date('2027-01-30T18:00:00+05:30').getTime();

function computeCountdown() {
  const now = Date.now();
  if (now >= EVENT_START_MS && now <= EVENT_END_MS) {
    return { status: 'live' as const, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  if (now > EVENT_END_MS) {
    return { status: 'ended' as const, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = Math.max(0, EVENT_START_MS - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { status: 'upcoming' as const, days, hours, minutes, seconds };
}

export function HeroSection({
  eventsCount,
  registrationsCount,
}: {
  eventsCount: number;
  registrationsCount: number;
}) {
  const rootRef = useRef<HTMLElement | null>(null);
  const [cd, setCd] = useState(computeCountdown);

  useEffect(() => {
    const id = window.setInterval(() => setCd(computeCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!rootRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-anim', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.09,
        ease: 'power3.out',
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="starting-page-main hero2" aria-label="STEPCONE 2027 Hero">
      <div className="inf-dawn" aria-hidden="true" />

      {/* Infinity Loop & Clean-Energy Horizon Vector */}
      <div className="inf-hero" aria-hidden="true">
        <svg viewBox="0 0 600 320" fill="none">
          <defs>
            <linearGradient id="infGrad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#5cc0ff" />
              <stop offset="28%" stopColor="#19c3ff" />
              <stop offset="52%" stopColor="#8fe3a0" />
              <stop offset="76%" stopColor="#6fdc7a" />
              <stop offset="100%" stopColor="#f2c14e" />
            </linearGradient>
            <radialGradient id="infCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#5cc0ff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#6fdc7a" stopOpacity="0" />
            </radialGradient>
            <filter id="infDot" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>

          <path
            className="inf-glow"
            d="M300 160 C 245 72, 110 72, 110 160 C 110 248, 245 248, 300 160 C 355 72, 490 72, 490 160 C 490 248, 355 248, 300 160 Z"
            stroke="url(#infGrad)"
            strokeWidth="22"
            strokeOpacity="0.16"
          />
          <path
            className="inf-line inf-loop"
            d="M300 160 C 245 72, 110 72, 110 160 C 110 248, 245 248, 300 160 C 355 72, 490 72, 490 160 C 490 248, 355 248, 300 160 Z"
            stroke="url(#infGrad)"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            className="inf-flow"
            pathLength={1}
            d="M300 160 C 245 72, 110 72, 110 160 C 110 248, 245 248, 300 160 C 355 72, 490 72, 490 160 C 490 248, 355 248, 300 160 Z"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            className="inf-flow-2"
            pathLength={1}
            d="M300 160 C 245 72, 110 72, 110 160 C 110 248, 245 248, 300 160 C 355 72, 490 72, 490 160 C 490 248, 355 248, 300 160 Z"
            stroke="#f2c14e"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="300" cy="160" r="28" fill="url(#infCore)" />
          <circle className="inf-dot inf-dot-blue" cx="110" cy="160" r="6" fill="#5cc0ff" />
          <circle className="inf-dot inf-dot-green" cx="490" cy="160" r="6" fill="#6fdc7a" />
        </svg>
      </div>

      <div className="hero2-shade" aria-hidden="true" />

      <div className="hero2-inner">
        <div className="hero2-grid">
          <div>
            <div className="hero2-eyebrow hero-anim">
              <Compass size={15} />
              <span>National Level Technical Symposium · 19th Edition</span>
            </div>

            <h1 className="hero2-title hero-anim">
              <span className="hero2-word">STEPCONE</span>
              <span className="hero2-year">2027</span>
            </h1>

            <p className="hero2-theme hero-anim">
              <span className="g">Genesis</span> to <span className="r">Regenesis</span>
            </p>

            <p className="hero2-desc hero-anim">
              Join engineering innovators across India at <strong>GMRIT Deemed to be University, Rajam</strong> for
              national-level project exhibitions, paper contests, hackathons, robotics, and sustainable technology
              challenges.
            </p>

            <div className="hero-anim" style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginBottom: '22px', fontSize: '0.93rem', color: 'var(--t-text-2)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                <Calendar size={16} color="var(--t-blue)" /> 29–30 January 2027
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                <MapPin size={16} color="var(--t-green)" /> GMRIT Campus, Rajam, Andhra Pradesh
              </span>
            </div>

            <div className="hero2-actions hero-anim">
              <Link to="/register" className="hero2-btn hero2-btn--primary">
                Register for 2027 <ArrowRight size={17} />
              </Link>
              <Link to="/events" className="hero2-btn hero2-btn--ghost">
                Explore Events
              </Link>
            </div>
          </div>

          <div className="hero-cd-box hero-anim" aria-label="Countdown to STEPCONE 2027">
            <div className="cd-label">
              {cd.status === 'upcoming'
                ? 'Countdown · Asia/Kolkata (IST)'
                : cd.status === 'live'
                  ? 'STEPCONE 2027 is Live!'
                  : '19th Edition Concluded'}
            </div>
            <div className="cd-grid">
              <div className="cd-unit">
                <b>{String(cd.days).padStart(2, '0')}</b>
                <span>Days</span>
              </div>
              <div className="cd-unit">
                <b>{String(cd.hours).padStart(2, '0')}</b>
                <span>Hours</span>
              </div>
              <div className="cd-unit">
                <b>{String(cd.minutes).padStart(2, '0')}</b>
                <span>Mins</span>
              </div>
              <div className="cd-unit">
                <b>{String(cd.seconds).padStart(2, '0')}</b>
                <span>Secs</span>
              </div>
            </div>
            <p style={{ margin: '14px 0 0', fontSize: '0.84rem', color: 'var(--t-text-2)', lineHeight: 1.5 }}>
              Inauguration on <strong>29 Jan 2027 at 09:00 AM IST</strong>. Five conceptual stages:{' '}
              <span style={{ color: 'var(--t-blue)', fontWeight: 700 }}>Discover</span> ·{' '}
              <span style={{ color: 'var(--t-ink)', fontWeight: 700 }}>Design</span> ·{' '}
              <span style={{ color: 'var(--t-ink)', fontWeight: 700 }}>Develop</span> ·{' '}
              <span style={{ color: 'var(--t-green)', fontWeight: 700 }}>Decarbonize</span> ·{' '}
              <span style={{ color: 'var(--t-gold)', fontWeight: 700 }}>Deliver</span>.
            </p>
          </div>
        </div>
      </div>

      <ul className="hero2-stats hero-anim" aria-label="Symposium Highlights">
        <li>
          <b>19th Edition</b>
          <span>Annual Flagship Tech Fest</span>
        </li>
        <li>
          <b>{eventsCount} Tracks</b>
          <span>Technical, Expo, Papers &amp; Workshops</span>
        </li>
        <li>
          <b>10 Chapters</b>
          <span>Active Professional Student Bodies</span>
        </li>
        <li>
          <b>{registrationsCount} Local</b>
          <span>Active Portal Registrations</span>
        </li>
      </ul>
    </section>
  );
}
