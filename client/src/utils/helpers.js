export function isPlaceholder(value) {
  if (!value || typeof value !== 'string') return false;
  return /^\[.*\]$/.test(value.trim()) || /\[YOUR [A-Z0-9_ ]+\]/.test(value);
}

export function isValidHttpOrUploadUrl(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || isPlaceholder(trimmed)) return false;
  if (trimmed.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidEmail(value) {
  if (!value || typeof value !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatDateTime(iso) {
  if (!iso) return 'Never';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function computeProfileCompletion(draft) {
  if (!draft) return { percent: 0, checks: [] };
  const p = draft.profile || {};
  const checks = [
    { label: 'Full name', done: Boolean(p.name && !isPlaceholder(p.name)) },
    { label: 'Short introduction', done: Boolean(p.shortIntro && !isPlaceholder(p.shortIntro)) },
    { label: 'About bio', done: Boolean(p.aboutBio && !isPlaceholder(p.aboutBio)) },
    { label: 'Public email', done: isValidEmail(p.email) },
    { label: 'GitHub URL', done: isValidHttpOrUploadUrl(p.githubUrl) },
    { label: 'LinkedIn URL', done: isValidHttpOrUploadUrl(p.linkedinUrl) },
    { label: 'Resume PDF or link', done: isValidHttpOrUploadUrl(p.resumeUrl) },
    {
      label: 'At least 1 non-placeholder project',
      done: (draft.projects || []).some((proj) => !isPlaceholder(proj.title)),
    },
    { label: 'Technical skills', done: (draft.skills || []).length > 0 },
    { label: 'Education entry', done: (draft.education || []).length > 0 },
  ];
  const completed = checks.filter((c) => c.done).length;
  return {
    percent: Math.round((completed / checks.length) * 100),
    checks,
  };
}
