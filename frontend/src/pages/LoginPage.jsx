import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Crown,
  GraduationCap,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import PecLogo from '../components/PecLogo';
import HeroCarousel from '../components/HeroCarousel';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ALL_BRANCHES } from '../data/campusLocations';

export default function LoginPage({ onSuccess }) {
  const { login, register } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  // Distinct portal tabs: 'student' vs 'teacher' (Faculty / Creator / Authorized CR)
  const [portal, setPortal] = useState('student');
  const [mode, setMode] = useState('login'); // 'login' | 'signup' (student only)

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [branch, setBranch] = useState('CSE');
  const [semester, setSemester] = useState('4');
  const [section, setSection] = useState('A');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handlePortalSwitch = (next) => {
    setPortal(next);
    setMode('login');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      let loggedInUser;
      if (portal === 'student' && mode === 'signup') {
        loggedInUser = await register({
          name,
          email,
          password,
          branch,
          semester: Number(semester),
          section,
        });
      } else {
        loggedInUser = await login({ email, password, portal });
      }
      if (onSuccess) onSuccess(loggedInUser);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoPortal, demoEmail, demoPassword) => {
    setPortal(demoPortal);
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[var(--cc-bg)] flex flex-col">
      {/* Top Bar */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <PecLogo size={46} />
          <div className="leading-tight">
            <div className="font-display font-extrabold text-xl text-[var(--cc-text)]">
              Campus<span className="text-accent-500">Connect</span>
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--cc-text-muted)]">
              Punjab Engineering College · Chandigarh
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--cc-border)] bg-[var(--cc-bg-subtle)] hover:border-accent-500 text-xs font-semibold text-[var(--cc-text)] transition-all"
        >
          {isDark ? (
            <>
              <Sun className="w-4 h-4 text-accent-400" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-royal-800" />
              <span>Royal Blue Dark</span>
            </>
          )}
        </button>
      </header>

      {/* Main Split Layout */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 pb-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Animated 6-Landmark PEC Chandigarh Hero Slideshow */}
          <div className="lg:col-span-7 flex flex-col">
            <HeroCarousel
              heightClass="h-[340px] sm:h-[430px] lg:h-full min-h-[500px]"
              overlayTitle="One Place for Every PEC Update."
              overlaySubtitle="Timetables, room changes, club fests, competitions, hackathons & verified department notices — built exclusively for PEC Chandigarh."
            >
              <div className="flex flex-wrap gap-2 text-xs text-white/90 font-semibold">
                <span className="px-3 py-1 rounded-full bg-white/12 border border-white/20 backdrop-blur">
                  Centenary Hall · Centenary Gate · Auditorium
                </span>
                <span className="px-3 py-1 rounded-full bg-white/12 border border-white/20 backdrop-blur">
                  Central Library · DSA Office · PEC Market
                </span>
              </div>
            </HeroCarousel>
          </div>

          {/* Right: Integrated Dual Login Card (Student vs Teacher/Admin) */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="cc-card-static rounded-3xl p-6 sm:p-8">
              {/* PEC Logo Header inside Login */}
              <div className="flex flex-col items-center text-center mb-6">
                <PecLogo size={68} className="mb-3" />
                <h2 className="font-display font-bold text-2xl text-[var(--cc-text)]">
                  Sign in to CampusConnect
                </h2>
                <p className="text-xs text-[var(--cc-text-muted)] mt-1">
                  Official <span className="text-accent-500 font-semibold">@pec.edu.in</span> portal · Unity and Discipline
                </p>
              </div>

              {/* DISTINCT Student vs Teacher/Faculty Login Switcher */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[var(--cc-bg-subtle)] border border-[var(--cc-border)] mb-5">
                <button
                  type="button"
                  onClick={() => handlePortalSwitch('student')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    portal === 'student'
                      ? 'bg-accent-500 text-white shadow-md'
                      : 'text-[var(--cc-text-secondary)] hover:text-[var(--cc-text)]'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Student Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePortalSwitch('teacher')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    portal === 'teacher'
                      ? 'bg-royal-800 dark:bg-royal-600 text-white shadow-md ring-1 ring-accent-400/50'
                      : 'text-[var(--cc-text-secondary)] hover:text-[var(--cc-text)]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Teacher / Admin</span>
                </button>
              </div>

              {/* Portal Explanation Notice */}
              {portal === 'teacher' ? (
                <div className="mb-4 p-3 rounded-xl bg-accent-500/10 border border-accent-500/35 text-xs text-[var(--cc-text-secondary)] leading-relaxed">
                  <strong className="text-accent-600 dark:text-accent-400">Restricted Portal:</strong>{' '}
                  For verified <strong>Faculty</strong>, the <strong>Website Creator</strong>, and{' '}
                  <strong>Authorized Branch CRs</strong>. Regular student IDs containing branch
                  codes are automatically blocked.
                </div>
              ) : (
                <div className="flex items-center justify-center gap-4 mb-4 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className={`pb-1 border-b-2 transition-colors ${
                      mode === 'login'
                        ? 'border-accent-500 text-accent-600 dark:text-accent-400'
                        : 'border-transparent text-[var(--cc-text-muted)]'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setError('');
                    }}
                    className={`pb-1 border-b-2 transition-colors ${
                      mode === 'signup'
                        ? 'border-accent-500 text-accent-600 dark:text-accent-400'
                        : 'border-transparent text-[var(--cc-text-muted)]'
                    }`}
                  >
                    Create Student Account
                  </button>
                </div>
              )}

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/12 border border-rose-500/40 text-rose-600 dark:text-rose-300 text-xs flex items-start gap-2 leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {portal === 'student' && mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-semibold text-[var(--cc-text-secondary)] mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[var(--cc-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Rohan Verma"
                        className="cc-input w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[var(--cc-text-secondary)] mb-1">
                    {portal === 'teacher' ? 'Faculty / Creator / CR Email ID' : 'PEC Student Email ID'}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[var(--cc-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={
                        portal === 'teacher'
                          ? 'dr.sharma.cse@pec.edu.in'
                          : 'name.bt24cse@pec.edu.in'
                      }
                      className="cc-input w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--cc-text-secondary)] mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[var(--cc-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="cc-input w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                    />
                  </div>
                </div>

                {portal === 'student' && mode === 'signup' && (
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--cc-text-secondary)] mb-1">
                        Branch
                      </label>
                      <select
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        className="cc-input w-full rounded-xl px-2.5 py-2 text-xs font-semibold"
                      >
                        {ALL_BRANCHES.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--cc-text-secondary)] mb-1">
                        Semester
                      </label>
                      <select
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        className="cc-input w-full rounded-xl px-2.5 py-2 text-xs font-semibold"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                          <option key={s} value={s}>
                            Sem {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--cc-text-secondary)] mb-1">
                        Section
                      </label>
                      <select
                        value={section}
                        onChange={(e) => setSection(e.target.value)}
                        className="cc-input w-full rounded-xl px-2.5 py-2 text-xs font-semibold"
                      >
                        {['A', 'B', 'C'].map((s) => (
                          <option key={s} value={s}>
                            Sec {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="cc-btn-orange w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
                >
                  <span>
                    {submitting
                      ? 'Authenticating...'
                      : portal === 'teacher'
                      ? 'Enter Faculty / Admin Portal'
                      : mode === 'signup'
                      ? 'Create Student Account'
                      : 'Sign In as Student'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Quick Ideathon Demo Account Buttons */}
              <div className="mt-6 pt-4 border-t border-[var(--cc-border)]">
                <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--cc-text-muted)] text-center mb-2.5">
                  Quick Demo Autofill (Ideathon Prototype)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo('student', 'priya.bt24ece@pec.edu.in', 'Student@PEC2026')}
                    className="p-2 rounded-xl text-[11px] font-semibold border border-[var(--cc-border)] bg-[var(--cc-bg-subtle)] hover:border-accent-500 text-[var(--cc-text)] transition-colors text-left"
                  >
                    <div className="flex items-center gap-1 text-accent-500 font-bold">
                      <GraduationCap className="w-3 h-3" /> Student (ECE)
                    </div>
                    <div className="text-[10px] text-[var(--cc-text-muted)] truncate">
                      priya.bt24ece@pec.edu.in
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('teacher', 'arjun.bt24cse@pec.edu.in', 'Student@PEC2026')}
                    className="p-2 rounded-xl text-[11px] font-semibold border border-[var(--cc-border)] bg-[var(--cc-bg-subtle)] hover:border-accent-500 text-[var(--cc-text)] transition-colors text-left"
                  >
                    <div className="flex items-center gap-1 text-amber-500 font-bold">
                      <ShieldCheck className="w-3 h-3" /> Authorized CR
                    </div>
                    <div className="text-[10px] text-[var(--cc-text-muted)] truncate">
                      arjun.bt24cse@pec.edu.in
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('teacher', 'dr.sharma.cse@pec.edu.in', 'Faculty@PEC2026')}
                    className="p-2 rounded-xl text-[11px] font-semibold border border-[var(--cc-border)] bg-[var(--cc-bg-subtle)] hover:border-accent-500 text-[var(--cc-text)] transition-colors text-left"
                  >
                    <div className="flex items-center gap-1 text-accent-500 font-bold">
                      <ShieldCheck className="w-3 h-3" /> Faculty (CSE)
                    </div>
                    <div className="text-[10px] text-[var(--cc-text-muted)] truncate">
                      dr.sharma.cse@pec.edu.in
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('teacher', 'creator@pec.edu.in', 'Creator@PEC2026')}
                    className="p-2 rounded-xl text-[11px] font-semibold border border-accent-500/40 bg-accent-500/10 hover:bg-accent-500/20 text-[var(--cc-text)] transition-colors text-left"
                  >
                    <div className="flex items-center gap-1 text-accent-600 dark:text-accent-400 font-bold">
                      <Crown className="w-3 h-3" /> Creator (Admin)
                    </div>
                    <div className="text-[10px] text-[var(--cc-text-muted)] truncate">
                      creator@pec.edu.in
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
