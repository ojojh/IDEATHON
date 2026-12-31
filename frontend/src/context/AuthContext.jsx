import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'orange') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3800);
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!getStoredToken()) return;
    try {
      const { notifications: items } = await api.getNotifications();
      setNotifications(items || []);
    } catch {
      // silent refresh failure
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    async function restore() {
      const token = getStoredToken();
      if (!token) {
        if (mounted) setLoading(false);
        return;
      }
      try {
        const { user: me } = await api.me();
        if (mounted) {
          setUser(me);
          await refreshNotifications();
        }
      } catch {
        setStoredToken('');
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    restore();
    return () => {
      mounted = false;
    };
  }, [refreshNotifications]);

  const login = async ({ email, password, portal = 'student' }) => {
    const res = await api.login({ email, password, portal });
    setStoredToken(res.token);
    setUser(res.user);
    await refreshNotifications();
    showToast(`Welcome back, ${res.user.name}!`, 'orange');
    return res.user;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    setStoredToken(res.token);
    setUser(res.user);
    await refreshNotifications();
    showToast(res.message || 'Account created!', 'orange');
    return res.user;
  };

  const logout = () => {
    setStoredToken('');
    setUser(null);
    setNotifications([]);
    showToast('Signed out of CampusConnect.', 'info');
  };

  const updateProfile = async (payload) => {
    const res = await api.updateProfile(payload);
    setUser(res.user);
    await refreshNotifications();
    showToast('Preferences saved & campus feed updated!', 'orange');
    return res.user;
  };

  const markAllRead = async () => {
    try {
      await api.markNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // ignore
    }
  };

  const isAdmin = Boolean(user && ['creator', 'teacher', 'cr'].includes(user.role));
  const isCreatorOrTeacher = Boolean(user && ['creator', 'teacher'].includes(user.role));
  const isCreator = Boolean(user && user.role === 'creator');
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        isCreatorOrTeacher,
        isCreator,
        notifications,
        unreadCount,
        toast,
        showToast,
        login,
        register,
        logout,
        updateProfile,
        refreshNotifications,
        markAllRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
