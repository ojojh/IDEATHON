/**
 * CampusConnect · PEC Chandigarh — Express REST API Backend
 *
 * Features:
 * - Separate Student & Teacher/Faculty login flows with strict RBAC
 * - Student IDs (containing branch codes) are blocked from admin portal unless granted CR access
 * - Unlimited Administrators: Teachers + CRs across every branch + Website Creator (Super Admin)
 * - Only Website Creator and Teachers can grant/revoke CR access
 * - Only Website Creator can grant/revoke Teacher access
 * - Full CRUD for Announcements, Event Posters (file upload to /uploads), Schedules & Notifications
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { loadDb, saveDb } = require('./db');
const {
  hashPassword,
  verifyPassword,
  createToken,
  createAuthMiddleware,
} = require('./authMiddleware');
const {
  ALL_BRANCHES,
  normalizeEmail,
  isValidPecEmail,
  inspectStudentEmail,
} = require('./branchUtils');

const PORT = process.env.PORT || 5000;
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

let db = loadDb();
const getDb = () => db;
const persist = () => saveDb(db);

const {
  requireAuth,
  requireAdmin,
  requireCreatorOrTeacher,
  requireCreator,
} = createAuthMiddleware(getDb);

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

// Helper: strip password hash before sending user object to client
function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

function getCrGrant(email) {
  const normalized = normalizeEmail(email);
  return db.crAccessList.find((entry) => normalizeEmail(entry.email) === normalized) || null;
}

function roleBadgeFor(user) {
  if (user.role === 'creator') return 'Creator · Super Admin';
  if (user.role === 'teacher') return `Verified Faculty · ${user.branch || 'PEC'}`;
  if (user.role === 'cr') return `Authorized CR · ${user.branch || 'PEC'}${user.semester ? ` Sem ${user.semester}` : ''}`;
  return `Student · ${user.branch || 'PEC'}`;
}

function makeId(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'CampusConnect PEC Chandigarh API',
    timestamp: new Date().toISOString(),
    stats: {
      users: db.users.length,
      admins: db.users.filter((u) => ['creator', 'teacher', 'cr'].includes(u.role)).length,
      crs: db.crAccessList.length,
      announcements: db.announcements.length,
      schedules: db.schedules.length,
    },
  });
});

app.get('/api/meta/branches', (_req, res) => {
  res.json({ branches: ALL_BRANCHES });
});

/* ============================================================================
 * AUTHENTICATION ROUTES
 * ============================================================================ */

