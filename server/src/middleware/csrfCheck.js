import { env } from '../config/env.js';

/**
 * Defense-in-depth CSRF check for state-changing requests.
 * Requires the custom X-Requested-With header (blocks simple cross-origin form/CORS posts)
 * and verifies Origin when present.
 */
export function csrfCheck(req, res, next) {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return next();
  }

  const requestedWith = req.get('X-Requested-With');
  if (requestedWith !== 'XMLHttpRequest') {
    return res.status(403).json({ error: 'Invalid request header (CSRF check failed).' });
  }

  const origin = req.get('Origin');
  if (origin) {
    const allowedOrigins = new Set([
      env.clientOrigin,
      `http://localhost:${env.port}`,
      `http://127.0.0.1:${env.port}`,
    ]);
    if (!allowedOrigins.has(origin)) {
      return res.status(403).json({ error: 'Cross-origin mutation rejected.' });
    }
  }

  return next();
}
