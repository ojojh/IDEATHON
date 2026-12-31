import React from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarClock,
  Flame,
  Megaphone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import HeroCarousel from '../components/HeroCarousel';
import AnnouncementCard from '../components/AnnouncementCard';
import { useAuth } from '../context/AuthContext';

export default function HomeDashboard({
  announcements,
  schedules,
  onSelectAnnouncement,
  onNavigate,
}) {
  const { user, unreadCount, isAdmin } = useAuth();
  const userInterests = user?.interests || [];

  const academicAlerts = announcements
    .filter((a) => a.type === 'academic')
    .slice(0, 4);

  const personalizedFeed = announcements.filter(
    (a) =>
      a.type === 'extracurricular' &&
      (userInterests.length === 0 || userInterests.includes(a.interest))
  );

  const trendingCompetitions = announcements
    .filter((a) => a.trending && a.type === 'extracurricular')
    .slice(0, 3);

  const upcomingDeadlines = announcements
    .filter((a) => a.deadline)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 4);

  const todayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
    new Date().getDay()
  ];
  const effectiveDay = todayName === 'Saturday' || todayName === 'Sunday' ? 'Monday' : todayName;
  const todaysClasses = schedules.filter(
    (s) =>
      s.branch === (user?.branch || 'CSE') &&
      s.day.toLowerCase() === effectiveDay.toLowerCase()
  );

  const stats = [
    {
      label: 'Verified Notices',
      value: announcements.length,
      icon: Megaphone,
      sub: 'Official PEC updates',
      action: () => onNavigate('explore'),
    },
    {
      label: 'Academic Alerts',
      value: academicAlerts.length,
      icon: Bell,
      sub: `${unreadCount} unread for you`,
      action: () => onNavigate('academics'),
    },
    {
      label: `${effectiveDay}'s Classes`,
      value: todaysClasses.length,
      icon: BookOpen,
      sub: `${user?.branch || 'CSE'} Sem ${user?.semester || 4}${user?.section || 'A'}`,
      action: () => onNavigate('academics'),
    },
    {
      label: 'Matched For You',
      value: personalizedFeed.length,
      icon: Sparkles,
      sub: `${userInterests.length} interests selected`,
      action: () => onNavigate('interests'),
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Animated 6-Location PEC Chandigarh Hero Slideshow */}
      <HeroCarousel
        heightClass="h-[340px] sm:h-[390px]"
        overlayTitle={`Welcome back, ${user?.name?.split(' ')[0] || 'Student'}!`}
        overlaySubtitle="Your unified PEC Chandigarh command center — class schedules, verified academic alerts, clubs, hackathons & campus deadlines."
      >
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('academics')}
            className="cc-btn-orange px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" /> View My Timetable
          </button>
          {isAdmin ? (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/25 backdrop-blur transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-accent-400" /> Open Admin Panel
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('interests')}
              className="px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/25 backdrop-blur transition-colors"
            >
              <Sparkles className="w-4 h-4 text-accent-400" /> Personalize Interests
            </button>
          )}
        </div>
      </HeroCarousel>

      {/* Quick Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((st) => {
          const Icon = st.icon;
          return (
            <button
              key={st.label}
              type="button"
              onClick={st.action}
              className="cc-card p-5 rounded-2xl text-left flex items-start justify-between gap-3 group"
            >
              <div>
                <div className="text-xs font-semibold text-[var(--cc-text-muted)] uppercase tracking-wider">
                  {st.label}
                </div>
                <div className="mt-1 font-display font-extrabold text-3xl text-[var(--cc-text)]">
                  {st.value}
                </div>
                <div className="mt-1 text-xs text-accent-600 dark:text-accent-400 font-semibold">
                  {st.sub}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-accent-500/15 text-accent-500 flex items-center justify-center shrink-0 group-hover:bg-accent-500 group-hover:text-white transition-colors">
                <Icon className="w-5 h-5" />
              </div>
            </button>
          );
        })}
      </section>

      {/* Personalized Feed + Right Deadlines Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-6">
          {/* Personalized Campus Feed */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--cc-text)] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-accent-500" /> Personalized Campus Feed
                </h2>
                <p className="text-xs text-[var(--cc-text-muted)] mt-0.5">
                  Curated around your interests:{' '}
                  <span className="text-accent-600 dark:text-accent-400 font-semibold">
                    {userInterests.length ? userInterests.join(', ') : 'All Campus Categories'}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('interests')}
                className="text-xs font-bold text-accent-600 dark:text-accent-400 inline-flex items-center gap-1 hover:underline"
              >
                Edit Interests <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(personalizedFeed.length ? personalizedFeed : announcements.slice(0, 4))
                .slice(0, 4)
                .map((item) => (
                  <AnnouncementCard
                    key={item.id}
                    item={item}
                    onOpen={onSelectAnnouncement}
                    isPersonalized={userInterests.includes(item.interest)}
                  />
                ))}
            </div>
          </section>

          {/* Trending Competitions */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-xl text-[var(--cc-text)] flex items-center gap-2">
                <Flame className="w-5 h-5 text-accent-500" /> Trending Competitions & Events
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="text-xs font-bold text-accent-600 dark:text-accent-400 inline-flex items-center gap-1 hover:underline"
              >
                Explore All <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {trendingCompetitions.map((item) => (
                <AnnouncementCard key={item.id} item={item} onOpen={onSelectAnnouncement} />
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar: Important Academic Notifications & Deadlines */}
        <aside className="xl:col-span-4 space-y-6">
          <div className="cc-card-static rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-[var(--cc-text)] flex items-center gap-2">
                <Bell className="w-4 h-4 text-accent-500" /> Academic Alerts
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="text-xs font-bold text-accent-600 dark:text-accent-400 hover:underline"
              >
                View all
              </button>
            </div>
            <div className="space-y-3">
              {academicAlerts.map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => onSelectAnnouncement(alert)}
                  className="w-full text-left p-3.5 rounded-xl bg-[var(--cc-bg-subtle)] hover:bg-[var(--cc-surface-hover)] border border-[var(--cc-border)] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-accent-500/15 text-accent-700 dark:text-accent-300">
                      {alert.academicTag || 'Academic'}
                    </span>
                    <span className="text-[10px] text-[var(--cc-text-muted)]">
                      {alert.targetBranches?.join(', ')}
                    </span>
                  </div>
                  <div className="font-semibold text-sm text-[var(--cc-text)] line-clamp-1">
                    {alert.title}
                  </div>
                  <div className="text-xs text-[var(--cc-text-secondary)] line-clamp-2 mt-1">
                    {alert.summary}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="cc-card-static rounded-2xl p-5">
            <h3 className="font-display font-bold text-lg text-[var(--cc-text)] flex items-center gap-2 mb-4">
              <CalendarClock className="w-4 h-4 text-accent-500" /> Upcoming Deadlines
            </h3>
            <div className="space-y-3">
              {upcomingDeadlines.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onSelectAnnouncement(d)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-[var(--cc-border)] hover:border-accent-500/60 bg-[var(--cc-bg-subtle)] transition-colors text-left"
                >
                  <div className="w-12 h-12 rounded-xl bg-accent-500 text-white flex flex-col items-center justify-center shrink-0 font-display leading-none shadow-sm">
                    <span className="text-[10px] uppercase opacity-90">
                      {new Date(d.deadline).toLocaleString('en', { month: 'short' })}
                    </span>
                    <span className="text-lg font-extrabold">
                      {new Date(d.deadline).getDate()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--cc-text)] truncate">
                      {d.title}
                    </div>
                    <div className="text-xs text-[var(--cc-text-muted)] truncate">
                      {d.category} · {d.venue}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