// Student Registration
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, branch, semester, section, interests } = req.body || {};
  const normalized = normalizeEmail(email);

  if (!name || !normalized || !password) {
    return res.status(400).json({ error: 'Name, college email ID, and password are required.' });
  }
  if (!isValidPecEmail(normalized)) {
    return res.status(400).json({ error: 'Please use an official @pec.edu.in college email ID.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (db.users.some((u) => normalizeEmail(u.email) === normalized)) {
    return res.status(409).json({ error: 'An account with this @pec.edu.in email already exists. Please log in.' });
  }

  const emailInfo = inspectStudentEmail(normalized);
  const crGrant = getCrGrant(normalized);
  const assignedBranch = (branch || crGrant?.branch || emailInfo.detectedBranch || 'CSE').toUpperCase();
  const role = crGrant ? 'cr' : 'student';

  const newUser = {
    id: makeId('usr'),
    name: String(name).trim(),
    email: normalized,
    passwordHash: hashPassword(password),
    role,
    department: `${assignedBranch} Department`,
    branch: assignedBranch,
    semester: Number(semester || crGrant?.semester || 4),
    section: String(section || crGrant?.section || 'A').toUpperCase(),
    interests: Array.isArray(interests) && interests.length ? interests : ['Coding', 'Robotics'],
    verified: role === 'cr',
    badge: role === 'cr' ? `Authorized CR · ${assignedBranch}` : `Student · ${assignedBranch}`,
    grantedBy: crGrant ? crGrant.grantedBy : null,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  persist();

  const token = createToken({ sub: newUser.id, role: newUser.role, email: newUser.email });
  return res.status(201).json({
    token,
    user: publicUser(newUser),
    message:
      role === 'cr'
        ? 'Account created! Your ID is pre-authorized as a Branch CR.'
        : 'Student account created successfully!',
  });
});

// Login (supports separate portals: 'student' or 'teacher')
app.post('/api/auth/login', (req, res) => {
  const { email, password, portal = 'student' } = req.body || {};
  const normalized = normalizeEmail(email);

  if (!normalized || !password) {
    return res.status(400).json({ error: 'Email ID and password are required.' });
  }
  if (!isValidPecEmail(normalized)) {
    return res.status(400).json({ error: 'Only official @pec.edu.in email IDs are permitted.' });
  }

  const user = db.users.find((u) => normalizeEmail(u.email) === normalized);
  if (!user) {
    const emailInfo = inspectStudentEmail(normalized);
    if (portal === 'teacher' && emailInfo.isStudentId && !getCrGrant(normalized)) {
      return res.status(403).json({
        error: `Access Denied: "${normalized}" is detected as a Student ID (${emailInfo.detectedBranch}). Only authorized CRs, verified Faculty, or the Website Creator can log in via the Teacher/Admin Portal.`,
      });
    }
    return res.status(401).json({ error: 'No account found with this email ID. Please sign up first.' });
  }

  if (!verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Incorrect password. Please try again.' });
  }

  // Always sync dynamic CR allowlist
  const crGrant = getCrGrant(normalized);
  if (user.role === 'student' && crGrant) {
    user.role = 'cr';
    user.verified = true;
    user.grantedBy = crGrant.grantedBy;
    user.branch = crGrant.branch || user.branch;
    user.badge = roleBadgeFor(user);
    persist();
  } else if (user.role === 'cr' && !crGrant) {
    user.role = 'student';
    user.verified = false;
    user.grantedBy = null;
    user.badge = roleBadgeFor(user);
    persist();
  }

  const emailInfo = inspectStudentEmail(normalized);

  // Strict Teacher/Faculty/Admin Portal check
  if (portal === 'teacher') {
    if (user.role === 'student') {
      const branchLabel = emailInfo.detectedBranch || user.branch || 'Student Branch';
      return res.status(403).json({
        error: `Access Denied: Student IDs containing a branch code (${branchLabel}) cannot access the Teacher/Admin Portal without CR authorization granted by the Website Creator or a Teacher.`,
      });
    }
  }

  const token = createToken({ sub: user.id, role: user.role, email: user.email });
  return res.json({
    token,
    user: publicUser(user),
    emailAnalysis: emailInfo,
  });
});

// Get current session user
app.get('/api/auth/me', requireAuth, (req, res) => {
  const crGrant = getCrGrant(req.user.email);
  if (req.user.role === 'student' && crGrant) {
    req.user.role = 'cr';
    req.user.verified = true;
    req.user.grantedBy = crGrant.grantedBy;
    req.user.badge = roleBadgeFor(req.user);
    persist();
  } else if (req.user.role === 'cr' && !crGrant) {
    req.user.role = 'student';
    req.user.verified = false;
    req.user.grantedBy = null;
    req.user.badge = roleBadgeFor(req.user);
    persist();
  }
  res.json({ user: publicUser(req.user) });
});

// Update user profile (Branch, Semester, Section, Interests)
app.put('/api/user/profile', requireAuth, (req, res) => {
  const { name, branch, semester, section, interests } = req.body || {};
  if (name) req.user.name = String(name).trim();
  if (branch) req.user.branch = String(branch).toUpperCase();
  if (semester !== undefined && semester !== null) req.user.semester = Number(semester);
  if (section) req.user.section = String(section).toUpperCase();
  if (Array.isArray(interests)) req.user.interests = interests;
  req.user.badge = roleBadgeFor(req.user);
  persist();
  res.json({ user: publicUser(req.user), message: 'Preferences saved!' });
});

/* ============================================================================
 * ANNOUNCEMENTS & POSTERS
 * ============================================================================ */

app.get('/api/announcements', (_req, res) => {
  const sorted = [...db.announcements].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  res.json({ announcements: sorted });
});

// Base64 image poster upload endpoint
app.post('/api/upload-poster', requireAuth, requireAdmin, (req, res) => {
  const { filename, dataUrl } = req.body || {};
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return res.status(400).json({ error: 'Please provide a valid image file.' });
  }
  const match = dataUrl.match(/^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i);
  if (!match) {
    return res.status(400).json({ error: 'Unsupported image format. Use PNG, JPG, or WEBP.' });
  }
  const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
  const base64Data = match[2];
  const safeName = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
  const outPath = path.join(UPLOADS_DIR, safeName);
  fs.writeFileSync(outPath, Buffer.from(base64Data, 'base64'));
  return res.status(201).json({
    posterUrl: `/uploads/${safeName}`,
    filename: filename || safeName,
  });
});

