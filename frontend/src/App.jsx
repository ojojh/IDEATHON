import React, { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCircle2, Info, XCircle } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { api } from './services/api';
import Navbar from './components/Navbar';
import NotificationDrawer from './components/NotificationDrawer';
import AnnouncementModal from './components/AnnouncementModal';
import LoginPage from './pages/LoginPage';
import HomeDashboard from './pages/HomeDashboard';
import AcademicsPage from './pages/AcademicsPage';
import ExplorePage from './pages/ExplorePage';
import InterestsPage from './pages/InterestsPage';
import AdminDashboard from './pages/AdminDashboard';

function CampusConnectApp() {
  const { user, loading, isAdmin, notifications, markAllRead, toast } = useAuth();
  const [activePage, setActivePage] = useState('home');
  const [announcements, setAnnouncements] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [annRes, schRes] = await Promise.all([api.getAnnouncements(), api.getSchedules()]);
      setAnnouncements(annRes.announcements || []);
      setSchedules(schRes.schedules || []);
    } catch (err) {
      console.error('Failed loading CampusConnect data:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Redirect non-admins if they ever land on admin page
  useEffect(() => {
    if (activePage === 'admin' && user && !isAdmin) {
      setActivePage('home');
    }
  }, [activePage, user, isAdmin]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--cc-bg)] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-accent-500/30 border-t-accent-500 animate-spin" />
        <p className="text-sm font-semibold text-[var(--cc-text-muted)]">
          Loading CampusConnect · PEC Chandigarh...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--cc-bg)] text-[var(--cc-text)] flex flex-col">
      {!user ? (
        <LoginPage
          onSuccess={(loggedIn) => {
            setActivePage(['creator', 'teacher', 'cr'].includes(loggedIn.role) ? 'admin' : 'home');
            loadData();
          }}
        />
      ) : (
        <>
          <Navbar
            activePage={activePage}
            setActivePage={setActivePage}
            onOpenNotifications={() => setNotifOpen(true)}
          />

          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {activePage === 'home' && (
              <HomeDashboard
                announcements={announcements}
                schedules={schedules}
                onSelectAnnouncement={setSelectedAnnouncement}
                onNavigate={setActivePage}
              />
            )}
            {activePage === 'academics' && (
              <AcademicsPage
                schedules={schedules}
                announcements={announcements}
                onSelectAnnouncement={setSelectedAnnouncement}
              />
            )}
            {activePage === 'explore' && (
              <ExplorePage
                announcements={announcements}
                onSelectAnnouncement={setSelectedAnnouncement}
              />
            )}
            {activePage === 'interests' && (
              <InterestsPage
                announcements={announcements}
                onSelectAnnouncement={setSelectedAnnouncement}
              />
            )}
            {activePage === 'admin' && isAdmin && (
              <AdminDashboard
                announcements={announcements}
                schedules={schedules}
                onDataChanged={loadData}
              />
            )}
          </main>

          <footer className="border-t border-[var(--cc-border)] py-5 px-4 text-center text-xs text-[var(--cc-text-muted)]">
            <span className="font-bold text-[var(--cc-text)]">CampusConnect</span> · Punjab
            Engineering College (Deemed to be University), Sector 12, Chandigarh · Unity and
            Discipline
          </footer>

          <AnnouncementModal
            item={selectedAnnouncement}
            onClose={() => setSelectedAnnouncement(null)}
          />

          <NotificationDrawer
            open={notifOpen}
            onClose={() => setNotifOpen(false)}
            notifications={notifications}
            onMarkAllRead={markAllRead}
          />
        </>
      )}

      {/* Global Toast Notification (Orange for success — NO GREEN) */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[60] max-w-sm px-4 py-3 rounded-2xl shadow-2xl border flex items-center gap-2.5 text-sm font-semibold animate-fade-in-up ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white border-rose-400'
              : toast.type === 'info'
              ? 'bg-royal-900 text-white border-royal-400/50'
              : 'bg-accent-500 text-white border-accent-300'
          }`}
        >
          {toast.type === 'error' ? (
            <XCircle className="w-4 h-4 shrink-0" />
          ) : toast.type === 'info' ? (
            <Info className="w-4 h-4 shrink-0" />
          ) : toast.type === 'orange' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <Bell className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CampusConnectApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
