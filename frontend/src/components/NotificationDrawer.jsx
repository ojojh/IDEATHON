import React from 'react';
import { Bell, CalendarClock, CheckCheck, MapPin, Megaphone, X, XCircle } from 'lucide-react';

export default function NotificationDrawer({ open, onClose, notifications, onMarkAllRead }) {
  if (!open) return null;

  const iconFor = (type) => {
    switch (type) {
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-rose-500" />;
      case 'room_change':
        return <MapPin className="w-4 h-4 text-amber-500" />;
      case 'rescheduled':
      case 'deadline':
        return <CalendarClock className="w-4 h-4 text-accent-500" />;
      default:
        return <Megaphone className="w-4 h-4 text-accent-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-royal-950/60 backdrop-blur-sm" onClick={onClose}>
      <aside
        className="w-full max-w-md h-full bg-[var(--cc-bg)] border-l border-[var(--cc-border)] shadow-2xl flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-[var(--cc-border)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-accent-500/15 text-accent-500 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[var(--cc-text)]">
                Smart Academic Alerts
              </h3>
              <p className="text-xs text-[var(--cc-text-muted)]">
                Filtered to your branch, semester & section
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-[var(--cc-surface-hover)] flex items-center justify-center text-[var(--cc-text-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-2.5 border-b border-[var(--cc-border)] flex justify-end">
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-600 dark:text-accent-400 hover:underline"
          >
            <CheckCheck className="w-3.5 h-3.5" /> Mark all as read
          </button>
        </div>

        <div className="flex-1 overflow-y-auto cc-scrollbar p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-sm text-[var(--cc-text-muted)]">
              You are all caught up on PEC updates!
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 rounded-2xl border transition-colors ${
                  n.read
                    ? 'bg-[var(--cc-bg-subtle)] border-[var(--cc-border)] opacity-80'
                    : 'bg-accent-500/10 border-accent-500/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 shrink-0">{iconFor(n.type)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold text-sm text-[var(--cc-text)] truncate">
                        {n.title}
                      </h4>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-accent-500 shrink-0" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--cc-text-secondary)] leading-relaxed">
                      {n.message}
                    </p>
                    <div className="mt-2 flex items-center gap-2 text-[10px] text-[var(--cc-text-muted)]">
                      <span className="px-2 py-0.5 rounded-full bg-[var(--cc-surface)] border border-[var(--cc-border)] font-semibold">
                        {n.branch === 'ALL' ? 'All Branches' : `${n.branch} Sem ${n.semester}${n.section !== 'ALL' ? n.section : ''}`}
                      </span>
                      <span>
                        {new Date(n.createdAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