app.post('/api/announcements', requireAuth, requireAdmin, (req, res) => {
  const {
    title,
    summary,
    description,
    category = 'Events',
    interest = 'Coding',
    type = 'extracurricular',
    academicTag = null,
    deadline = '',
    eventDate = '',
    venue = 'PEC Chandigarh Campus',
    registrationLink = '',
    posterUrl = '',
    targetBranches = ['ALL'],
    targetSemester = 'ALL',
    targetSection = 'ALL',
    trending = false,
  } = req.body || {};

  if (!title || !summary) {
    return res.status(400).json({ error: 'Title and summary are required.' });
  }

  const normalizedBranches =
    Array.isArray(targetBranches) && targetBranches.length
      ? targetBranches.map((b) => String(b).toUpperCase())
      : ['ALL'];

  const item = {
    id: makeId('ann'),
    title: String(title).trim(),
    summary: String(summary).trim(),
    description: String(description || summary).trim(),
    category,
    interest,
    type,
    academicTag: type === 'academic' ? academicTag || 'Academic Update' : null,
    authorId: req.user.id,
    authorName: req.user.name,
    authorRole:
      req.user.role === 'creator'
        ? 'Website Creator · CampusConnect'
        : req.user.role === 'teacher'
        ? `Faculty · ${req.user.branch || 'PEC'} Department`
        : `Authorized CR · ${req.user.branch || 'PEC'} Sem ${req.user.semester || ''}`,
    authorBadge:
      req.user.role === 'creator'
        ? 'Creator · Verified'
        : req.user.role === 'teacher'
        ? 'Verified Faculty'
        : 'Authorized CR',
    isVerified: true,
    trending: Boolean(trending),
    deadline,
    eventDate,
    venue,
    registrationLink,
    posterUrl,
    targetBranches: normalizedBranches,
    targetSemester: String(targetSemester || 'ALL'),
    targetSection: String(targetSection || 'ALL'),
    createdAt: new Date().toISOString(),
  };

  db.announcements.unshift(item);

  // Auto-generate smart notification for targeted branch/sem/section
  db.notifications.unshift({
    id: makeId('notif'),
    title: item.academicTag ? `${item.academicTag} · ${item.title}` : `New ${item.category} · ${item.title}`,
    message: item.summary,
    type:
      item.academicTag === 'Lecture Cancelled'
        ? 'cancelled'
        : item.academicTag === 'Classroom Change'
        ? 'room_change'
        : item.academicTag === 'Lab Rescheduling'
        ? 'rescheduled'
        : item.academicTag === 'Assignment Deadline'
        ? 'deadline'
        : 'event',
    branch: normalizedBranches.includes('ALL') ? 'ALL' : normalizedBranches[0],
    semester: String(targetSemester || 'ALL'),
    section: String(targetSection || 'ALL'),
    createdAt: new Date().toISOString(),
    readBy: [],
  });

  persist();
  res.status(201).json({ announcement: item, message: 'Verified announcement published!' });
});

app.put('/api/announcements/:id', requireAuth, requireAdmin, (req, res) => {
  const idx = db.announcements.findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Announcement not found.' });

  const existing = db.announcements[idx];
  // CRs can edit only their own announcements; Creator/Teachers can edit any
  if (req.user.role === 'cr' && existing.authorId !== req.user.id) {
    return res.status(403).json({
      error: 'CRs can edit only announcements they published. Teachers and Creator can edit any announcement.',
    });
  }

  const allowed = [
    'title',
    'summary',
    'description',
    'category',
    'interest',
    'type',
    'academicTag',
    'deadline',
    'eventDate',
    'venue',
    'registrationLink',
    'posterUrl',
    'targetBranches',
    'targetSemester',
    'targetSection',
    'trending',
  ];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      existing[key] = req.body[key];
    }
  }
  existing.updatedAt = new Date().toISOString();
  persist();
  res.json({ announcement: existing, message: 'Announcement updated!' });
});

