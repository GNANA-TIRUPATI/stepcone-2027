import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Building2, Sparkles } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../../animations/gsapConfig';

export function PosterShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50 });

  useEffect(() => {
    if (!sectionRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.poster-anim', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power2.out',
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setSpot({ x, y });
  };

  return (
    <section ref={sectionRef} className="poster-section" aria-labelledby="poster-heading">
      <div className="sx-in">
        <div className="poster-grid">
          <div className="poster-text-wrapper poster-anim">
            <span className="sx-chip">GMRIT Deemed to be University</span>
            <h2 id="poster-heading" style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.4rem)', fontWeight: 800, margin: 0 }}>
              Nineteen Editions of Student Engineering Excellence
            </h2>
            <div className="poster-text-underline" />
            <p style={{ color: 'var(--t-text-2)', lineHeight: 1.7, marginBottom: '16px' }}>
              Hosted annually at <strong>GMR Institute of Technology, Rajam</strong>, STEPCONE brings together young
              researchers, builders, and technologists from institutions across India for two days of high-rigor
              project design contests, peer-reviewed paper sessions, workshops, and industry interaction.
            </p>
            <div style={{ display: 'grid', gap: '12px', marginBottom: '22px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--t-ink)', fontWeight: 700 }}>
                <Building2 size={18} color="var(--t-blue)" />
                <span>GMR Nagar, Rajam, Vizianagaram Dist., Andhra Pradesh</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--t-ink)', fontWeight: 700 }}>
                <Award size={18} color="var(--t-green)" />
                <span>19th Edition · 29 &amp; 30 January 2027</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--t-ink)', fontWeight: 700 }}>
                <Sparkles size={18} color="var(--t-gold)" />
                <span>Theme: Genesis to Regenesis (Discover → Deliver)</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <Link to="/about" className="btn-pill btn-pill--solid">
                About GMRIT &amp; Schedule
              </Link>
              <Link to="/team" className="btn-pill btn-pill--line">
                Organizing Structure
              </Link>
            </div>
          </div>

          <div
            className="poster-img-container poster-anim"
            onMouseMove={handleMouseMove}
            style={{
              backgroundImage: `radial-gradient(circle at ${spot.x}% ${spot.y}%, rgba(92,192,255,0.14), transparent 52%)`,
            }}
          >
            <img
              src="/assets/STEPCONE_poster.webp"
              alt="Official STEPCONE Emblem"
              className="poster-image"
              width={260}
              height={190}
            />
            <h3 className="hx-title" style={{ margin: '18px 0 6px', fontSize: '1.35rem', letterSpacing: '0.06em' }}>
              STEPCONE 2027
            </h3>
            <p style={{ margin: '0 0 8px', color: 'var(--t-text-2)', fontSize: '0.94rem' }}>
              Official STEPCONE Identity · GMRIT, Rajam
            </p>
            <span className="ed-tag ed-tag--cat">29–30 January 2027</span>
          </div>
        </div>
      </div>
    </section>
  );
}
