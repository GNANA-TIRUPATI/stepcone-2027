import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api, StepconeEvent } from '../services/api';
import { EventCard } from '../components/events/EventCard';
import { DepartmentFlow } from '../components/events/DepartmentFlow';

const CATEGORIES = ['All', 'Project Expo', 'Paper Presentation', 'Technical', 'Workshop', 'Non-Technical'];
const STAGES = ['All', 'DISCOVER', 'DESIGN', 'DEVELOP', 'DECARBONIZE', 'DELIVER'];

export function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState<StepconeEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [stage, setStage] = useState(searchParams.get('stage') || 'All');
  const [department, setDepartment] = useState('All');
  const [sort, setSort] = useState<'featured' | 'title' | 'popular'>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'flow'>('grid');

  useEffect(() => {
    setLoading(true);
    api
      .getEvents({ category, stage, department, q: query, sort })
      .then((d) => {
        setEvents(d.events);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [category, stage, department, query, sort]);

  const updateStage = (next: string) => {
    setStage(next);
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'All') nextParams.delete('stage');
    else nextParams.set('stage', next);
    setSearchParams(nextParams, { replace: true });
  };

  const resetAll = () => {
    setQuery('');
    setCategory('All');
    setDepartment('All');
    updateStage('All');
    setSort('featured');
  };

  const resultLabel = useMemo(() => {
    if (loading) return 'Loading events...';
    return `Showing ${events.length} event${events.length === 1 ? '' : 's'}`;
  }, [loading, events.length]);

  return (
    <div className="page-shell events-page">
      <div className="sx-in">
        <div className="sx-head" style={{ marginBottom: '28px' }}>
          <span className="sx-chip">29–30 January 2027</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4.4vw, 3rem)', fontWeight: 800, marginBottom: '10px' }}>
            Events, Workshops &amp; Contests
          </h1>
          <p>
            Search and filter STEPCONE 2027 competitions by category, Genesis-to-Regenesis stage, or hosting academic
            department.
          </p>
        </div>

        <div className="ae-toolbar">
          <div className="ae-top-row">
            <label className="ae-search" aria-label="Search events">
              <Search size={18} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title, department, or keyword..."
              />
            </label>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <select
                aria-label="Sort events"
                className="sc-select"
                style={{ width: 'auto', minWidth: '165px', padding: '9px 12px' }}
                value={sort}
                onChange={(e) => setSort(e.target.value as 'featured' | 'title' | 'popular')}
              >
                <option value="featured">Sort: Featured</option>
                <option value="title">Sort: Alphabetical</option>
                <option value="popular">Sort: Most Registered</option>
              </select>

              <div className="ev-view-toggle" role="group" aria-label="View mode">
                <button
                  type="button"
                  aria-pressed={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
                >
                  Grid
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'flow'}
                  onClick={() => setViewMode('flow')}
                >
                  Departments
                </button>
              </div>
            </div>
          </div>

          <div className="ae-chips" aria-label="Filter by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`ae-chip ${category === cat ? 'on' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="ae-chips" aria-label="Filter by Genesis to Regenesis stage">
            {STAGES.map((st) => (
              <button
                key={st}
                type="button"
                className={`ae-chip ${stage === st ? 'on' : ''}`}
                onClick={() => updateStage(st)}
              >
                {st === 'All' ? 'All Stages' : st}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.86rem', color: 'var(--t-text-3)' }}>
            <span>{resultLabel}</span>
            {(query || category !== 'All' || stage !== 'All' || department !== 'All') && (
              <button
                type="button"
                onClick={resetAll}
                style={{
                  background: 'none',
                  border: 0,
                  color: 'var(--t-olive-dark)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {viewMode === 'flow' && (
          <DepartmentFlow selectedDept={department} onSelectDept={setDepartment} />
        )}

        {error && (
          <div className="card-w p-4 text-center" style={{ color: '#fecaca' }}>
            {error}
          </div>
        )}

        {!loading && !error && events.length === 0 ? (
          <div className="card-w p-5 text-center">
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>No matching events found</h2>
            <p style={{ color: 'var(--t-text-2)' }}>
              Try clearing your search query or selecting a different category or stage.
            </p>
            <button type="button" className="btn-pill btn-pill--solid" onClick={resetAll}>
              Show All Events
            </button>
          </div>
        ) : (
          <div className="events-grid">
            {events.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
