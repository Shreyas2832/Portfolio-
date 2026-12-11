import express from 'express';
import bcrypt from 'bcryptjs';
import { env, isAuthConfigured } from '../config/env.js';
import { loginSchema } from '../schemas/portfolioSchema.js';
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signAdminToken,
} from '../middleware/auth.js';
import { csrfCheck } from '../middleware/csrfCheck.js';
import { loginRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

// Precomputed dummy hash for timing-safe rejection when email does not match
const DUMMY_HASH = '$2b$12$C6UzMDM.H6dfI/f/IKxGhu6U8v5Q9N6wJ6zZ3N1u8hT8F7s9q4lKe';

router.post('/login', csrfCheck, loginRateLimiter, async (req, res) => {
  if (!isAuthConfigured()) {
    return res.status(503).json({
      error:
        'Admin authentication is not configured yet. Set ADMIN_EMAIL and ADMIN_PASSWORD_HASH in server/.env.',
    });
  }

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid login input.',
    });
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;

  const emailMatches = email === env.adminEmail;
  const hashToCheck = emailMatches ? env.adminPasswordHash : DUMMY_HASH;
  const passwordMatches = await bcrypt.compare(password, hashToCheck);

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signAdminToken(env.adminEmail);
  setAuthCookie(res, token);
  return res.json({
    authenticated: true,
    user: { email: env.adminEmail },
  });
});

router.post('/logout', csrfCheck, (req, res) => {
  clearAuthCookie(res);
  return res.json({ authenticated: false });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({
    authenticated: true,
    user: req.admin,
    authConfigured: isAuthConfigured(),
  });
});

export default router;
