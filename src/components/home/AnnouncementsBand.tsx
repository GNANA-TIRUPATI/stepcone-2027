import { Bell } from 'lucide-react';
import { Announcement } from '../../services/api';

export function AnnouncementsBand({ announcements }: { announcements: Announcement[] }) {
  if (announcements.length === 0) return null;

  return (
    <section className="sx" style={{ paddingTop: '24px', paddingBottom: '24px' }} aria-label="Official Announcements">
      <div className="sx-in">
        <div
          className="card-w"
          style={{
            padding: '22px 24px',
            display: 'grid',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Bell size={18} color="var(--t-green)" />
            <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Latest Updates &amp; Notices</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            {announcements.slice(0, 3).map((a) => (
              <div
                key={a.id}
                style={{
                  padding: '14px',
                  borderRadius: '14px',
                  background: 'var(--t-raised)',
                  border: '1px solid var(--t-line)',
                }}
              >
                <span className="ed-tag ed-tag--cat" style={{ marginBottom: '8px' }}>
                  {a.category}
                </span>
                <h3 style={{ margin: '0 0 6px', fontSize: '0.98rem', fontWeight: 800 }}>{a.title}</h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--t-text-2)', lineHeight: 1.55 }}>{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
