import React, { useState } from 'react';
import { Calendar, Mail, MapPin, Phone, Send } from 'lucide-react';
import { api } from '../services/api';
import { NoticeBanner } from '../components/common/NoticeBanner';

const TENTATIVE_SCHEDULE = [
  {
    day: 'Day 1 · 29 January 2027',
    items: [
      { time: '08:30 AM – 09:30 AM', title: 'On-Campus Check-In & Kit Verification', note: 'Main Block Desk' },
      { time: '09:30 AM – 10:30 AM', title: 'Inaugural Ceremony & Keynote Address', note: 'GMRIT Auditorium' },
      { time: '10:30 AM – 04:30 PM', title: 'Project Design Contest (PDC) Expo & Paper Track I', note: 'Central & Departmental Halls' },
      { time: '10:30 AM – 04:00 PM', title: 'Regenesis 24-Hour Hackathon & Edge AI Workshop', note: 'CSE / ECE Innovation Labs' },
    ],
  },
  {
    day: 'Day 2 · 30 January 2027',
    items: [
      { time: '09:30 AM – 01:30 PM', title: 'Autonomous Robotics, Drone Voyage & Start-Ur-Up Pitch', note: 'Open Arena & IIC Studio' },
      { time: '01:30 PM – 03:30 PM', title: 'Hackathon Final Jury Demo & Techno-Quiz Finals', note: 'Seminar Halls & Auditorium' },
      { time: '03:30 PM – 05:00 PM', title: 'Valedictory Ceremony & Prize Distribution', note: 'GMRIT Auditorium' },
    ],
  },
];

export function AboutPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setStatusMsg({ type: 'error', text: 'Please enter a valid name and email address.' });
      return;
    }
    if (subject.trim().length < 3 || message.trim().length < 10) {
      setStatusMsg({ type: 'error', text: 'Subject (min 3 chars) and message (min 10 chars) are required.' });
      return;
    }
    setSending(true);
    try {
      const res = await api.submitContact({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim(),
        message: message.trim(),
        website,
      });
      setStatusMsg({ type: 'success', text: res.message });
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setStatusMsg({ type: 'error', text: err instanceof Error ? err.message : 'Unable to send message.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page-shell about-page-shell">
      <div className="sx-in">
        <div className="sx-head">
          <span className="sx-chip">19th Edition · Genesis to Regenesis</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4.2vw, 3rem)', fontWeight: 800 }}>About STEPCONE 2027 &amp; GMRIT</h1>
          <p>
            National-level annual student technical symposium, project expo, and paper contest hosted by GMR Institute
            of Technology (Deemed to be University), Rajam.
          </p>
        </div>

        <div className="row g-4 mb-5">
          <div className="col-lg-6">
            <div className="card-w p-4 h-100">
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '12px' }}>
                About STEPCONE (19th Edition)
              </h2>
              <p style={{ color: 'var(--t-text-2)', lineHeight: 1.7 }}>
                STEPCONE is the flagship national technical festival of GMRIT, attracting student innovators across
                India to showcase hardware prototypes, peer-reviewed technical papers, coding sprints, and engineering
                design challenges.
              </p>
              <p style={{ color: 'var(--t-text-2)', lineHeight: 1.7, marginBottom: 0 }}>
                Under the 2027 theme <strong style={{ color: 'var(--t-ink)' }}>Genesis to Regenesis</strong>, tracks
                progress intentionally through five stages: <strong>Discover</strong>, <strong>Design</strong>,{' '}
                <strong>Develop</strong>, <strong>Decarbonize</strong>, and <strong>Deliver</strong>.
              </p>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card-w p-4 h-100">
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '12px' }}>
                About GMRIT, Rajam
              </h2>
              <p style={{ color: 'var(--t-text-2)', lineHeight: 1.7 }}>
                GMR Institute of Technology (Deemed to be University), established in Rajam, Vizianagaram District,
                Andhra Pradesh, fosters outcome-based engineering education, research laboratories, and active student
                chapters including ACM, CSI, ISTE, IETE, SAEINDIA, IIChE, IEI, IGBC, and IIC.
              </p>
              <div style={{ display: 'grid', gap: '8px', fontSize: '0.93rem', color: 'var(--t-ink)' }}>
                <span><MapPin size={15} color="var(--t-green)" style={{ marginRight: 6 }} /> GMR Nagar, Rajam, AP – 532127</span>
                <span><Phone size={15} color="var(--t-blue)" style={{ marginRight: 6 }} /> +91-8941-252944</span>
                <span><Mail size={15} color="var(--t-gold)" style={{ marginRight: 6 }} /> stepcone@gmrit.org · gmrit@gmrit.edu.in</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card-w p-4 mb-5">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>
              <Calendar size={20} style={{ marginRight: 8, color: 'var(--t-blue)' }} />
              Symposium Schedule (29–30 January 2027)
            </h2>
            <span className="ed-tag">Subject to official GMRIT circular</span>
          </div>

          <div className="row g-4">
            {TENTATIVE_SCHEDULE.map((day) => (
              <div key={day.day} className="col-md-6">
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--t-olive-dark)', marginBottom: '12px' }}>
                  {day.day}
                </h3>
                <div style={{ display: 'grid', gap: '10px' }}>
                  {day.items.map((item) => (
                    <div
                      key={item.title}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        background: 'var(--t-raised)',
                        border: '1px solid var(--t-line)',
                      }}
                    >
                      <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--t-blue)' }}>{item.time}</div>
                      <div style={{ fontWeight: 700, margin: '2px 0' }}>{item.title}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--t-text-3)' }}>{item.note}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div id="contact" className="card-w p-4">
          <div className="row g-4">
            <div className="col-lg-5">
              <span className="sx-chip">Helpdesk</span>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '10px' }}>Contact STEPCONE 2027 Team</h2>
              <p style={{ color: 'var(--t-text-2)', lineHeight: 1.65 }}>
                Have questions about project submissions, paper tracks, accommodation, or campus travel to Rajam? Send
                an inquiry directly to the local helpdesk queue.
              </p>
              <NoticeBanner variant="info">
                Messages are stored in the local database and viewable/replied to from the Admin Console. Email alerts
                trigger only when valid SMTP credentials are configured.
              </NoticeBanner>
            </div>

            <div className="col-lg-7">
              <form onSubmit={handleContactSubmit} noValidate>
                {statusMsg && (
                  <div className="mb-3">
                    <NoticeBanner variant={statusMsg.type}>{statusMsg.text}</NoticeBanner>
                  </div>
                )}

                {/* Honeypot anti-spam field */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px' }}
                />

                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="c-name" className="form-label fw-bold">Your Name *</label>
                    <input
                      id="c-name"
                      type="text"
                      className="sc-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="c-email" className="form-label fw-bold">Email Address *</label>
                    <input
                      id="c-email"
                      type="email"
                      className="sc-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="c-phone" className="form-label fw-bold">Phone (Optional)</label>
                    <input
                      id="c-phone"
                      type="tel"
                      className="sc-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="c-subject" className="form-label fw-bold">Subject *</label>
                    <input
                      id="c-subject"
                      type="text"
                      className="sc-input"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label htmlFor="c-msg" className="form-label fw-bold">Message *</label>
                    <textarea
                      id="c-msg"
                      rows={4}
                      className="sc-textarea"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <button type="submit" disabled={sending} className="btn-pill btn-pill--solid">
                      <Send size={16} /> {sending ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
