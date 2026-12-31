import React from 'react';
import { Calendar, Clock, ExternalLink, MapPin, UserCheck, X } from 'lucide-react';
import RoleBadge from './RoleBadge';

export default function AnnouncementModal({ item, onClose }) {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-royal-950/75 backdrop-blur-sm animate-fade-in-up"
      onClick={onClose}
    >
      <div
        className="cc-card-static w-full max-w-2xl max-h-[90vh] overflow-y-auto cc-scrollbar rounded-3xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-royal-950/75 hover:bg-accent-500 text-white flex items-center justify-center transition-colors border border-white/20"
        >
          <X className="w-4 h-4" />
        </button>

        {item.posterUrl && (
          <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-royal-900">
            <img src={item.posterUrl} alt={item.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#061235]/90 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-accent-500 text-white text-xs font-bold">
                {item.category}
              </span>
              {item.academicTag && (
                <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur text-white text-xs font-semibold border border-white/25">
                  {item.academicTag}
                </span>
              )}
              {item.interest && (
                <span className="px-3 py-1 rounded-full bg-royal-900/80 text-accent-300 text-xs font-semibold border border-accent-400/40">
                  #{item.interest}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <RoleBadge role="verified" label={item.authorBadge || 'Verified Announcement'} />
            <span className="text-xs text-[var(--cc-text-muted)]">
              Target: {item.targetBranches?.join(', ') || 'ALL'}{' '}
              {item.targetSemester && item.targetSemester !== 'ALL' ? `· Sem ${item.targetSemester}` : ''}
              {item.targetSection && item.targetSection !== 'ALL' ? ` Sec ${item.targetSection}` : ''}
            </span>
          </div>

          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--cc-text)] leading-tight">
            {item.title}
          </h2>

          <p className="mt-4 text-sm sm:text-base text-[var(--cc-text-secondary)] leading-relaxed whitespace-pre-line">
            {item.description || item.summary}
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[var(--cc-bg-subtle)] border border-[var(--cc-border)] text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-accent-500 mt-0.5 shrink-0" />
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[var(--cc-text-muted)] font-semibold">
                  Venue / Location
                </div>
                <div className="font-semibold text-[var(--cc-text)]">{item.venue || 'PEC Campus'}</div>
              </div>
            </div>

            {item.deadline && (
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-accent-500 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[var(--cc-text-muted)] font-semibold">
                    Deadline
                  </div>
                  <div className="font-semibold text-accent-600 dark:text-accent-400">
                    {item.deadline}
                  </div>
                </div>
              </div>
            )}

            {item.eventDate && (
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-accent-500 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[var(--cc-text-muted)] font-semibold">
                    Event / Effective Date
                  </div>
                  <div className="font-semibold text-[var(--cc-text)]">{item.eventDate}</div>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2.5">
              <UserCheck className="w-4 h-4 text-accent-500 mt-0.5 shrink-0" />
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[var(--cc-text-muted)] font-semibold">
                  Published By
                </div>
                <div className="font-semibold text-[var(--cc-text)]">{item.authorName}</div>
                <div className="text-xs text-[var(--cc-text-muted)]">{item.authorRole}</div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl font-semibold text-sm border border-[var(--cc-border)] hover:bg-[var(--cc-surface-hover)] text-[var(--cc-text)] transition-colors"
            >
              Close
            </button>
            {item.registrationLink && (
              <a
                href={item.registrationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="cc-btn-orange px-6 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2"
              >
                Open Registration Link <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