app.delete('/api/announcements/:id', requireAuth, requireAdmin, (req, res) => {
  const idx = db.announcements.findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Announcement not found.' });

  const existing = db.announcements[idx];
  if (req.user.role === 'cr' && existing.authorId !== req.user.id) {
    return res.status(403).json({
      error: 'CRs can delete only their own announcements. Teachers and Creator can delete any.',
    });
  }

  db.announcements.splice(idx, 1);
  persist();
  res.json({ message: 'Announcement deleted.' });
});

/* ============================================================================
 * CLASS SCHEDULES / TIMETABLE
 * ============================================================================ */

app.get('/api/schedules', (req, res) => {
  const { branch, semester, section, day } = req.query;
  let items = [...db.schedules];
  if (branch && branch !== 'ALL') {
    items = items.filter((s) => s.branch.toUpperCase() === String(branch).toUpperCase());
  }
  if (semester && semester !== 'ALL') {
    items = items.filter((s) => String(s.semester) === String(semester));
  }
  if (section && section !== 'ALL') {
    items = items.filter((s) => s.section.toUpperCase() === String(section).toUpperCase());
  }
  if (day && day !== 'ALL') {
    items = items.filter((s) => s.day.toLowerCase() === String(day).toLowerCase());
  }
  res.json({ schedules: items });
});

app.post('/api/schedules', requireAuth, requireAdmin, (req, res) => {
  const { branch, semester, section, day, time, subject, code, faculty, room, kind = 'Lecture', status = 'Scheduled', note = '' } = req.body || {};
  if (!branch || !day || !time || !subject || !faculty || !room) {
    return res.status(400).json({ error: 'Branch, day, timing, subject, faculty, and room are required.' });
  }

  const slot = {
    id: makeId('sch'),
    branch: String(branch).toUpperCase(),
    semester: String(semester || '4'),
    section: String(section || 'A').toUpperCase(),
    day,
    time,
    subject,
    code: code || '',
    faculty,
    room,
    kind,
    status,
    note,
  };

  db.schedules.push(slot);

  if (status !== 'Scheduled') {
    db.notifications.unshift({
      id: makeId('notif'),
      title: `${status} · ${slot.subject}`,
      message: `${slot.branch} Sem ${slot.semester}${slot.section} (${slot.day} ${slot.time}): Room ${slot.room}. ${slot.note}`.trim(),
      type:
        status === 'Cancelled'
          ? 'cancelled'
          : status === 'Room Changed'
          ? 'room_change'
          : status === 'Rescheduled'
          ? 'rescheduled'
          : 'event',
      branch: slot.branch,
      semester: slot.semester,
      section: slot.section,
      createdAt: new Date().toISOString(),
      readBy: [],
    });
  }

  persist();
  res.status(201).json({ schedule: slot, message: 'Schedule entry added!' });
});

app.put('/api/schedules/:id', requireAuth, requireAdmin, (req, res) => {
  const slot = db.schedules.find((s) => s.id === req.params.id);
  if (!slot) return res.status(404).json({ error: 'Schedule entry not found.' });

  const oldRoom = slot.room;
  const oldStatus = slot.status;

  ['branch', 'semester', 'section', 'day', 'time', 'subject', 'code', 'faculty', 'room', 'kind', 'status', 'note'].forEach(
    (field) => {
      if (req.body[field] !== undefined) slot[field] = req.body[field];
    }
  );

  // Send smart notification whenever room or status changes
  if (oldRoom !== slot.room || oldStatus !== slot.status) {
    db.notifications.unshift({
      id: makeId('notif'),
      title: `${slot.status === 'Scheduled' ? 'Schedule Updated' : slot.status} · ${slot.subject}`,
      message: `${slot.branch} Sem ${slot.semester}${slot.section} (${slot.day} ${slot.time}) — Room: ${slot.room}. ${slot.note || ''}`.trim(),
      type:
        slot.status === 'Cancelled'
          ? 'cancelled'
          : slot.status === 'Room Changed' || oldRoom !== slot.room
          ? 'room_change'
          : slot.status === 'Rescheduled'
          ? 'rescheduled'
          : 'event',
      branch: slot.branch,
      semester: String(slot.semester),
      section: slot.section,
      createdAt: new Date().toISOString(),
      readBy: [],
    });
  }

  persist();
  res.json({ schedule: slot, message: 'Schedule updated & students notified!' });
});

