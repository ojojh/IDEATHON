import React, { useMemo, useState } from 'react';
import { Compass, Search } from 'lucide-react';
import AnnouncementCard from '../components/AnnouncementCard';
import { EXPLORE_CATEGORIES } from '../data/campusLocations';

export default function ExplorePage({ announcements, onSelectAnnouncement }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return announcements
      .filter((a) => a.type === 'extracurricular' || category === 'All')
      .filter((a) => {
        if (category === 'All') return a.type === 'extracurricular';
        return a.category === category;
      })
      .filter((a) => {
        if (!q) return true;
        return (
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          (a.venue || '').toLowerCase().includes(q) ||
          (a.category || '').toLowerCase().includes(q) ||
          (a.interest || '').toLowerCase().includes(q)
        );
      });
  }, [announcements, category, query]);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.16em] text-accent-500">
            Explore PEC Campus
          </div>
          <h1 className="font-display font-extrabold text-3xl text-[var(--cc-text)] mt-1 flex items-center gap-2">
            <Compass className="w-7 h-7 text-accent-500" /> Clubs, Hackathons & Opportunities
          </h1>
          <p className="text-sm text-[var(--cc-text-secondary)] mt-1">
            Browse verified extracurricular updates across every society, fest, workshop, and internship drive.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[var(--cc-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search robotics, PECFEST, internships..."
            className="cc-input w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {EXPLORE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition-all ${
              category === cat
                ? 'bg-accent-500 text-white border-accent-400 shadow-md'
                : 'bg-[var(--cc-surface)] text-[var(--cc-text-secondary)] border-[var(--cc-border)] hover:border-accent-500'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="cc-card-static rounded-2xl p-12 text-center">
          <p className="font-display font-bold text-lg text-[var(--cc-text)]">
            No announcements match "{query || category}"
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setQuery('');
            }}
            className="mt-3 text-sm font-bold text-accent-500 hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <AnnouncementCard key={item.id} item={item} onOpen={onSelectAnnouncement} />
          ))}
        </div>
      )}
    </div>
  );
}
