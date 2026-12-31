import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Compass,
  Heart,
  Home,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import PecLogo from './PecLogo';
import RoleBadge from './RoleBadge';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ activePage, setActivePage, onOpenNotifications }) {
  const { isDark, toggleTheme } = useTheme();
  const { user, isAdmin, unreadCount, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'academics', label: 'My Academics', icon: BookOpen },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'interests', label: 'My Interests', icon: Heart },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin Panel', icon: ShieldCheck }] : []),
  ];

  const handleNav = (id) => {
    setActivePage(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 cc-glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-3 text-left shrink-0"
        >
          <PecLogo size={40} />
          <div className="leading-tight">
            <div className="font-display font-extrabold text-lg text-[var(--cc-text)] tracking-tight">
              Campus<span className="text-accent-500">Connect</span>
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--cc-text-muted)]">
              PEC Chandigarh
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 bg-[var(--cc-bg-subtle)] p-1 rounded-2xl border border-[var(--cc-border)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? 'bg-accent-500 text-white shadow-md'
                    : 'text-[var(--cc-text-secondary)] hover:text-[var(--cc-text)] hover:bg-[var(--cc-surface-hover)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Light / Dark Mode Switch (White <-> Royal Blue) */}
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode (White)' : 'Switch to Dark Mode (Royal Blue)'}
            className="w-9 h-9 rounded-xl border border-[var(--cc-border)] bg-[var(--cc-bg-subtle)] hover:border-accent-500 text-[var(--cc-text)] flex items-center justify-center transition-all"
          >
            {isDark ? <Sun className="w-4 h-4 text-accent-400" /> : <Moon className="w-4 h-4 text-royal-800" />}
          </button>

          {/* Notifications Bell */}
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Open academic notifications"
            className="relative w-9 h-9 rounded-xl border border-[var(--cc-border)] bg-[var(--cc-bg-subtle)] hover:border-accent-500 text-[var(--cc-text)] flex items-center justify-center transition-all"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-accent-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
                {unreadCount}
              </span>
            )}
          </button>

          {/* User Chip */}
          <div className="hidden md:flex items-center gap-2 pl-2 border-l border-[var(--cc-border)]">
            <div className="text-right leading-tight">
              <div className="text-xs font-bold text-[var(--cc-text)] max-w-[130px] truncate">
                {user?.name}
              </div>
              <div className="mt-0.5">
                <RoleBadge
                  role={user?.role || 'student'}
                  label={
                    user?.role === 'creator'
                      ? 'Creator'
                      : user?.role === 'teacher'
                      ? 'Faculty'
                      : user?.role === 'cr'
                      ? `CR · ${user.branch}`
                      : `${user?.branch || 'PEC'}`
                  }
                  compact
                />
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Log out"
              className="w-9 h-9 rounded-xl border border-[var(--cc-border)] hover:border-rose-500 hover:text-rose-500 text-[var(--cc-text-muted)] flex items-center justify-center transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            className="lg:hidden w-9 h-9 rounded-xl border border-[var(--cc-border)] bg-[var(--cc-bg-subtle)] flex items-center justify-center text-[var(--cc-text)]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--cc-border)] bg-[var(--cc-bg)] px-4 py-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold ${
                  active ? 'bg-accent-500 text-white' : 'text-[var(--cc-text-secondary)] hover:bg-[var(--cc-surface-hover)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 mt-2 border-t border-[var(--cc-border)] flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-[var(--cc-text)]">{user?.name}</div>
              <div className="text-[11px] text-[var(--cc-text-muted)]">{user?.email}</div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border border-rose-500/40 text-rose-500 hover:bg-rose-500/10"
            >
              Sign out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
