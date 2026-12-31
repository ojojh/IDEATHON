import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Clock,
  Filter,
  MapPin,
  User,
} from 'lucide-react';
import AnnouncementCard from '../components/AnnouncementCard';
import { ACADEMIC_TAGS, ALL_BRANCHES, DAYS_OF_WEEK } from '../data/campusLocations';
import { useAuth } from '../context/AuthContext';

export default function AcademicsPage({
  schedules,
  announcements,
  onSelectAnnouncement,
}) {
  const { user } = useAuth();
  const [subTab, setSubTab] = useState('today'); // 'today' | 'weekly' | 'announcements'
  const [selectedBranch, setSelectedBranch] = useState(user?.branch || 'CSE');
  const [selectedSemester, setSelectedSemester] = useState(String(user?.semester || 4));
  const [selectedSection, setSelectedSection] = useState(user?.section || 'A');
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [academicFilter, setAcademicFilter] = useState('All');

  const branchSchedules = useMemo(() => {
    return schedules.filter(
      (s) =>
        s.branch.toUpperCase() === selectedBranch.toUpperCase() &&
        (!selectedSemester || String(s.semester) === String(selectedSemester)) &&
        (!selectedSection || s.section.toUpperCase() === selectedSection.toUpperCase())
    );
  }, [schedules, selectedBranch, selectedSemester, selectedSection]);

  const fallbackBranchSchedules = branchSchedules.length
    ? branchSchedules
    : schedules.filter((s) => s.branch.toUpperCase() === selectedBranch.toUpperCase());

  const dayClasses = fallbackBranchSchedules
    .filter((s) => s.day === selectedDay)
    .sort((a, b) => a.time.localeCompare(b.time));

  const academicAnnouncements = useMemo(() => {
    return announcements.filter((a) => {
      if (a.type !== 'academic') return false;
      if (academicFilter !== 'All' && a.academicTag !== academicFilter) return false;
      return true;
    });
  }, [announcements, academicFilter]);

  const statusBadge = (status) => {
    switch (status) {
      case 'Cancelled':
        return 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/40';
      case 'Room Changed':
      case 'Rescheduled':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40';
      case 'Extra Class':
      case 'Substitution':
        return 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/40';
      default:
        // Orange replaces green for Scheduled / Active!
        return 'bg-accent-500/15 text-accent-700 dark:text-accent-300 border-accent-500/40';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.16em] text-accent-500">
            My Academics · PEC Chandigarh
          </div>
          <h1 className="font-display font-extrabold text-3xl text-[var(--cc-text)] mt-1">
            Timetable & Academic Alerts
          </h1>
          <p className="text-sm text-[var(--cc-text-secondary)] mt-1">
            Daily & weekly lecture schedules, labs, room changes, cancellations, and assignment deadlines.
          </p>
        </div>

        {/* Branch / Sem / Section Picker */}
        <div className="flex flex-wrap items-center gap-2 cc-card-static p-2 rounded-2xl">
          <Filter className="w-4 h-4 text-accent-500 ml-1" />
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="cc-input rounded-xl px-3 py-1.5 text-xs font-bold"
          >
            {ALL_BRANCHES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="cc-input rounded-xl px-3 py-1.5 text-xs font-bold"
          >
            {['1', '2', '3', '4', '5', '6', '7', '8'].map((s) => (
              <option key={s} value={s}>
                Sem {s}
              </option>
            ))}
          </select>
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="cc-input rounded-xl px-3 py-1.5 text-xs font-bold"
          >
            {['A', 'B', 'C'].map((s) => (
              <option key={s} value={s}>
                Sec {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'today', label: "C. Today's / Daily Schedule" },
          { id: 'weekly', label: 'A. Weekly Timetable' },
          { id: 'announcements', label: `B. Academic Announcements (${academicAnnouncements.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all border ${
              subTab === tab.id
                ? 'bg-accent-500 text-white border-accent-400 shadow-md'
                : 'bg-[var(--cc-bg-subtle)] text-[var(--cc-text-secondary)] border-[var(--cc-border)] hover:border-accent-500/50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TODAY / DAILY SCHEDULE */}
      {subTab === 'today' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {DAYS_OF_WEEK.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border ${
                  selectedDay === day
                    ? 'bg-royal-800 dark:bg-white text-white dark:text-royal-900 border-transparent shadow'
                    : 'bg-[var(--cc-surface)] text-[var(--cc-text-secondary)] border-[var(--cc-border)] hover:border-accent-500'
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          {dayClasses.length === 0 ? (
            <div className="cc-card-static rounded-2xl p-10 text-center">
              <Calendar className="w-10 h-10 text-accent-500 mx-auto mb-3 opacity-80" />
              <h3 className="font-display font-bold text-lg text-[var(--cc-text)]">
                No classes seeded for {selectedBranch} · {selectedDay}
              </h3>
              <p className="text-sm text-[var(--cc-text-muted)] mt-1">
                Try switching to CSE, ECE, or ME (Sem 4), or add slots from the Admin Dashboard.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dayClasses.map((slot) => (
                <div
                  key={slot.id}
                  className={`cc-card rounded-2xl p-5 border-l-4 ${
                    slot.status === 'Cancelled'
                      ? 'border-l-rose-500'
                      : slot.status === 'Room Changed' || slot.status === 'Rescheduled'
                      ? 'border-l-amber-500'
                      : 'border-l-accent-500'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-accent-600 dark:text-accent-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{slot.time}</span>
                      <span className="text-[var(--cc-text-muted)]">· {slot.kind}</span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusBadge(
                        slot.status
                      )}`}
                    >
                      {slot.status}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-[var(--cc-text)]">
                    {slot.subject}
                  </h3>
                  {slot.code && (
                    <span className="text-xs font-semibold text-[var(--cc-text-muted)]">
                      Course Code: {slot.code}
                    </span>
                  )}

                  <div className="mt-3 pt-3 border-t border-[var(--cc-border)] flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--cc-text-secondary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-accent-500" /> {slot.faculty}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--cc-text)]">
                      <MapPin className="w-3.5 h-3.5 text-accent-500" /> {slot.room}
                    </span>
                  </div>

                  {slot.note && (
                    <div className="mt-3 p-2.5 rounded-xl bg-accent-500/10 border border-accent-500/30 text-xs text-[var(--cc-text)] flex items-center gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-accent-500 shrink-0" />
                      <span>{slot.note}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* WEEKLY TIMETABLE */}
      {subTab === 'weekly' && (
        <div className="cc-card-static rounded-2xl overflow-hidden">
          <div className="overflow-x-auto cc-scrollbar">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-[var(--cc-bg-subtle)] border-b border-[var(--cc-border)]">
                  {DAYS_OF_WEEK.map((day) => (
                    <th
                      key={day}
                      className="p-4 text-xs font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400"
                    >
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="align-top divide-x divide-[var(--cc-border)]">
                  {DAYS_OF_WEEK.map((day) => {
                    const list = fallbackBranchSchedules
                      .filter((s) => s.day === day)
                      .sort((a, b) => a.time.localeCompare(b.time));
                    return (
                      <td key={day} className="p-3 space-y-2.5 w-1/5">
                        {list.length === 0 ? (
                          <div className="text-xs text-[var(--cc-text-muted)] text-center py-6">
                            —
                          </div>
                        ) : (
                          list.map((slot) => (
                            <div
                              key={slot.id}
                              className="p-3 rounded-xl bg-[var(--cc-bg-subtle)] border border-[var(--cc-border)] hover:border-accent-500 transition-colors"
                            >
                              <div className="text-[10px] font-bold text-accent-600 dark:text-accent-400">
                                {slot.time}
                              </div>
                              <div className="font-bold text-xs text-[var(--cc-text)] mt-1 leading-snug">
                                {slot.subject}
                              </div>
                              <div className="text-[11px] text-[var(--cc-text-muted)] mt-1">
                                {slot.faculty}
                              </div>
                              <div className="mt-2 flex items-center justify-between gap-1">
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--cc-surface)] border border-[var(--cc-border)] text-[var(--cc-text)]">
                                  {slot.room}
                                </span>
                                {slot.status !== 'Scheduled' && (
                                  <span
                                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${statusBadge(
                                      slot.status
                                    )}`}
                                  >
                                    {slot.status}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ACADEMIC ANNOUNCEMENTS */}
      {subTab === 'announcements' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {ACADEMIC_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setAcademicFilter(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  academicFilter === tag
                    ? 'bg-accent-500 text-white border-accent-400'
                    : 'bg-[var(--cc-surface)] text-[var(--cc-text-secondary)] border-[var(--cc-border)] hover:border-accent-500/50'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {academicAnnouncements.map((item) => (
              <AnnouncementCard key={item.id} item={item} onOpen={onSelectAnnouncement} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
