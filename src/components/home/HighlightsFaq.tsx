import { useState } from 'react';
import { ChevronDown, Cpu, Globe, Layers } from 'lucide-react';

const PILLARS = [
  {
    icon: Cpu,
    title: 'Hardware & Prototype Rigor',
    sub: 'Project Design Contest & Robotics',
    desc: 'Every physical and digital prototype is evaluated for engineering soundness, safety, and real-world deployment readiness.',
  },
  {
    icon: Globe,
    title: 'National Academic Peer Forum',
    sub: 'Multi-Track Paper Symposium',
    desc: 'Students from colleges across India present IEEE-formatted research papers reviewed by GMRIT faculty and domain panels.',
  },
  {
    icon: Layers,
    title: 'Regenerative Impact Focus',
    sub: 'Decarbonize & Deliver',
    desc: 'STEPCONE 2027 emphasizes clean energy grids, green infrastructure, and AI systems built for sustainable communities.',
  },
];

const FAQS = [
  {
    q: 'When and where is STEPCONE 2027 being held?',
    a: 'STEPCONE 2027 (19th Edition) is scheduled for 29–30 January 2027 at GMR Institute of Technology (Deemed to be University), GMR Nagar, Rajam, Andhra Pradesh – 532127.',
  },
  {
    q: 'Who is eligible to participate in STEPCONE 2027?',
    a: 'Undergraduate and postgraduate engineering, technology, polytechnic, and science students from recognized institutions across India can participate with a valid college photo ID.',
  },
  {
    q: 'Can I register as an individual or as a team?',
    a: 'Yes! Depending on the selected event track, you can register individually or as a team (typically 1–4 members). The registration form dynamically enforces each event’s team size rules.',
  },
  {
    q: 'Are exact room numbers, fees, and coordinator rosters finalized?',
    a: 'Core event dates, theme (Genesis to Regenesis), and GMRIT chapter tracks are confirmed. Specific room allocations, exact slot timings, fees, and 2027 coordinator rosters are subject to the official GMRIT circular.',
  },
  {
    q: 'Is this registration portal connected to the external GMRIT production server?',
    a: 'No. This application runs a complete local Express + SQLite backend so you can create accounts, register teams, submit contact queries, and manage events end-to-end locally.',
  },
];

export function HighlightsFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="sx" aria-labelledby="pillars-heading">
      <div className="sx-in">
        <div className="sx-head">
          <span className="sx-chip">Why STEPCONE 2027</span>
          <h2 id="pillars-heading">Built for Builders, Researchers &amp; Innovators</h2>
          <p>
            From foundational research discovery to clean-tech execution, every track is structured for real technical
            depth.
          </p>
        </div>

        <div className="mp-grid" style={{ marginBottom: '56px' }}>
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="mp-card">
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'var(--t-olive-soft)',
                    border: '1px solid var(--t-olive-line)',
                    color: 'var(--t-olive-dark)',
                    marginBottom: '14px',
                  }}
                >
                  <Icon size={22} />
                </div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 4px' }}>{item.title}</h3>
                <p style={{ margin: '0 0 10px', fontSize: '0.84rem', fontWeight: 700, color: 'var(--t-blue)' }}>
                  {item.sub}
                </p>
                <p style={{ margin: 0, color: 'var(--t-text-2)', lineHeight: 1.6, fontSize: '0.95rem' }}>
                  {item.desc}
                </p>
              </article>
            );
          })}
        </div>

        <div className="sx-head" style={{ marginBottom: '28px' }}>
          <span className="sx-chip">FAQ</span>
          <h2>Frequently Asked Questions</h2>
        </div>

        <div className="faq-list" style={{ maxWidth: '860px', margin: '0 auto' }}>
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="faq-item">
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    style={{
                      flexShrink: 0,
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease',
                    }}
                  />
                </button>
                {isOpen && <div className="faq-body">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
