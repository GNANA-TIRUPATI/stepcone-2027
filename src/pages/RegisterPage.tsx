import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { api, RegistrationMember, StepconeEvent } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { NoticeBanner } from '../components/common/NoticeBanner';

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'PG / M.Tech'];

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [events, setEvents] = useState<StepconeEvent[]>([]);
  const [eventId, setEventId] = useState<number>(Number(searchParams.get('event')) || 0);
  const [participantName, setParticipantName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [department, setDepartment] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('3rd Year');
  const [participationType, setParticipationType] = useState<'individual' | 'team'>('individual');
  const [teamName, setTeamName] = useState('');
  const [members, setMembers] = useState<RegistrationMember[]>([]);
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getEvents()
      .then((d) => {
        const openEvents = d.events.filter((e) => e.registration_open);
        setEvents(openEvents);
        if (!eventId && openEvents.length > 0) {
          setEventId(openEvents[0].id);
        }
      })
      .catch(() => {});
  }, [eventId]);

  useEffect(() => {
    if (!user) return;
    setParticipantName((prev) => prev || user.name);
    setEmail((prev) => prev || user.email);
    setPhone((prev) => prev || user.phone);
    setCollege((prev) => prev || user.college);
    setDepartment((prev) => prev || user.department);
    setYearOfStudy((prev) => prev || user.year_of_study || '3rd Year');
  }, [user]);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === eventId) || null,
    [events, eventId]
  );

  useEffect(() => {
    if (!selectedEvent) return;
    if (selectedEvent.team_min > 1) {
      setParticipationType('team');
      if (members.length < selectedEvent.team_min - 1) {
        const needed = selectedEvent.team_min - 1 - members.length;
        setMembers((prev) => [
          ...prev,
          ...Array.from({ length: needed }, () => ({
            member_name: '',
            member_email: '',
            member_phone: '',
            member_department: '',
            member_year: '3rd Year',
          })),
        ]);
      }
    } else if (selectedEvent.team_max === 1) {
      setParticipationType('individual');
      setMembers([]);
    }
  }, [selectedEvent]);

  const addMember = () => {
    if (!selectedEvent) return;
    if (1 + members.length >= selectedEvent.team_max) return;
    setMembers((prev) => [
      ...prev,
      { member_name: '', member_email: '', member_phone: '', member_department: '', member_year: '3rd Year' },
    ]);
  };

  const removeMember = (idx: number) => {
    if (selectedEvent && 1 + members.length - 1 < selectedEvent.team_min) return;
    setMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateMember = (idx: number, field: keyof RegistrationMember, value: string) => {
    setMembers((prev) => prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!eventId) {
      setError('Please select an event.');
      return;
    }
    if (participantName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^\d{10,15}$/.test(phone.replace(/[\s\-()+]/g, ''))) {
      setError('Please enter a valid 10–15 digit mobile number.');
      return;
    }
    if (!college.trim() || !department.trim()) {
      setError('Please enter your college name and department.');
      return;
    }
    if (participationType === 'team' && teamName.trim().length < 2) {
      setError('Please enter your team name.');
      return;
    }
    if (!consentAccepted) {
      setError('Please confirm the event guidelines and local portal consent.');
      return;
    }

    setSubmitting(true);
    try {
      const cleanMembers =
        participationType === 'team' ? members.filter((m) => m.member_name.trim().length > 0) : [];

      const res = await api.createRegistration({
        event_id: eventId,
        participant_name: participantName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        college: college.trim(),
        department: department.trim(),
        year_of_study: yearOfStudy,
        participation_type: participationType,
        team_name: participationType === 'team' ? teamName.trim() : '',
        members: cleanMembers,
        consent_accepted: consentAccepted,
      });
      navigate(`/registration/${res.registration.registration_code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell rf-page">
      <div className="sx-in" style={{ maxWidth: '820px' }}>
        <div className="sx-head" style={{ marginBottom: '26px' }}>
          <span className="sx-chip">STEPCONE 2027 Registration</span>
          <h1 style={{ fontSize: 'clamp(1.9rem, 4vw, 2.7rem)', fontWeight: 800 }}>
            Event Registration Form
          </h1>
          <p>
            Complete your participant or team registration for 29–30 January 2027 at GMRIT Deemed to be University,
            Rajam.
          </p>
        </div>

        <NoticeBanner variant="info">
          <strong>Local Portal Notice:</strong> This form persists your registration in the local application
          database and issues a verified local Registration ID. It is not connected to the external official GMRIT
          payment/registration gateway.
        </NoticeBanner>

        <form onSubmit={handleSubmit} className="card-w" style={{ padding: 'clamp(22px, 4vw, 34px)', marginTop: '20px' }} noValidate>
          {error && (
            <div style={{ marginBottom: '18px' }}>
              <NoticeBanner variant="error">{error}</NoticeBanner>
            </div>
          )}

          <div className="row g-3">
            <div className="col-12">
              <label htmlFor="reg-event" className="form-label fw-bold">
                Select Event *
              </label>
              <select
                id="reg-event"
                className="sc-select"
                value={eventId}
                onChange={(e) => setEventId(Number(e.target.value))}
                required
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title} ({ev.category} · {ev.team_min}–{ev.team_max} members)
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-6">
              <label htmlFor="reg-name" className="form-label fw-bold">
                Lead Participant Name *
              </label>
              <input
                id="reg-name"
                type="text"
                className="sc-input"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                placeholder="Full name"
                required
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="reg-email" className="form-label fw-bold">
                Email Address *
              </label>
              <input
                id="reg-email"
                type="email"
                className="sc-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu.in"
                required
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="reg-phone" className="form-label fw-bold">
                Mobile Number *
              </label>
              <input
                id="reg-phone"
                type="tel"
                className="sc-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                required
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="reg-year" className="form-label fw-bold">
                Year of Study *
              </label>
              <select
                id="reg-year"
                className="sc-select"
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(e.target.value)}
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-7">
              <label htmlFor="reg-college" className="form-label fw-bold">
                College / Institution Name *
              </label>
              <input
                id="reg-college"
                type="text"
                className="sc-input"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                placeholder="e.g., GMR Institute of Technology, Rajam"
                required
              />
            </div>

            <div className="col-md-5">
              <label htmlFor="reg-dept" className="form-label fw-bold">
                Department / Branch *
              </label>
              <input
                id="reg-dept"
                type="text"
                className="sc-input"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g., CSE, ECE, EEE, MECH"
                required
              />
            </div>

            <div className="col-12">
              <span className="form-label fw-bold d-block">Participation Type *</span>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="ptype"
                    checked={participationType === 'individual'}
                    disabled={Boolean(selectedEvent && selectedEvent.team_min > 1)}
                    onChange={() => {
                      setParticipationType('individual');
                      setMembers([]);
                    }}
                  />
                  <span>Individual (1 participant)</span>
                </label>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="ptype"
                    checked={participationType === 'team'}
                    disabled={Boolean(selectedEvent && selectedEvent.team_max === 1)}
                    onChange={() => setParticipationType('team')}
                  />
                  <span>
                    Team ({selectedEvent ? `${selectedEvent.team_min}–${selectedEvent.team_max}` : '2–4'} members)
                  </span>
                </label>
              </div>
            </div>

            {participationType === 'team' && (
              <div className="col-12" style={{ paddingTop: '12px', borderTop: '1px solid var(--t-line)' }}>
                <div className="mb-3">
                  <label htmlFor="reg-team-name" className="form-label fw-bold">
                    Team Name *
                  </label>
                  <input
                    id="reg-team-name"
                    type="text"
                    className="sc-input"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="Enter team name"
                    required
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <strong>Additional Team Members ({members.length})</strong>
                  {selectedEvent && 1 + members.length < selectedEvent.team_max && (
                    <button
                      type="button"
                      className="btn-pill btn-pill--line"
                      style={{ height: '36px', padding: '0 14px', fontSize: '0.84rem' }}
                      onClick={addMember}
                    >
                      <Plus size={15} /> Add Member
                    </button>
                  )}
                </div>

                {members.map((m, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '14px',
                      borderRadius: '14px',
                      border: '1px solid var(--t-line)',
                      background: 'var(--t-raised)',
                      marginBottom: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>Team Member #{idx + 2}</span>
                      {(!selectedEvent || 1 + members.length > selectedEvent.team_min) && (
                        <button
                          type="button"
                          onClick={() => removeMember(idx)}
                          aria-label={`Remove team member ${idx + 2}`}
                          style={{ background: 'none', border: 0, color: '#f87171', cursor: 'pointer' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                    <div className="row g-2">
                      <div className="col-md-6">
                        <input
                          type="text"
                          className="sc-input"
                          placeholder="Member full name *"
                          value={m.member_name}
                          onChange={(e) => updateMember(idx, 'member_name', e.target.value)}
                        />
                      </div>
                      <div className="col-md-6">
                        <input
                          type="email"
                          className="sc-input"
                          placeholder="Member email"
                          value={m.member_email}
                          onChange={(e) => updateMember(idx, 'member_email', e.target.value)}
                        />
                      </div>
                      <div className="col-md-4">
                        <input
                          type="tel"
                          className="sc-input"
                          placeholder="Mobile"
                          value={m.member_phone}
                          onChange={(e) => updateMember(idx, 'member_phone', e.target.value)}
                        />
                      </div>
                      <div className="col-md-4">
                        <input
                          type="text"
                          className="sc-input"
                          placeholder="Department"
                          value={m.member_department}
                          onChange={(e) => updateMember(idx, 'member_department', e.target.value)}
                        />
                      </div>
                      <div className="col-md-4">
                        <select
                          className="sc-select"
                          value={m.member_year}
                          onChange={(e) => updateMember(idx, 'member_year', e.target.value)}
                        >
                          {YEARS.map((y) => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="col-12" style={{ marginTop: '10px' }}>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
                <input
                  id="reg-consent"
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  style={{ marginTop: '4px' }}
                />
                <span style={{ fontSize: '0.9rem', color: 'var(--t-text-2)' }}>
                  I agree to the <Link to="/terms">STEPCONE 2027 Terms &amp; Guidelines</Link> and confirm that the
                  details submitted are accurate for local database registration. *
                </span>
              </label>
            </div>

            <div className="col-12" style={{ marginTop: '18px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button type="submit" disabled={submitting} className="btn-pill btn-pill--solid">
                {submitting ? 'Submitting Registration...' : 'Complete Registration'}
              </button>
              <Link to="/events" className="btn-pill btn-pill--line">
                Browse Events
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
