import React, { useEffect, useState } from 'react';
import {
  CalendarPlus,
  Crown,
  Edit3,
  Image as ImageIcon,
  Megaphone,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RoleBadge from '../components/RoleBadge';
import {
  ACADEMIC_TAGS,
  ALL_BRANCHES,
  DAYS_OF_WEEK,
  EXPLORE_CATEGORIES,
  INTEREST_OPTIONS,
} from '../data/campusLocations';

const EMPTY_ANN = {
  title: '',
  summary: '',
  description: '',
  type: 'extracurricular',
  category: 'Competitions',
  interest: 'Robotics',
  academicTag: 'Classroom Change',
  venue: 'Centenary Hall, PEC',
  deadline: '',
  eventDate: '',
  registrationLink: '',
  posterUrl: '',
  targetBranches: 'ALL',
  targetSemester: 'ALL',
  targetSection: 'ALL',
  trending: false,
};

const EMPTY_SCH = {
  branch: 'CSE',
  semester: '4',
  section: 'A',
  day: 'Monday',
  time: '10:00 - 11:00',
  subject: '',
  code: '',
  faculty: '',
  room: 'NAB-204',
  kind: 'Lecture',
  status: 'Scheduled',
  note: '',
};

export default function AdminDashboard({
  announcements,
  schedules,
  onDataChanged,
}) {
  const { user, isCreator, isCreatorOrTeacher, showToast, refreshNotifications } = useAuth();
  const [tab, setTab] = useState('announcements'); // 'announcements' | 'schedules' | 'access'

  // Announcement form state
  const [annForm, setAnnForm] = useState(EMPTY_ANN);
  const [editingAnnId, setEditingAnnId] = useState(null);
  const [uploadingPoster, setUploadingPoster] = useState(false);

  // Schedule form state
  const [schForm, setSchForm] = useState(EMPTY_SCH);
  const [editingSchId, setEditingSchId] = useState(null);

  // Access control state (unlimited admins!)
  const [accessData, setAccessData] = useState({ teachers: [], crs: [], students: [], totalAdmins: 0 });
  const [crForm, setCrForm] = useState({ email: '', branch: 'CSE', semester: '4', section: 'A', note: '' });
  const [teacherForm, setTeacherForm] = useState({ name: '', email: '', branch: 'CSE', password: '' });

  const loadAccess = async () => {
    try {
      const data = await api.getAccessList();
      setAccessData(data);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  useEffect(() => {
    loadAccess();
  }, []);

  /* -------------------- POSTER UPLOAD -------------------- */
  const handlePosterFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPoster(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await api.uploadPoster({ filename: file.name, dataUrl: reader.result });
        setAnnForm((p) => ({ ...p, posterUrl: res.posterUrl }));
        showToast('Event poster uploaded!', 'orange');
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setUploadingPoster(false);
      }
    };
    reader.readAsDataURL(file);
  };

  /* -------------------- ANNOUNCEMENTS CRUD -------------------- */
  const submitAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...annForm,
        targetBranches:
          annForm.targetBranches === 'ALL' ? ['ALL'] : [annForm.targetBranches],
        category: annForm.type === 'academic' ? 'Academic' : annForm.category,
      };
      if (editingAnnId) {
        await api.updateAnnouncement(editingAnnId, payload);
        showToast('Announcement updated!', 'orange');
      } else {
        await api.createAnnouncement(payload);
        showToast('Verified announcement published & students notified!', 'orange');
      }
      setAnnForm(EMPTY_ANN);
      setEditingAnnId(null);
      await onDataChanged();
      await refreshNotifications();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const startEditAnn = (a) => {
    setEditingAnnId(a.id);
    setAnnForm({
      title: a.title || '',
      summary: a.summary || '',
      description: a.description || '',
      type: a.type || 'extracurricular',
      category: a.category || 'Events',
      interest: a.interest || 'Coding',
      academicTag: a.academicTag || 'Classroom Change',
      venue: a.venue || '',
      deadline: a.deadline || '',
      eventDate: a.eventDate || '',
      registrationLink: a.registrationLink || '',
      posterUrl: a.posterUrl || '',
      targetBranches: a.targetBranches?.[0] || 'ALL',
      targetSemester: a.targetSemester || 'ALL',
      targetSection: a.targetSection || 'ALL',
      trending: Boolean(a.trending),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteAnn = async (id) => {
    try {
      await api.deleteAnnouncement(id);
      showToast('Announcement deleted.', 'info');
      await onDataChanged();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  /* -------------------- SCHEDULES CRUD -------------------- */
  const submitSchedule = async (e) => {
    e.preventDefault();
    try {
      if (editingSchId) {
        await api.updateSchedule(editingSchId, schForm);
        showToast('Schedule updated & smart notification sent!', 'orange');
      } else {
        await api.createSchedule(schForm);
        showToast('Class slot added to timetable!', 'orange');
      }
      setSchForm(EMPTY_SCH);
      setEditingSchId(null);
      await onDataChanged();
      await refreshNotifications();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const quickStatusUpdate = async (slot, status, note) => {
    try {
      await api.updateSchedule(slot.id, { status, note });
      showToast(`${slot.subject} marked as ${status}. Students notified!`, 'orange');
      await onDataChanged();
      await refreshNotifications();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteSch = async (id) => {
    try {
      await api.deleteSchedule(id);
      showToast('Timetable slot removed.', 'info');
      await onDataChanged();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  /* -------------------- RBAC & CR ACCESS -------------------- */
  const handleGrantCr = async (e) => {
    e.preventDefault();
    try {
      const res = await api.grantCr(crForm);
      showToast(res.message, 'orange');
      setCrForm({ email: '', branch: 'CSE', semester: '4', section: 'A', note: '' });
      await loadAccess();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const quickGrantStudent = async (stu) => {
    try {
      const res = await api.grantCr({
        email: stu.email,
        branch: stu.branch,
        semester: stu.semester || 4,
        section: stu.section || 'A',
        note: `Authorized CR for ${stu.branch}`,
      });
      showToast(res.message, 'orange');
      await loadAccess();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRevokeCr = async (email) => {
    try {
      const res = await api.revokeCr(email);
      showToast(res.message, 'info');
      await loadAccess();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddTeacher = async (e) => {
    e.preventDefault();
    try {
      const res = await api.addTeacher(teacherForm);
      showToast(res.message, 'orange');
      setTeacherForm({ name: '', email: '', branch: 'CSE', password: '' });
      await loadAccess();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRemoveTeacher = async (id) => {
    try {
      const res = await api.removeTeacher(id);
      showToast(res.message, 'info');
      await loadAccess();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="cc-card-static rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-l-accent-500">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <RoleBadge role={user?.role} label={user?.badge} />
            <span className="text-xs font-semibold text-accent-600 dark:text-accent-400">
              Unlimited Administrators Active ({accessData.totalAdmins})
            </span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--cc-text)]">
            Admin Command Console
          </h1>
          <p className="text-xs sm:text-sm text-[var(--cc-text-secondary)] mt-1">
            Publish verified notices, upload event posters, update timetables & manage branch CR access.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'announcements', label: 'Announcements', icon: Megaphone },
            { id: 'schedules', label: 'Timetables', icon: CalendarPlus },
            { id: 'access', label: 'Admins & CR Access', icon: Users },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                  tab === t.id
                    ? 'bg-accent-500 text-white border-accent-400 shadow'
                    : 'bg-[var(--cc-bg-subtle)] text-[var(--cc-text-secondary)] border-[var(--cc-border)] hover:border-accent-500'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= TAB 1: ANNOUNCEMENTS CRUD ================= */}
      {tab === 'announcements' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <form
            onSubmit={submitAnnouncement}
            className="xl:col-span-5 cc-card-static rounded-2xl p-6 space-y-3.5 h-fit"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[var(--cc-text)]">
                {editingAnnId ? 'Edit Announcement' : 'Publish Verified Announcement'}
              </h2>
              {editingAnnId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAnnId(null);
                    setAnnForm(EMPTY_ANN);
                  }}
                  className="text-xs font-semibold text-rose-500 inline-flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {['extracurricular', 'academic'].map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setAnnForm((p) => ({ ...p, type: tp }))}
                  className={`py-2 rounded-xl text-xs font-bold border capitalize ${
                    annForm.type === tp
                      ? 'bg-accent-500 text-white border-accent-400'
                      : 'bg-[var(--cc-bg-subtle)] text-[var(--cc-text-secondary)] border-[var(--cc-border)]'
                  }`}
                >
                  {tp === 'academic' ? 'Academic Alert' : 'Club / Event'}
                </button>
              ))}
            </div>

            <input
              type="text"
              required
              placeholder="Announcement title"
              value={annForm.title}
              onChange={(e) => setAnnForm((p) => ({ ...p, title: e.target.value }))}
              className="cc-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
            <textarea
              required
              rows={2}
              placeholder="Short summary (shown on dashboard cards)"
              value={annForm.summary}
              onChange={(e) => setAnnForm((p) => ({ ...p, summary: e.target.value }))}
              className="cc-input w-full rounded-xl px-3.5 py-2 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Full details & instructions"
              value={annForm.description}
              onChange={(e) => setAnnForm((p) => ({ ...p, description: e.target.value }))}
              className="cc-input w-full rounded-xl px-3.5 py-2 text-sm"
            />

            <div className="grid grid-cols-2 gap-2.5">
              {annForm.type === 'academic' ? (
                <select
                  value={annForm.academicTag}
                  onChange={(e) => setAnnForm((p) => ({ ...p, academicTag: e.target.value }))}
                  className="cc-input rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  {ACADEMIC_TAGS.filter((t) => t !== 'All').map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={annForm.category}
                  onChange={(e) => setAnnForm((p) => ({ ...p, category: e.target.value }))}
                  className="cc-input rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  {EXPLORE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={annForm.interest}
                onChange={(e) => setAnnForm((p) => ({ ...p, interest: e.target.value }))}
                className="cc-input rounded-xl px-3 py-2 text-xs font-semibold"
              >
                {INTEREST_OPTIONS.map((i) => (
                  <option key={i.id} value={i.id}>
                    #{i.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <select
                value={annForm.targetBranches}
                onChange={(e) => setAnnForm((p) => ({ ...p, targetBranches: e.target.value }))}
                className="cc-input rounded-xl px-2.5 py-2 text-xs font-semibold"
              >
                <option value="ALL">All Branches</option>
                {ALL_BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <select
                value={annForm.targetSemester}
                onChange={(e) => setAnnForm((p) => ({ ...p, targetSemester: e.target.value }))}
                className="cc-input rounded-xl px-2.5 py-2 text-xs font-semibold"
              >
                <option value="ALL">All Sems</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>
                    Sem {s}
                  </option>
                ))}
              </select>
              <select
                value={annForm.targetSection}
                onChange={(e) => setAnnForm((p) => ({ ...p, targetSection: e.target.value }))}
                className="cc-input rounded-xl px-2.5 py-2 text-xs font-semibold"
              >
                <option value="ALL">All Secs</option>
                {['A', 'B', 'C'].map((s) => (
                  <option key={s} value={s}>
                    Sec {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Venue (e.g., Centenary Hall)"
                value={annForm.venue}
                onChange={(e) => setAnnForm((p) => ({ ...p, venue: e.target.value }))}
                className="cc-input rounded-xl px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={annForm.deadline}
                onChange={(e) => setAnnForm((p) => ({ ...p, deadline: e.target.value }))}
                className="cc-input rounded-xl px-3 py-2 text-xs"
              />
            </div>

            <input
              type="url"
              placeholder="Registration / submission link (optional)"
              value={annForm.registrationLink}
              onChange={(e) => setAnnForm((p) => ({ ...p, registrationLink: e.target.value }))}
              className="cc-input w-full rounded-xl px-3.5 py-2 text-xs"
            />

            {/* Poster upload */}
            <div className="p-3 rounded-xl border border-dashed border-[var(--cc-border-strong)] bg-[var(--cc-bg-subtle)] space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--cc-text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-accent-500" /> Event Poster (Upload or Preset)
                </span>
                {uploadingPoster && <span className="text-accent-500">Uploading...</span>}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handlePosterFile}
                className="text-xs text-[var(--cc-text-muted)] w-full"
              />
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Centenary Hall', url: '/images/centenary-hall.jpg' },
                  { label: 'Centenary Gate', url: '/images/centenary-gate.jpg' },
                  { label: 'Auditorium', url: '/images/pec-auditorium.jpg' },
                  { label: 'Library', url: '/images/pec-central-library.jpg' },
                  { label: 'DSA Office', url: '/images/pec-dsa-office.jpg' },
                  { label: 'PEC Market', url: '/images/pec-market.jpg' },
                ].map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setAnnForm((p) => ({ ...p, posterUrl: preset.url }))}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                      annForm.posterUrl === preset.url
                        ? 'bg-accent-500 text-white border-accent-400'
                        : 'border-[var(--cc-border)] text-[var(--cc-text-muted)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[var(--cc-text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={annForm.trending}
                onChange={(e) => setAnnForm((p) => ({ ...p, trending: e.target.checked }))}
                className="accent-orange-500 rounded"
              />
              Mark as Trending on Home Dashboard
            </label>

            <button
              type="submit"
              className="cc-btn-orange w-full py-2.5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              {editingAnnId ? 'Save Changes' : 'Publish Verified Announcement'}
            </button>
          </form>

          {/* Existing Announcements List */}
          <div className="xl:col-span-7 space-y-3">
            <h2 className="font-display font-bold text-lg text-[var(--cc-text)]">
              Published Announcements ({announcements.length})
            </h2>
            {announcements.map((a) => {
              const canEdit = isCreatorOrTeacher || a.authorId === user?.id;
              return (
                <div
                  key={a.id}
                  className="cc-card-static p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent-500/15 text-accent-700 dark:text-accent-300">
                        {a.academicTag || a.category}
                      </span>
                      <span className="text-[11px] text-[var(--cc-text-muted)]">
                        {a.targetBranches?.join(', ')} · by {a.authorName}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-[var(--cc-text)] truncate">{a.title}</h3>
                    <p className="text-xs text-[var(--cc-text-secondary)] truncate">{a.summary}</p>
                  </div>
                  {canEdit && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditAnn(a)}
                        className="p-2 rounded-xl border border-[var(--cc-border)] hover:border-accent-500 text-[var(--cc-text)]"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAnn(a.id)}
                        className="p-2 rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 2: TIMETABLES / SCHEDULES ================= */}
      {tab === 'schedules' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <form
            onSubmit={submitSchedule}
            className="xl:col-span-4 cc-card-static rounded-2xl p-6 space-y-3 h-fit"
          >
            <h2 className="font-display font-bold text-lg text-[var(--cc-text)]">
              {editingSchId ? 'Edit Class Slot' : 'Add Timetable Slot'}
            </h2>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={schForm.branch}
                onChange={(e) => setSchForm((p) => ({ ...p, branch: e.target.value }))}
                className="cc-input rounded-xl px-2 py-2 text-xs font-semibold"
              >
                {ALL_BRANCHES.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
              <select
                value={schForm.semester}
                onChange={(e) => setSchForm((p) => ({ ...p, semester: e.target.value }))}
                className="cc-input rounded-xl px-2 py-2 text-xs font-semibold"
              >
                {['1', '2', '3', '4', '5', '6', '7', '8'].map((s) => (
                  <option key={s} value={s}>Sem {s}</option>
                ))}
              </select>
              <select
                value={schForm.section}
                onChange={(e) => setSchForm((p) => ({ ...p, section: e.target.value }))}
                className="cc-input rounded-xl px-2 py-2 text-xs font-semibold"
              >
                {['A', 'B', 'C'].map((s) => (
                  <option key={s} value={s}>Sec {s}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={schForm.day}
                onChange={(e) => setSchForm((p) => ({ ...p, day: e.target.value }))}
                className="cc-input rounded-xl px-3 py-2 text-xs font-semibold"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="09:00 - 10:00"
                value={schForm.time}
                onChange={(e) => setSchForm((p) => ({ ...p, time: e.target.value }))}
                className="cc-input rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Subject name"
              value={schForm.subject}
              onChange={(e) => setSchForm((p) => ({ ...p, subject: e.target.value }))}
              className="cc-input w-full rounded-xl px-3.5 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Code (e.g. CS-204)"
                value={schForm.code}
                onChange={(e) => setSchForm((p) => ({ ...p, code: e.target.value }))}
                className="cc-input rounded-xl px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Room (e.g. NAB-204)"
                value={schForm.room}
                onChange={(e) => setSchForm((p) => ({ ...p, room: e.target.value }))}
                className="cc-input rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Faculty name"
              value={schForm.faculty}
              onChange={(e) => setSchForm((p) => ({ ...p, faculty: e.target.value }))}
              className="cc-input w-full rounded-xl px-3.5 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={schForm.kind}
                onChange={(e) => setSchForm((p) => ({ ...p, kind: e.target.value }))}
                className="cc-input rounded-xl px-3 py-2 text-xs font-semibold"
              >
                {['Lecture', 'Lab', 'Extra Class'].map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
              <select
                value={schForm.status}
                onChange={(e) => setSchForm((p) => ({ ...p, status: e.target.value }))}
                className="cc-input rounded-xl px-3 py-2 text-xs font-semibold"
              >
                {['Scheduled', 'Room Changed', 'Cancelled', 'Rescheduled', 'Substitution', 'Extra Class'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              placeholder="Note (e.g., Moved from L-102)"
              value={schForm.note}
              onChange={(e) => setSchForm((p) => ({ ...p, note: e.target.value }))}
              className="cc-input w-full rounded-xl px-3.5 py-2 text-xs"
            />
            <button type="submit" className="cc-btn-orange w-full py-2.5 rounded-xl font-bold text-sm">
              {editingSchId ? 'Update & Notify Students' : 'Save Slot'}
            </button>
          </form>

          <div className="xl:col-span-8 space-y-3">
            <h2 className="font-display font-bold text-lg text-[var(--cc-text)]">
              Live Schedule Slots ({schedules.length}) — Quick Actions Auto-Notify Students
            </h2>
            <div className="space-y-2.5 max-h-[650px] overflow-y-auto cc-scrollbar pr-1">
              {schedules.map((s) => (
                <div
                  key={s.id}
                  className="cc-card-static p-4 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-bold text-accent-600 dark:text-accent-400">
                        {s.branch} Sem {s.semester}{s.section}
                      </span>
                      <span className="text-[var(--cc-text-muted)]">· {s.day} {s.time}</span>
                      <span className="px-2 py-0.5 rounded-full bg-accent-500/15 text-accent-700 dark:text-accent-300 font-bold">
                        {s.status}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-[var(--cc-text)] mt-0.5">
                      {s.subject} <span className="text-[var(--cc-text-muted)] font-normal">· {s.faculty} · {s.room}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => quickStatusUpdate(s, 'Room Changed', `Updated room: ${s.room} (check notice)`)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35"
                    >
                      Room Change
                    </button>
                    <button
                      type="button"
                      onClick={() => quickStatusUpdate(s, 'Cancelled', 'Lecture cancelled by department')}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/35"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSchId(s.id);
                        setSchForm({ ...s });
                      }}
                      className="p-1.5 rounded-lg border border-[var(--cc-border)] text-[var(--cc-text)]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSch(s.id)}
                      className="p-1.5 rounded-lg border border-rose-500/30 text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: UNLIMITED ADMINS & CR ACCESS CONTROL ================= */}
      {tab === 'access' && (
        <div className="space-y-6">
          {/* Policy Banner */}
          <div className="p-4 rounded-2xl bg-accent-500/12 border border-accent-500/40 text-xs sm:text-sm text-[var(--cc-text)] leading-relaxed">
            <strong className="text-accent-600 dark:text-accent-400">Strict RBAC Policy Active:</strong>{' '}
            There is <strong>no limit</strong> on administrators. Student email IDs containing a
            branch code (e.g., <code>.bt24cse@pec.edu.in</code>) are blocked from admin privileges
            unless explicitly authorized as a <strong>Branch CR</strong>.{' '}
            <strong>Only the Website Creator and Verified Teachers</strong> can grant or revoke CR
            access. Only the <strong>Website Creator</strong> can add/remove Teachers.
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* GRANT CR ACCESS (Creator & Teachers Only) */}
            <div className="cc-card-static rounded-2xl p-6">
              <h2 className="font-display font-bold text-lg text-[var(--cc-text)] flex items-center gap-2 mb-1">
                <UserPlus className="w-5 h-5 text-accent-500" /> Grant Branch CR Access
              </h2>
              <p className="text-xs text-[var(--cc-text-muted)] mb-4">
                {isCreatorOrTeacher
                  ? 'Authorize any student email ID (unlimited across all branches).'
                  : 'View-only mode: Your CR role cannot grant CR access to other students.'}
              </p>

              {isCreatorOrTeacher && (
                <form onSubmit={handleGrantCr} className="space-y-3 mb-5">
                  <input
                    type="email"
                    required
                    placeholder="student.bt24ece@pec.edu.in"
                    value={crForm.email}
                    onChange={(e) => setCrForm((p) => ({ ...p, email: e.target.value }))}
                    className="cc-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={crForm.branch}
                      onChange={(e) => setCrForm((p) => ({ ...p, branch: e.target.value }))}
                      className="cc-input rounded-xl px-2.5 py-2 text-xs font-semibold"
                    >
                      {ALL_BRANCHES.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                    <select
                      value={crForm.semester}
                      onChange={(e) => setCrForm((p) => ({ ...p, semester: e.target.value }))}
                      className="cc-input rounded-xl px-2.5 py-2 text-xs font-semibold"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>Sem {s}</option>
                      ))}
                    </select>
                    <select
                      value={crForm.section}
                      onChange={(e) => setCrForm((p) => ({ ...p, section: e.target.value }))}
                      className="cc-input rounded-xl px-2.5 py-2 text-xs font-semibold"
                    >
                      {['A', 'B', 'C'].map((s) => (
                        <option key={s} value={s}>Sec {s}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="cc-btn-orange w-full py-2.5 rounded-xl font-bold text-sm">
                    Authorize CR Admin Access
                  </button>
                </form>
              )}

              {/* Active CR Roster */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--cc-text-muted)]">
                  Authorized Branch CRs ({accessData.crs.length})
                </div>
                {accessData.crs.map((cr) => (
                  <div
                    key={cr.email}
                    className="p-3 rounded-xl bg-[var(--cc-bg-subtle)] border border-[var(--cc-border)] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-[var(--cc-text)] truncate">
                        {cr.email}
                      </div>
                      <div className="text-[11px] text-[var(--cc-text-muted)]">
                        {cr.branch} Sem {cr.semester}{cr.section} · Granted by {cr.grantedBy}
                      </div>
                    </div>
                    {isCreatorOrTeacher && (
                      <button
                        type="button"
                        onClick={() => handleRevokeCr(cr.email)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 shrink-0"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* CREATOR & TEACHERS ROSTER */}
            <div className="cc-card-static rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-display font-bold text-lg text-[var(--cc-text)] flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-5 h-5 text-accent-500" /> Creator & Verified Teachers ({accessData.teachers.length})
                </h2>
                <p className="text-xs text-[var(--cc-text-muted)]">
                  {isCreator
                    ? 'As Website Creator, you can add unlimited Faculty administrators.'
                    : 'Only the Website Creator can add or revoke Teacher accounts.'}
                </p>
              </div>

              {isCreator && (
                <form onSubmit={handleAddTeacher} className="space-y-2.5 p-4 rounded-xl bg-[var(--cc-bg-subtle)] border border-[var(--cc-border)]">
                  <div className="text-xs font-bold text-accent-600 dark:text-accent-400 flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5" /> Add Verified Faculty Admin (Creator Only)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Prof. Name"
                      value={teacherForm.name}
                      onChange={(e) => setTeacherForm((p) => ({ ...p, name: e.target.value }))}
                      className="cc-input rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="email"
                      required
                      placeholder="prof.name@pec.edu.in"
                      value={teacherForm.email}
                      onChange={(e) => setTeacherForm((p) => ({ ...p, email: e.target.value }))}
                      className="cc-input rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={teacherForm.branch}
                      onChange={(e) => setTeacherForm((p) => ({ ...p, branch: e.target.value }))}
                      className="cc-input rounded-xl px-3 py-2 text-xs font-semibold"
                    >
                      {ALL_BRANCHES.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                    <input
                      type="password"
                      placeholder="Password (default: Faculty@PEC2026)"
                      value={teacherForm.password}
                      onChange={(e) => setTeacherForm((p) => ({ ...p, password: e.target.value }))}
                      className="cc-input rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <button type="submit" className="cc-btn-royal w-full py-2 rounded-xl font-bold text-xs">
                    + Add Teacher Administrator
                  </button>
                </form>
              )}

              <div className="space-y-2">
                {accessData.teachers.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-[var(--cc-bg-subtle)] border border-[var(--cc-border)] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-[var(--cc-text)] truncate">{t.name}</span>
                        <RoleBadge role={t.role} label={t.role === 'creator' ? 'Creator' : `Faculty · ${t.branch}`} compact />
                      </div>
                      <div className="text-[11px] text-[var(--cc-text-muted)] truncate">{t.email}</div>
                    </div>
                    {isCreator && t.role !== 'creator' && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTeacher(t.id)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-rose-500/40 text-rose-500 hover:bg-rose-500/10"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Non-CR Registered Students */}
          {isCreatorOrTeacher && accessData.students.length > 0 && (
            <div className="cc-card-static rounded-2xl p-6">
              <h3 className="font-display font-bold text-base text-[var(--cc-text)] mb-3">
                Registered Students (Blocked from Admin until granted CR role)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {accessData.students.map((stu) => (
                  <div
                    key={stu.id}
                    className="p-3.5 rounded-xl bg-[var(--cc-bg-subtle)] border border-[var(--cc-border)] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-[var(--cc-text)] truncate">{stu.name}</div>
                      <div className="text-[11px] text-[var(--cc-text-muted)] truncate">{stu.email}</div>
                      <div className="text-[10px] font-semibold text-accent-600 dark:text-accent-400">
                        {stu.branch} · Student Only
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => quickGrantStudent(stu)}
                      className="cc-btn-orange px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0"
                    >
                      Make CR
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
