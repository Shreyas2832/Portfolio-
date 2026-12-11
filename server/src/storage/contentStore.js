import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';
import { createDefaultPortfolioContent } from './defaultContent.js';

const DATA_FILE = path.join(env.paths.dataDir, 'portfolio.json');
const MESSAGES_FILE = path.join(env.paths.dataDir, 'contact-messages.json');

function ensureDirectories() {
  for (const dir of [
    env.paths.dataDir,
    env.paths.backupsDir,
    env.paths.uploadsDir,
    env.paths.imagesDir,
    env.paths.resumeDir,
  ]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

function atomicWriteJson(filePath, data) {
  ensureDirectories();
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, filePath);
}

function readPortfolioFile() {
  ensureDirectories();
  if (!fs.existsSync(DATA_FILE)) {
    const initial = createDefaultPortfolioContent();
    atomicWriteJson(DATA_FILE, initial);
    return initial;
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

function writePortfolioFile(store) {
  atomicWriteJson(DATA_FILE, store);
}

function appendHistory(store, action, section) {
  const entry = {
    id: crypto.randomUUID(),
    action,
    section,
    timestamp: new Date().toISOString(),
  };
  store.meta.lastUpdatedAt = entry.timestamp;
  store.meta.recentUpdates = [entry, ...(store.meta.recentUpdates || [])].slice(0, 20);
}

function createBackupSnapshot(store) {
  ensureDirectories();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.join(env.paths.backupsDir, `portfolio-${stamp}.json`);
  atomicWriteJson(backupPath, store);

  // Retain only the 15 most recent backups
  const files = fs
    .readdirSync(env.paths.backupsDir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .reverse();
  for (const oldFile of files.slice(15)) {
    fs.unlinkSync(path.join(env.paths.backupsDir, oldFile));
  }
}

export function sanitizeForPublic(content, publishedSections = {}) {
  const isSectionVisible = (key) => publishedSections[key] !== false;

  const profile = structuredClone(content.profile);
  // Only expose phone if explicitly enabled and non-empty
  if (!profile.showPhone || !profile.phone?.trim()) {
    profile.phone = '';
  }

  const projects = isSectionVisible('projects')
    ? [...(content.projects || [])]
        .filter((p) => p.status === 'published')
        .sort((a, b) => {
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return (a.order ?? 0) - (b.order ?? 0);
        })
    : [];

  const publishedProjectIds = new Set(projects.map((p) => p.id));

  const skills = isSectionVisible('skills')
    ? [...(content.skills || [])]
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((skill) => ({
          ...skill,
          relatedProjectIds: (skill.relatedProjectIds || []).filter((id) =>
            publishedProjectIds.has(id)
          ),
        }))
    : [];

  const blogPosts = isSectionVisible('blogPosts')
    ? [...(content.blogPosts || [])].filter((b) => b.status === 'published')
    : [];

  const testimonials = isSectionVisible('testimonials')
    ? [...(content.testimonials || [])]
        .filter((t) => t.permissionGranted === true)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];

  const sortByOrder = (arr) =>
    [...(arr || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return {
    profile,
    projects,
    skills,
    experience: isSectionVisible('experience') ? sortByOrder(content.experience) : [],
    education: isSectionVisible('education') ? sortByOrder(content.education) : [],
    blogPosts,
    certifications: isSectionVisible('certifications') ? sortByOrder(content.certifications) : [],
    awards: isSectionVisible('awards') ? sortByOrder(content.awards) : [],
    openSource: isSectionVisible('openSource') ? sortByOrder(content.openSource) : [],
    testimonials,
  };
}

export function getPublicPortfolio() {
  const store = readPortfolioFile();
  if (!store.meta.isSitePublished) {
    return {
      isPublished: false,
      portfolio: null,
    };
  }
  return {
    isPublished: true,
    portfolio: sanitizeForPublic(store.published, store.meta.publishedSections),
  };
}

export function getPreviewPortfolio() {
  const store = readPortfolioFile();
  // In preview mode, show draft projects (including drafts) and draft content accurately
  const draftCopy = structuredClone(store.draft);
  const projects = [...(draftCopy.projects || [])].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return (a.order ?? 0) - (b.order ?? 0);
  });

  if (!draftCopy.profile.showPhone || !draftCopy.profile.phone?.trim()) {
    draftCopy.profile.phone = '';
  }

  return {
    ...draftCopy,
    projects,
    testimonials: (draftCopy.testimonials || []).filter((t) => t.permissionGranted === true),
  };
}

export function getAdminState() {
  return readPortfolioFile();
}

export function updateDraftProfile(profileData) {
  const store = readPortfolioFile();
  store.draft.profile = profileData;
  appendHistory(store, 'Saved draft', 'Profile & Contact');
  writePortfolioFile(store);
  return store;
}

export function createDraftProject(projectData) {
  const store = readPortfolioFile();
  const slugExists = store.draft.projects.some((p) => p.slug === projectData.slug);
  if (slugExists) {
    const err = new Error('A project with this slug already exists.');
    err.statusCode = 409;
    throw err;
  }
  const newProject = {
    ...projectData,
    id: projectData.id || `proj-${crypto.randomUUID().slice(0, 8)}`,
    order: store.draft.projects.length,
  };
  store.draft.projects.push(newProject);
  appendHistory(store, 'Created project draft', newProject.title);
  writePortfolioFile(store);
  return { store, project: newProject };
}

export function updateDraftProject(id, projectData) {
  const store = readPortfolioFile();
  const idx = store.draft.projects.findIndex((p) => p.id === id);
  if (idx === -1) {
    const err = new Error('Project not found.');
    err.statusCode = 404;
    throw err;
  }
  const slugConflict = store.draft.projects.some((p) => p.slug === projectData.slug && p.id !== id);
  if (slugConflict) {
    const err = new Error('Another project already uses this slug.');
    err.statusCode = 409;
    throw err;
  }
  const updated = {
    ...projectData,
    id,
    order: projectData.order ?? store.draft.projects[idx].order,
  };
  store.draft.projects[idx] = updated;
  appendHistory(store, 'Updated project draft', updated.title);
  writePortfolioFile(store);
  return { store, project: updated };
}

export function deleteDraftProject(id) {
  const store = readPortfolioFile();
  const target = store.draft.projects.find((p) => p.id === id);
  if (!target) {
    const err = new Error('Project not found.');
    err.statusCode = 404;
    throw err;
  }
  store.draft.projects = store.draft.projects
    .filter((p) => p.id !== id)
    .map((p, index) => ({ ...p, order: index }));

  // Also remove from published immediately on explicit delete
  store.published.projects = store.published.projects
    .filter((p) => p.id !== id)
    .map((p, index) => ({ ...p, order: index }));

  appendHistory(store, 'Deleted project', target.title);
  writePortfolioFile(store);
  return store;
}

export function reorderDraftProjects(orderedIds) {
  const store = readPortfolioFile();
  const byId = new Map(store.draft.projects.map((p) => [p.id, p]));
  const reordered = [];
  for (const id of orderedIds) {
    const item = byId.get(id);
    if (item) {
      reordered.push({ ...item, order: reordered.length });
      byId.delete(id);
    }
  }
  for (const remaining of byId.values()) {
    reordered.push({ ...remaining, order: reordered.length });
  }
  store.draft.projects = reordered;
  appendHistory(store, 'Reordered', 'Projects');
  writePortfolioFile(store);
  return store;
}

export function updateDraftSection(sectionName, items) {
  const store = readPortfolioFile();
  store.draft[sectionName] = items.map((item, idx) => ({
    ...item,
    order: typeof item.order === 'number' ? idx : idx,
  }));
  appendHistory(store, 'Saved draft', sectionName);
  writePortfolioFile(store);
  return store;
}

export function publishPortfolio({ section = 'all', projectId = null } = {}) {
  const store = readPortfolioFile();
  createBackupSnapshot(store);
  const now = new Date().toISOString();

  if (projectId) {
    const draftProj = store.draft.projects.find((p) => p.id === projectId);
    if (!draftProj) {
      const err = new Error('Project not found in draft.');
      err.statusCode = 404;
      throw err;
    }
    draftProj.status = 'published';
    const pubIdx = store.published.projects.findIndex((p) => p.id === projectId);
    if (pubIdx >= 0) {
      store.published.projects[pubIdx] = structuredClone(draftProj);
    } else {
      store.published.projects.push(structuredClone(draftProj));
    }
    store.meta.publishedSections.projects = true;
    appendHistory(store, 'Published project', draftProj.title);
  } else if (section && section !== 'all') {
    store.published[section] = structuredClone(store.draft[section]);
    store.meta.publishedSections[section] = true;
    store.meta.isSitePublished = true;
    appendHistory(store, 'Published section', section);
  } else {
    store.published = structuredClone(store.draft);
    store.meta.isSitePublished = true;
    for (const key of Object.keys(store.meta.publishedSections)) {
      store.meta.publishedSections[key] = true;
    }
    appendHistory(store, 'Published all changes', 'Entire Portfolio');
  }

  store.meta.lastPublishedAt = now;
  writePortfolioFile(store);
  return store;
}

export function unpublishPortfolio({ section = 'all', projectId = null } = {}) {
  const store = readPortfolioFile();

  if (projectId) {
    const draftProj = store.draft.projects.find((p) => p.id === projectId);
    if (draftProj) draftProj.status = 'draft';
    store.published.projects = store.published.projects.filter((p) => p.id !== projectId);
    appendHistory(store, 'Unpublished project', draftProj ? draftProj.title : projectId);
  } else if (section && section !== 'all') {
    store.meta.publishedSections[section] = false;
    appendHistory(store, 'Unpublished section', section);
  } else {
    store.meta.isSitePublished = false;
    appendHistory(store, 'Unpublished', 'Entire Portfolio');
  }

  writePortfolioFile(store);
  return store;
}

export function saveContactMessage(msg) {
  ensureDirectories();
  let messages = [];
  if (fs.existsSync(MESSAGES_FILE)) {
    try {
      messages = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8'));
    } catch {
      messages = [];
    }
  }
  const record = {
    id: crypto.randomUUID(),
    ...msg,
    createdAt: new Date().toISOString(),
  };
  messages.unshift(record);
  atomicWriteJson(MESSAGES_FILE, messages.slice(0, 200));
  return record;
}

export function getContactMessages() {
  ensureDirectories();
  if (!fs.existsSync(MESSAGES_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8'));
  } catch {
    return [];
  }
}
