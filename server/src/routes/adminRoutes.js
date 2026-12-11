import express from 'express';
import { z } from 'zod';
import { isSmtpConfigured } from '../config/env.js';
import {
  profileSchema,
  projectInputSchema,
  sectionSchemas,
} from '../schemas/portfolioSchema.js';
import {
  createDraftProject,
  deleteDraftProject,
  getAdminState,
  getContactMessages,
  getPreviewPortfolio,
  publishPortfolio,
  reorderDraftProjects,
  unpublishPortfolio,
  updateDraftProfile,
  updateDraftProject,
  updateDraftSection,
} from '../storage/contentStore.js';
import { requireAuth } from '../middleware/auth.js';
import { csrfCheck } from '../middleware/csrfCheck.js';
import {
  deleteUploadedFileByUrl,
  imageUploadMiddleware,
  resumeUploadMiddleware,
  saveValidatedImage,
  saveValidatedResume,
} from '../middleware/upload.js';

const router = express.Router();

// Protect every admin route on the server
router.use(requireAuth);
router.use(csrfCheck);

router.get('/state', (req, res) => {
  const state = getAdminState();
  return res.json({
    ...state,
    contactConfigured: isSmtpConfigured(),
  });
});

router.get('/preview', (req, res) => {
  const portfolio = getPreviewPortfolio();
  return res.json({
    portfolio,
    contactConfigured: isSmtpConfigured(),
  });
});

router.put('/profile', (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid profile data.',
      issues: parsed.error.issues,
    });
  }
  const state = updateDraftProfile(parsed.data);
  return res.json({ state, message: 'Profile saved to draft.' });
});

router.post('/projects', (req, res, next) => {
  try {
    const parsed = projectInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid project data.',
        issues: parsed.error.issues,
      });
    }
    const { store, project } = createDraftProject(parsed.data);
    return res.status(201).json({ state: store, project, message: 'Project created in draft.' });
  } catch (err) {
    return next(err);
  }
});

router.put('/projects/:id', (req, res, next) => {
  try {
    const parsed = projectInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid project data.',
        issues: parsed.error.issues,
      });
    }
    const { store, project } = updateDraftProject(req.params.id, parsed.data);
    return res.json({ state: store, project, message: 'Project updated in draft.' });
  } catch (err) {
    return next(err);
  }
});

router.delete('/projects/:id', (req, res, next) => {
  try {
    const state = deleteDraftProject(req.params.id);
    return res.json({ state, message: 'Project deleted.' });
  } catch (err) {
    return next(err);
  }
});

router.patch('/projects/reorder', (req, res) => {
  const parsed = z.object({ orderedIds: z.array(z.string().min(1)) }).safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid orderedIds array.' });
  }
  const state = reorderDraftProjects(parsed.data.orderedIds);
  return res.json({ state, message: 'Project order updated in draft.' });
});

router.put('/content/:section', (req, res) => {
  const { section } = req.params;
  const schema = sectionSchemas[section];
  if (!schema) {
    return res.status(404).json({ error: `Unknown content section: ${section}` });
  }

  const parsed = schema.safeParse(req.body?.items);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || `Invalid data in ${section}.`,
      issues: parsed.error.issues,
    });
  }

  const state = updateDraftSection(section, parsed.data);
  return res.json({ state, message: `${section} saved to draft.` });
});

router.post('/publish', (req, res, next) => {
  try {
    const { section = 'all', projectId = null } = req.body || {};
    const state = publishPortfolio({ section, projectId });
    return res.json({ state, message: 'Changes published to live site.' });
  } catch (err) {
    return next(err);
  }
});

router.post('/unpublish', (req, res) => {
  const { section = 'all', projectId = null } = req.body || {};
  const state = unpublishPortfolio({ section, projectId });
  return res.json({ state, message: 'Unpublished from public site.' });
});

router.post('/upload/image', imageUploadMiddleware.single('file'), (req, res, next) => {
  try {
    const uploaded = saveValidatedImage(req.file);
    return res.status(201).json({ ...uploaded, message: 'Image uploaded.' });
  } catch (err) {
    return next(err);
  }
});

router.post('/upload/resume', resumeUploadMiddleware.single('file'), (req, res, next) => {
  try {
    const uploaded = saveValidatedResume(req.file);
    return res.status(201).json({ ...uploaded, message: 'Resume PDF uploaded.' });
  } catch (err) {
    return next(err);
  }
});

router.delete('/upload', (req, res) => {
  const url = req.body?.url;
  const deleted = deleteUploadedFileByUrl(url);
  return res.json({ deleted });
});

router.get('/messages', (req, res) => {
  return res.json({ messages: getContactMessages() });
});

export default router;
