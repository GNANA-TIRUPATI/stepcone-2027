import { Link } from 'react-router-dom';
import { Mail, Phone, Users } from 'lucide-react';
import { NoticeBanner } from '../components/common/NoticeBanner';

const COMMITTEES = [
  {
    role: 'Central Advisory & Patronage',
    unit: 'GMRIT Deemed to be University Leadership',
    status: 'Confirmed Institution',
    contact: 'gmrit@gmrit.edu.in',
  },
  {
    role: 'Faculty Convenor & Track Chairs',
    unit: 'Heads & Faculty Representatives (CSE, IT, AI&DS, ECE, EEE, MECH, CIVIL, CHEM)',
    status: '2027 Roster Pending Official Circular',
    contact: '+91-8941-252944',
  },
  {
    role: 'Central Student Executive Committee',
    unit: 'STEPCONE 2027 Student Leads & Hospitality Desk',
    status: '2027 Roster Pending Official Circular',
    contact: 'stepcone@gmrit.org',
  },
];

const CHAPTER_TEAMS = [
  { code: 'ACM', name: 'ACM Student Chapter', domain: 'Computing & Hackathons', logo: '/assets/stud_chapterLogos/acm.webp' },
  { code: 'ACM-W', name: 'ACM-W Student Chapter', domain: 'Women in Computing & AI Workshops', logo: '/assets/stud_chapterLogos/acm-w.webp' },
  { code: 'CSI', name: 'Computer Society of India', domain: 'Software Engineering & Coding Contests', logo: '/assets/stud_chapterLogos/csi.webp' },
  { code: 'IETE', name: 'IETE Student Forum', domain: 'Electronics, Robotics & Embedded Systems', logo: '/assets/stud_chapterLogos/iete.webp' },
  { code: 'ISTE', name: 'ISTE Student Chapter', domain: 'Technical Paper & Interdisciplinary Design', logo: '/assets/stud_chapterLogos/iste.webp' },
  { code: 'SAEINDIA', name: 'SAEINDIA Collegiate Club', domain: 'Mobility, Drone & Mechanical Fabrication', logo: '/assets/stud_chapterLogos/saeindia.webp' },
  { code: 'IIChE', name: 'IIChE Student Chapter', domain: 'Chemical Processes & Decarbonization', logo: '/assets/stud_chapterLogos/iiche.webp' },
  { code: 'IEI', name: 'Institution of Engineers (India)', domain: 'Power Grids & Core Engineering', logo: '/assets/stud_chapterLogos/ie.webp' },
  { code: 'IGBC', name: 'IGBC Student Chapter', domain: 'Green Buildings & Sustainable Civil Tech', logo: '/assets/stud_chapterLogos/igbc.webp' },
  { code: 'IIC', name: "Institution's Innovation Council", domain: 'Start-Ur-Up & Venture Incubation', logo: '/assets/stud_chapterLogos/iic.webp' },
];

export function TeamPage() {
  return (
    <div className="page-shell about-page-shell crew-page">
      <div className="sx-in">
        <div className="sx-head">
          <span className="sx-chip">Organizing Ecosystem</span>
          <h1 className="crew-title" style={{ fontSize: 'clamp(2rem, 4.2vw, 3rem)', fontWeight: 800 }}>
            Committees &amp; Student Chapters
          </h1>
          <p className="crew-sub">
            STEPCONE 2027 is coordinated by GMRIT academic departments and 10 active professional student chapters in
            Rajam.
          </p>
        </div>

        <div className="mb-4">
          <NoticeBanner variant="info">
            <strong>Transparency Notice:</strong> Individual 2027 student and faculty coordinator names are not invented
            here and will be updated once published in the official GMRIT STEPCONE 2027 circular.
          </NoticeBanner>
        </div>

        <div className="row g-4 mb-5">
          {COMMITTEES.map((c) => (
            <div key={c.role} className="col-md-4">
              <div className="card-w p-4 h-100">
                <span className="ed-tag ed-tag--cat mb-2">{c.status}</span>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '8px' }}>{c.role}</h2>
                <p style={{ color: 'var(--t-text-2)', fontSize: '0.92rem', lineHeight: 1.6 }}>{c.unit}</p>
                <div style={{ fontSize: '0.86rem', color: 'var(--t-olive-dark)', fontWeight: 700 }}>
                  {c.contact.includes('@') ? (
                    <><Mail size={14} style={{ marginRight: 6 }} />{c.contact}</>
                  ) : (
                    <><Phone size={14} style={{ marginRight: 6 }} />{c.contact}</>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '18px' }}>
          <Users size={20} style={{ marginRight: 8, color: 'var(--t-green)' }} />
          Coordinating Student Chapters
        </h2>

        <div className="row g-3">
          {CHAPTER_TEAMS.map((ch) => (
            <div key={ch.code} className="col-sm-6 col-lg-4">
              <div className="card-w p-3 d-flex align-items-center gap-3 h-100">
                <img
                  src={ch.logo}
                  alt={ch.name}
                  width={56}
                  height={56}
                  style={{ objectFit: 'contain', borderRadius: '12px', background: 'var(--t-bg)', padding: '6px' }}
                />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1rem' }}>{ch.name}</div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--t-text-2)' }}>{ch.domain}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-5">
          <Link to="/about#contact" className="btn-pill btn-pill--solid">
            Contact the Organizing Helpdesk
          </Link>
        </div>
      </div>
    </div>
  );
}
