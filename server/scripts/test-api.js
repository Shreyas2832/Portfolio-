import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import bcrypt from 'bcryptjs';

// Set deterministic test environment BEFORE importing app modules
const testPassword = 'TestAdminPassword!2026';
process.env.NODE_ENV = 'test';
process.env.ADMIN_EMAIL = 'test-admin@example.com';
process.env.ADMIN_PASSWORD_HASH = bcrypt.hashSync(testPassword, 8);
process.env.JWT_SECRET = 'test-jwt-secret-with-more-than-32-characters-12345';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.SMTP_HOST = '';
process.env.SMTP_USER = '';
process.env.SMTP_PASS = '';
process.env.CONTACT_RECEIVER_EMAIL = '';

const { createApp } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');

const dataFile = path.join(env.paths.dataDir, 'portfolio.json');
let originalDataBackup = null;
if (fs.existsSync(dataFile)) {
  originalDataBackup = fs.readFileSync(dataFile, 'utf8');
}

const app = createApp();
const server = http.createServer(app);
let baseUrl = '';
let cookieHeader = '';

await new Promise((resolve) => {
  server.listen(0, '127.0.0.1', () => {
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
    resolve();
  });
});

async function apiFetch(route, options = {}) {
  const { method = 'GET', body, csrf = true, useCookie = true, headers = {} } = options;
  const reqHeaders = { ...headers };
  if (csrf) reqHeaders['X-Requested-With'] = 'XMLHttpRequest';
  if (useCookie && cookieHeader) reqHeaders['Cookie'] = cookieHeader;
  if (body && !(body instanceof FormData)) {
    reqHeaders['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers: reqHeaders,
    body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
  });

  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  return { res, data };
}

test('Public health, SEO, and portfolio routes respond', async () => {
  const health = await apiFetch('/api/health');
  assert.equal(health.res.status, 200);
  assert.equal(health.data.ok, true);

  const pub = await apiFetch('/api/public/portfolio');
  assert.equal(pub.res.status, 200);
  assert.equal(pub.data.isPublished, true);
  assert.ok(pub.data.portfolio.profile);

  const robots = await apiFetch('/robots.txt');
  assert.equal(robots.res.status, 200);
  assert.match(robots.data, /Disallow: \/admin/);

  const sitemap = await apiFetch('/sitemap.xml');
  assert.equal(sitemap.res.status, 200);
  assert.match(sitemap.data, /<urlset/);
});

test('Unauthenticated requests to admin endpoints are rejected (401)', async () => {
  const checks = [
    apiFetch('/api/admin/state', { useCookie: false }),
    apiFetch('/api/admin/profile', { method: 'PUT', body: {}, useCookie: false }),
    apiFetch('/api/admin/projects', { method: 'POST', body: {}, useCookie: false }),
    apiFetch('/api/admin/publish', { method: 'POST', body: {}, useCookie: false }),
  ];
  const results = await Promise.all(checks);
  for (const r of results) {
    assert.equal(r.res.status, 401);
  }
});

test('CSRF protection blocks mutations missing X-Requested-With', async () => {
  const res = await apiFetch('/api/auth/login', {
    method: 'POST',
    csrf: false,
    body: { email: 'test-admin@example.com', password: testPassword },
  });
  assert.equal(res.res.status, 403);
});

test('Login rejects wrong password and succeeds with valid credentials', async () => {
  const bad = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: { email: 'test-admin@example.com', password: 'WrongPassword!' },
  });
  assert.equal(bad.res.status, 401);

  const ok = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: { email: 'test-admin@example.com', password: testPassword },
  });
  assert.equal(ok.res.status, 200);
  assert.equal(ok.data.authenticated, true);

  const rawSetCookie = ok.res.headers.get('set-cookie');
  assert.ok(rawSetCookie, 'Expected HttpOnly auth cookie');
  assert.match(rawSetCookie, /HttpOnly/i);
  cookieHeader = rawSetCookie.split(';')[0];

  const me = await apiFetch('/api/auth/me');
  assert.equal(me.res.status, 200);
  assert.equal(me.data.user.email, 'test-admin@example.com');
});