app.delete('/api/schedules/:id', requireAuth, requireAdmin, (req, res) => {
  const idx = db.schedules.findIndex((s) => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Schedule entry not found.' });
  db.schedules.splice(idx, 1);
  persist();
  res.json({ message: 'Schedule entry deleted.' });
});

/* ============================================================================
 * SMART NOTIFICATIONS
 * ============================================================================ */

app.get('/api/notifications', requireAuth, (req, res) => {
  const userBranch = (req.user.branch || '').toUpperCase();
  const userSem = String(req.user.semester || '');
  const userSec = (req.user.section || '').toUpperCase();
  const isStaff = ['creator', 'teacher'].includes(req.user.role);

  const items = db.notifications
    .filter((n) => {
      if (isStaff || n.branch === 'ALL') return true;
      const branchMatch = n.branch.toUpperCase() === userBranch;
      const semMatch = n.semester === 'ALL' || !userSem || String(n.semester) === userSem;
      const secMatch = n.section === 'ALL' || !userSec || n.section.toUpperCase() === userSec;
      return branchMatch && semMatch && secMatch;
    })
    .map((n) => ({
      ...n,
      read: Array.isArray(n.readBy) && n.readBy.includes(req.user.id),
    }));

  res.json({ notifications: items });
});

app.post('/api/notifications/mark-read', requireAuth, (_req, res) => {
  db.notifications.forEach((n) => {
    if (!Array.isArray(n.readBy)) n.readBy = [];
    if (!n.readBy.includes(_req.user.id)) n.readBy.push(_req.user.id);
  });
  persist();
  res.json({ message: 'All notifications marked as read.' });
});

/* ============================================================================
 * ADMIN ACCESS & CR MANAGEMENT (UNLIMITED ADMINS, STRICT RBAC)
 * ============================================================================ */

// View all administrators (Creator, Teachers, Authorized CRs) + CR Access Allowlist
app.get('/api/admin/access-list', requireAuth, requireAdmin, (_req, res) => {
  const teachers = db.users
    .filter((u) => u.role === 'teacher' || u.role === 'creator')
    .map(publicUser);
  const crs = db.crAccessList.map((entry) => {
    const matched = db.users.find((u) => normalizeEmail(u.email) === normalizeEmail(entry.email));
    return {
      ...entry,
      registeredName: matched?.name || 'Not yet signed up',
      registered: Boolean(matched),
    };
  });
  const students = db.users.filter((u) => u.role === 'student').map(publicUser);

  res.json({
    unlimitedAdmins: true,
    totalAdmins: teachers.length + crs.length,
    teachers,
    crs,
    students,
  });
});

// ONLY Creator or verified Teachers can grant CR access to a Student ID
app.post('/api/admin/grant-cr', requireAuth, requireCreatorOrTeacher, (req, res) => {
  const { email, branch, semester = 4, section = 'A', note = '' } = req.body || {};
  const normalized = normalizeEmail(email);

  if (!isValidPecEmail(normalized)) {
    return res.status(400).json({ error: 'Please enter a valid @pec.edu.in student email ID.' });
  }

  const emailInfo = inspectStudentEmail(normalized);
  const resolvedBranch = String(branch || emailInfo.detectedBranch || 'CSE').toUpperCase();

  // Check if already a Creator or Teacher
  const existingUser = db.users.find((u) => normalizeEmail(u.email) === normalized);
  if (existingUser && ['creator', 'teacher'].includes(existingUser.role)) {
    return res.status(400).json({ error: 'This email already holds Faculty or Creator privileges.' });
  }

  const existingGrantIdx = db.crAccessList.findIndex(
    (e) => normalizeEmail(e.email) === normalized
  );
  const grantRecord = {
    email: normalized,
    branch: resolvedBranch,
    semester: Number(semester || 4),
    section: String(section || 'A').toUpperCase(),
    grantedBy: req.user.email,
    grantedByRole: req.user.role,
    grantedAt: new Date().toISOString(),
    note: String(note || `Authorized CR for ${resolvedBranch} Sem ${semester} Sec ${section}`).trim(),
  };

  if (existingGrantIdx >= 0) {
    db.crAccessList[existingGrantIdx] = grantRecord;
  } else {
    db.crAccessList.unshift(grantRecord);
  }

  if (existingUser) {
    existingUser.role = 'cr';
    existingUser.verified = true;
    existingUser.branch = resolvedBranch;
    existingUser.semester = grantRecord.semester;
    existingUser.section = grantRecord.section;
    existingUser.grantedBy = req.user.email;
    existingUser.badge = roleBadgeFor(existingUser);
  }

  persist();
  res.status(201).json({
    grant: grantRecord,
    message: `CR admin access granted to ${normalized} (${resolvedBranch}).`,
  });
});

// ONLY Creator or verified Teachers can revoke CR access
app.post('/api/admin/revoke-cr', requireAuth, requireCreatorOrTeacher, (req, res) => {
  const { email } = req.body || {};
  const normalized = normalizeEmail(email);

  const idx = db.crAccessList.findIndex((e) => normalizeEmail(e.email) === normalized);
  if (idx === -1) {
    return res.status(404).json({ error: 'CR entry not found in allowlist.' });
  }

  db.crAccessList.splice(idx, 1);

  const user = db.users.find((u) => normalizeEmail(u.email) === normalized);
  if (user && user.role === 'cr') {
    user.role = 'student';
    user.verified = false;
    user.grantedBy = null;
    user.badge = roleBadgeFor(user);
  }

  persist();
  res.json({ message: `CR access revoked for ${normalized}. Student ID is now restricted to student access only.` });
});

// ONLY Website Creator can add a new Teacher/Faculty Administrator (unlimited count)
app.post('/api/admin/add-teacher', requireAuth, requireCreator, (req, res) => {
  const { name, email, branch = 'CSE', department, password = 'Faculty@PEC2026' } = req.body || {};
  const normalized = normalizeEmail(email);

  if (!name || !isValidPecEmail(normalized)) {
    return res.status(400).json({ error: 'Teacher name and valid @pec.edu.in email are required.' });
  }

  const emailInfo = inspectStudentEmail(normalized);
  if (emailInfo.isStudentId) {
    return res.status(400).json({
      error: `Student ID detected (${emailInfo.detectedBranch}). Use "Grant CR Access" instead of adding as Faculty.`,
    });
  }

  const existing = db.users.find((u) => normalizeEmail(u.email) === normalized);
  if (existing) {
    if (existing.role === 'creator') {
      return res.status(400).json({ error: 'Cannot modify Website Creator role.' });
    }
    existing.role = 'teacher';
    existing.verified = true;
    existing.branch = String(branch).toUpperCase();
    existing.department = department || `${branch} Department`;
    existing.grantedBy = req.user.email;
    existing.badge = roleBadgeFor(existing);
    persist();
    return res.json({ teacher: publicUser(existing), message: `${normalized} promoted to verified Faculty.` });
  }

  const newTeacher = {
    id: makeId('usr'),
    name: String(name).trim(),
    email: normalized,
    passwordHash: hashPassword(password),
    role: 'teacher',
    department: department || `${String(branch).toUpperCase()} Department`,
    branch: String(branch).toUpperCase(),
    semester: null,
    section: null,
    interests: ['Coding', 'Robotics'],
    verified: true,
    badge: `Verified Faculty · ${String(branch).toUpperCase()}`,
    grantedBy: req.user.email,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newTeacher);
  persist();
  res.status(201).json({
    teacher: publicUser(newTeacher),
    message: `Faculty administrator ${newTeacher.name} added! Default password: ${password}`,
  });
});

// ONLY Website Creator can revoke a Teacher account
app.delete('/api/admin/teachers/:id', requireAuth, requireCreator, (req, res) => {
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Teacher account not found.' });
  if (db.users[idx].role === 'creator') {
    return res.status(400).json({ error: 'Website Creator account cannot be deleted.' });
  }
  const removed = db.users.splice(idx, 1)[0];
  persist();
  res.json({ message: `Removed faculty admin access for ${removed.email}.` });
});

app.listen(PORT, () => {
  console.log(`\n🚀 CampusConnect · PEC Chandigarh API running on http://localhost:${PORT}`);
  console.log(`   Creator login: creator@pec.edu.in / Creator@PEC2026`);
  console.log(`   Teacher login: dr.sharma.cse@pec.edu.in / Faculty@PEC2026`);
  console.log(`   CR login:      arjun.bt24cse@pec.edu.in / Student@PEC2026`);
  console.log(`   Student login: priya.bt24ece@pec.edu.in / Student@PEC2026\n`);
});
