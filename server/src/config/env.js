import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '..', '..');
const REPO_ROOT = path.resolve(SERVER_ROOT, '..');

// Load server/.env first if it exists, then root .env
const serverEnvPath = path.join(SERVER_ROOT, '.env');
const rootEnvPath = path.join(REPO_ROOT, '.env');
if (fs.existsSync(serverEnvPath)) {
  dotenv.config({ path: serverEnvPath });
} else if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
}

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction) {
  const required = ['ADMIN_EMAIL', 'ADMIN_PASSWORD_HASH', 'JWT_SECRET'];
  const missing = required.filter((k) => !process.env[k] || process.env[k].trim() === '');
  if (missing.length > 0) {
    throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }
  if (process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }
}

// In local development only, generate an ephemeral fallback JWT secret if unset
const devJwtSecret = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT || 5000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminPasswordHash: (process.env.ADMIN_PASSWORD_HASH || '').trim(),
  jwtSecret: devJwtSecret,
  cookieName: 'portfolio_admin_session',
  smtp: {
    host: (process.env.SMTP_HOST || '').trim(),
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: (process.env.SMTP_USER || '').trim(),
    pass: (process.env.SMTP_PASS || '').trim(),
    from: (process.env.SMTP_FROM || '').trim(),
    receiverEmail: (process.env.CONTACT_RECEIVER_EMAIL || '').trim(),
  },
  paths: {
    repoRoot: REPO_ROOT,
    serverRoot: SERVER_ROOT,
    dataDir: path.join(SERVER_ROOT, 'data'),
    backupsDir: path.join(SERVER_ROOT, 'data', 'backups'),
    uploadsDir: path.join(SERVER_ROOT, 'uploads'),
    imagesDir: path.join(SERVER_ROOT, 'uploads', 'images'),
    resumeDir: path.join(SERVER_ROOT, 'uploads', 'resume'),
    clientDistDir: path.join(REPO_ROOT, 'client', 'dist'),
  },
};

export function isSmtpConfigured() {
  return Boolean(
    env.smtp.host &&
      env.smtp.user &&
      env.smtp.pass &&
      env.smtp.receiverEmail
  );
}

export function isAuthConfigured() {
  return Boolean(env.adminEmail && env.adminPasswordHash);
}
