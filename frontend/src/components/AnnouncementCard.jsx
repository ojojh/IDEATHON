import React from 'react';
import { Calendar, ExternalLink, Flame, MapPin, Sparkles } from 'lucide-react';
import RoleBadge from './RoleBadge';

export default function AnnouncementCard({ item, onOpen, isPersonalized = false }) {
  const isAcademic = item.type === 'academic';

  const academicTagColors = {
    'Lecture Cancelled': 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/35',
    'Classroom Change': 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
    'Lab Rescheduling': 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
    'Extra Class': 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35',
    'Faculty Substitution': 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35',
    'Assignment Deadline': 'bg-accent-500/15 text-accent-700 dark:text-accent-300 border-accent-500/40',
    'Quiz & Exam Notice': 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/35',
  };

  return (
    <article
      onClick={() => onOpen(item)}
      className="cc-card rounded-2xl overflow-hidden cursor-pointer flex flex-col h-full group"
    >
      {item.posterUrl && (
        <div className="relative h-40 w-full overflow-hidden bg-royal-900">
          <img
            src={item.posterUrl}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-royal-950/70 via-transparent to-transparent" />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {item.trending && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent-500 text-white text-[11px] font-bold shadow">
                <Flame className="w-3 h-3" /> Trending
              </span>
            )}
            {isPersonalized && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-royal-900/85 backdrop-blur text-accent-300 border border-accent-400/40 text-[11px] font-semibold">
                <Sparkles className="w-3 h-3" /> For You
              </span>
            )}
          </div>
          <span className="absolute bottom-2.5 right-3 px-2.5 py-0.5 rounded-full bg-royal-950/80 backdrop-blur text-white text-[11px] font-medium border border-white/20">
            {item.category}
          </span>
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col">
        {/* Top Meta Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {isAcademic && item.academicTag ? (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  academicTagColors[item.academicTag] ||
                  'bg-accent-500/15 text-accent-700 dark:text-accent-300 border-accent-500/35'
                }`}
              >
                {item.academicTag}
              </span>
            ) : (
              !item.posterUrl && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-royal-500/10 text-royal-800 dark:text-royal-200 border border-royal-400/25">
                  {item.category}
                </span>
              )
            )}
            {item.interest && !isAcademic && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-accent-500/10 text-accent-700 dark:text-accent-300">
                #{item.interest}
              </span>
            )}
          </div>
          <RoleBadge role="verified" label={item.authorBadge || 'Verified'} compact />
        </div>

        <h3 className="font-display font-bold text-base sm:text-lg text-[var(--cc-text)] leading-snug group-hover:text-accent-500 transition-colors">
          {item.title}
        </h3>

        <p className="mt-2 text-sm text-[var(--cc-text-secondary)] line-clamp-2 flex-1">
          {item.summary}
        </p>

        {/* Details */}
        <div className="mt-4 pt-3.5 border-t border-[var(--cc-border)] space-y-1.5 text-xs text-[var(--cc-text-muted)]">
          {item.venue && (
            <div className="flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-accent-500 shrink-0" />
              <span className="truncate">{item.venue}</span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            {item.deadline ? (
              <div className="flex items-center gap-1.5 text-accent-600 dark:text-accent-400 font-semibold">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>Deadline: {item.deadline}</span>
              </div>
            ) : (
              <span className="truncate">{item.authorName}</span>
            )}

            {item.registrationLink && (
              <span className="inline-flex items-center gap-1 text-accent-600 dark:text-accent-400 font-bold">
                Register <ExternalLink className="w-3 h-3" />
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
