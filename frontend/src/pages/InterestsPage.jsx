import React, { useState } from 'react';
import {
  Check,
  Code2,
  Cpu,
  Heart,
  Palette,
  Rocket,
  Save,
  Sparkles,
  Trophy,
  Theater,
} from 'lucide-react';
import AnnouncementCard from '../components/AnnouncementCard';
import { ALL_BRANCHES, INTEREST_OPTIONS } from '../data/campusLocations';
import { useAuth } from '../context/AuthContext';

const ICONS = {
  Coding: Code2,
  Robotics: Cpu,
  Sports: Trophy,
  Entrepreneurship: Rocket,
  'Cultural activities': Theater,
  Design: Palette,
};

export default function InterestsPage({ announcements, onSelectAnnouncement }) {
  const { user, updateProfile } = useAuth();
  const [selected, setSelected] = useState(user?.interests || ['Coding', 'Robotics']);
  const [branch, setBranch] = useState(user?.branch || 'CSE');
  const [semester, setSemester] = useState(String(user?.semester || 4));
  const [section, setSection] = useState(user?.section || 'A');
  const [saving, setSaving] = useState(false);

  const toggleInterest = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({
        branch,
        semester: Number(semester),
        section,
        interests: selected,
      });
    } finally {
      setSaving(false);
    }
  };

  const previewFeed = announcements.filter(
    (a) => a.type === 'extracurricular' && (selected.length === 0 || selected.includes(a.interest))
  );

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.16em] text-accent-500">
            Personalization Engine
          </div>
          <h1 className="font-display font-extrabold text-3xl text-[var(--cc-text)] mt-1 flex items-center gap-2">
            <Heart className="w-7 h-7 text-accent-500" /> My Interests & Academic Profile
          </h1>
          <p className="text-sm text-[var(--cc-text-secondary)] mt-1">
            Tailor your Home Dashboard feed and smart academic notifications to your exact branch & passions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="cc-btn-orange px-6 py-3 rounded-xl font-bold text-sm inline-flex items-center gap-2 self-start md:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
        </button>
      </div>

      {/* Academic Scope Card */}
      <div className="cc-card-static rounded-2xl p-6">
        <h2 className="font-display font-bold text-lg text-[var(--cc-text)] mb-4">
          Academic Alert Scope (Branch · Semester · Section)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--cc-text-muted)] mb-1.5">
              Branch
            </label>
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="cc-input w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold"
            >
              {ALL_BRANCHES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--cc-text-muted)] mb-1.5">
              Semester
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="cc-input w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold"
            >
              {['1', '2', '3', '4', '5', '6', '7', '8'].map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--cc-text-muted)] mb-1.5">
              Section
            </label>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="cc-input w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold"
            >
              {['A', 'B', 'C'].map((s) => (
                <option key={s} value={s}>
                  Section {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Interest Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {INTEREST_OPTIONS.map((opt) => {
          const Icon = ICONS[opt.id] || Sparkles;
          const active = selected.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggleInterest(opt.id)}
              className={`p-5 rounded-2xl border-2 text-left transition-all relative ${
                active
                  ? 'bg-accent-500/12 border-accent-500 shadow-lg'
                  : 'cc-card border-[var(--cc-border)]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                    active ? 'bg-accent-500 text-white' : 'bg-[var(--cc-bg-subtle)] text-accent-500'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors ${
                    active
                      ? 'bg-accent-500 border-accent-500 text-white'
                      : 'border-[var(--cc-border-strong)]'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" />}
                </div>
              </div>
              <h3 className="font-display font-bold text-lg text-[var(--cc-text)] mt-4">
                {opt.label}
              </h3>
              <p className="text-xs text-[var(--cc-text-secondary)] mt-1">{opt.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Live Preview */}
      <section>
        <h2 className="font-display font-bold text-xl text-[var(--cc-text)] flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-accent-500" />
          Live Filtered Feed Preview ({previewFeed.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {previewFeed.map((item) => (
            <AnnouncementCard
              key={item.id}
              item={item}
              onOpen={onSelectAnnouncement}
              isPersonalized
            />
          ))}
        </div>
      </section>
    </div>
  );
}