test('Draft isolation, project CRUD, publish, unpublish, and delete work cleanly', async () => {
  // Create draft project
  const created = await apiFetch('/api/admin/projects', {
    method: 'POST',
    body: {
      title: 'Test Verification Project',
      slug: 'test-verification-project',
      category: 'Backend',
      completionDate: 'Ongoing',
      shortDescription: 'Automated test project summary.',
      techStack: ['Node.js', 'Express'],
      featured: true,
      status: 'draft',
    },
  });
  assert.equal(created.res.status, 201);
  const projectId = created.data.project.id;

  // Draft project must NOT appear on public portfolio
  const pubBefore = await apiFetch('/api/public/portfolio');
  assert.equal(
    pubBefore.data.portfolio.projects.some((p) => p.id === projectId),
    false
  );

  // Preview endpoint DOES show the draft project
  const preview = await apiFetch('/api/admin/preview');
  assert.equal(preview.res.status, 200);
  assert.equal(
    preview.data.portfolio.projects.some((p) => p.id === projectId),
    true
  );

  // Publish the project
  const pubRes = await apiFetch('/api/admin/publish', {
    method: 'POST',
    body: { projectId },
  });
  assert.equal(pubRes.res.status, 200);

  const pubAfter = await apiFetch('/api/public/portfolio');
  assert.equal(
    pubAfter.data.portfolio.projects.some((p) => p.id === projectId),
    true
  );

  // Unpublish the project
  const unpubRes = await apiFetch('/api/admin/unpublish', {
    method: 'POST',
    body: { projectId },
  });
  assert.equal(unpubRes.res.status, 200);

  const pubAfterUnpub = await apiFetch('/api/public/portfolio');
  assert.equal(
    pubAfterUnpub.data.portfolio.projects.some((p) => p.id === projectId),
    false
  );

  // Delete project
  const delRes = await apiFetch(`/api/admin/projects/${projectId}`, { method: 'DELETE' });
  assert.equal(delRes.res.status, 200);
});

test('Upload endpoints enforce magic-byte validation for images and PDFs', async () => {
  // Fake image bytes should be rejected
  const badImgForm = new FormData();
  badImgForm.append('file', new Blob(['<script>alert(1)</script>'], { type: 'image/png' }), 'evil.png');
  const badImg = await apiFetch('/api/admin/upload/image', { method: 'POST', body: badImgForm });
  assert.equal(badImg.res.status, 400);

  // Valid PNG magic bytes should succeed
  const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const goodImgForm = new FormData();
  goodImgForm.append('file', new Blob([pngBytes], { type: 'image/png' }), 'avatar.png');
  const goodImg = await apiFetch('/api/admin/upload/image', { method: 'POST', body: goodImgForm });
  assert.equal(goodImg.res.status, 201);
  assert.match(goodImg.data.url, /^\/uploads\/images\//);

  // Clean up test uploaded image
  await apiFetch('/api/admin/upload', { method: 'DELETE', body: { url: goodImg.data.url } });

  // Fake PDF should be rejected
  const badPdfForm = new FormData();
  badPdfForm.append('file', new Blob(['not-a-pdf'], { type: 'application/pdf' }), 'fake.pdf');
  const badPdf = await apiFetch('/api/admin/upload/resume', { method: 'POST', body: badPdfForm });
  assert.equal(badPdf.res.status, 400);

  // Valid PDF magic bytes should succeed
  const goodPdfForm = new FormData();
  goodPdfForm.append('file', new Blob(['%PDF-1.4\n%%EOF'], { type: 'application/pdf' }), 'resume.pdf');
  const goodPdf = await apiFetch('/api/admin/upload/resume', { method: 'POST', body: goodPdfForm });
  assert.equal(goodPdf.res.status, 201);
  assert.match(goodPdf.data.url, /^\/uploads\/resume\//);

  // Clean up test uploaded resume
  await apiFetch('/api/admin/upload', { method: 'DELETE', body: { url: goodPdf.data.url } });
});

test('Contact form validates inputs and returns truthful 503 when SMTP is unconfigured', async () => {
  const invalid = await apiFetch('/api/public/contact', {
    method: 'POST',
    body: { name: 'A', email: 'bad-email', message: 'short' },
  });
  assert.equal(invalid.res.status, 400);

  const unconfigured = await apiFetch('/api/public/contact', {
    method: 'POST',
    body: {
      name: 'Recruiter Name',
      email: 'recruiter@company.com',
      message: 'Hello, we would like to discuss a software engineer role.',
    },
  });
  assert.equal(unconfigured.res.status, 503);
  assert.equal(unconfigured.data.code, 'SMTP_NOT_CONFIGURED');
});

test('Logout clears session and blocks subsequent admin access', async () => {
  const out = await apiFetch('/api/auth/logout', { method: 'POST' });
  assert.equal(out.res.status, 200);
  cookieHeader = '';

  const me = await apiFetch('/api/auth/me');
  assert.equal(me.res.status, 401);
});

test.after(() => {
  server.close();
  if (originalDataBackup !== null) {
    fs.writeFileSync(dataFile, originalDataBackup, 'utf8');
  } else if (fs.existsSync(dataFile)) {
    fs.unlinkSync(dataFile);
  }
});
