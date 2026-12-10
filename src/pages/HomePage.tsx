import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { api, Announcement, StepconeEvent } from '../services/api';
import { HeroSection } from '../components/home/HeroSection';
import { ThemeDivider } from '../components/home/ThemeDivider';
import { RegenesisStages } from '../components/home/RegenesisStages';
import { PosterShowcase } from '../components/home/PosterShowcase';
import { StudentChapters } from '../components/home/StudentChapters';
import { HighlightsFaq } from '../components/home/HighlightsFaq';
import { AnnouncementsBand } from '../components/home/AnnouncementsBand';
import { EventCard } from '../components/events/EventCard';

export function HomePage() {
  const [events, setEvents] = useState<StepconeEvent[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [stats, setStats] = useState({ eventsCount: 9, registrationsCount: 0 });

  useEffect(() => {
    api.getEvents().then((d) => setEvents(d.events)).catch(() => {});
    api.getAnnouncements().then((d) => setAnnouncements(d.announcements)).catch(() => {});
    api
      .getStats()
      .then((d) => setStats({ eventsCount: d.eventsCount, registrationsCount: d.registrationsCount }))
      .catch(() => {});
  }, []);

  const featured = events.filter((e) => e.featured).slice(0, 3);

  return (
    <>
      <HeroSection eventsCount={stats.eventsCount} registrationsCount={stats.registrationsCount} />
      <ThemeDivider />
      <AnnouncementsBand announcements={announcements} />
      <RegenesisStages />

      {featured.length > 0 && (
        <section className="sx" aria-labelledby="featured-events-heading">
          <div className="sx-in">
            <div className="sx-head">
              <span className="sx-chip">Featured Tracks</span>
              <h2 id="featured-events-heading">Signature Competitions &amp; Contests</h2>
              <p>
                Explore flagship national-level events across project design, research papers, hackathons, and clean
                energy engineering.
              </p>
            </div>
            <div className="events-grid">
              {featured.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </div>
            <div className="text-center" style={{ marginTop: '28px' }}>
              <Link to="/events" className="btn-pill btn-pill--line">
                View All {events.length} Events &amp; Tracks <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      <PosterShowcase />
      <StudentChapters />
      <HighlightsFaq />
    </>
  );
}
