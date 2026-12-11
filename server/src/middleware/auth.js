import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signAdminToken(email) {
  return jwt.sign({ sub: email, role: 'admin' }, env.jwtSecret, {
    expiresIn: '8h',
    issuer: 'portfolio-admin',
  });
}

export function setAuthCookie(res, token) {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    path: '/',
  });
}

export function requireAuth(req, res, next) {
  const token = req.cookies?.[env.cookieName];
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret, { issuer: 'portfolio-admin' });
    if (payload.role !== 'admin' || !payload.sub) {
      return res.status(403).json({ error: 'Insufficient permissions.' });
    }
    req.admin = { email: payload.sub };
    return next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
  }
}
