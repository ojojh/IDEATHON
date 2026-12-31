/**
 * CampusConnect · PEC Chandigarh — Authentication & Strict RBAC Middleware
 *
 * Uses Node built-in `crypto` (scryptSync + HMAC-SHA256 tokens) so zero extra
 * native build steps are needed and every password/token is cryptographically verified.
 */

const crypto = require('crypto');

const TOKEN_SECRET = process.env.CC_JWT_SECRET || 'pec-campusconnect-royal-orange-secret-2026';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, originalHex] = storedHash.split(':');
  const derivedHex = crypto.scryptSync(String(password), salt, 64).toString('hex');
  const a = Buffer.from(originalHex, 'hex');
  const b = Buffer.from(derivedHex, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function createToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'CC-JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7 days
    })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

function createAuthMiddleware(getDb) {
  function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
    const payload = verifyToken(token);
    if (!payload) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }
    const db = getDb();
    const user = db.users.find((u) => u.id === payload.sub);
    if (!user) {
      return res.status(401).json({ error: 'Account no longer exists.' });
    }
    req.user = user;
    next();
  }

  function requireAdmin(req, res, next) {
    if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
    const allowed = ['creator', 'teacher', 'cr'];
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({
        error:
          'Admin access denied. Only the Website Creator, verified Teachers/Faculty, or authorized Branch CRs can perform this action.',
      });
    }
    next();
  }

  function requireCreatorOrTeacher(req, res, next) {
    if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
    if (!['creator', 'teacher'].includes(req.user.role)) {
      return res.status(403).json({
        error:
          'Only the Website Creator or verified Teachers/Faculty can grant or revoke CR admin access.',
      });
    }
    next();
  }

  function requireCreator(req, res, next) {
    if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
    if (req.user.role !== 'creator') {
      return res.status(403).json({
        error: 'Only the Website Creator (Super Admin) can manage Teacher/Faculty accounts.',
      });
    }
    next();
  }

  return {
    requireAuth,
    requireAdmin,
    requireCreatorOrTeacher,
    requireCreator,
  };
}

module.exports = {
  hashPassword,
  verifyPassword,
  createToken,
  verifyToken,
  createAuthMiddleware,
};
