import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { env, isAuthConfigured, isSmtpConfigured } from '../config/env.js';
import { contactSubmissionSchema } from '../schemas/portfolioSchema.js';
import {
  getPublicPortfolio,
  saveContactMessage,
} from '../storage/contentStore.js';
import { contactRateLimiter } from '../middleware/rateLimit.js';
import { csrfCheck } from '../middleware/csrfCheck.js';
import { sendContactEmail } from '../services/mailService.js';

const router = express.Router();

router.get('/portfolio', (req, res) => {
  const result = getPublicPortfolio();
  return res.json({
    ...result,
    contactConfigured: isSmtpConfigured(),
    authConfigured: isAuthConfigured(),
  });
});

router.get('/projects/:slug', (req, res) => {
  const { isPublished, portfolio } = getPublicPortfolio();
  if (!isPublished || !portfolio) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  const project = portfolio.projects.find((p) => p.slug === req.params.slug);
  if (!project) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  return res.json({ project });
});

router.get('/blog/:slug', (req, res) => {
  const { isPublished, portfolio } = getPublicPortfolio();
  if (!isPublished || !portfolio) {
    return res.status(404).json({ error: 'Article not found.' });
  }
  const post = portfolio.blogPosts.find((b) => b.slug === req.params.slug);
  if (!post) {
    return res.status(404).json({ error: 'Article not found.' });
  }
  return res.json({ post });
});

router.get('/resume', (req, res) => {
  const { isPublished, portfolio } = getPublicPortfolio();
  const resumeUrl = isPublished && portfolio ? portfolio.profile?.resumeUrl : '';

  if (!resumeUrl) {
    return res.status(404).json({ error: 'Resume has not been uploaded or linked yet.' });
  }

  if (resumeUrl.startsWith('/uploads/resume/')) {
    const filename = path.basename(resumeUrl);
    const resolved = path.resolve(env.paths.resumeDir, filename);
    const resumeRoot = path.resolve(env.paths.resumeDir);
    if (!resolved.startsWith(resumeRoot + path.sep) || !fs.existsSync(resolved)) {
      return res.status(404).json({ error: 'Resume file could not be found.' });
    }
    const downloadName = portfolio.profile.resumeOriginalName || 'Software-Engineer-Resume.pdf';
    return res.download(resolved, downloadName);
  }

  return res.redirect(302, resumeUrl);
});

router.post('/contact', csrfCheck, contactRateLimiter, async (req, res, next) => {
  try {
    const parsed = contactSubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Please check your contact form inputs.',
      });
    }

    // Silent honeypot rejection to avoid tipping off bots
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return res.status(200).json({ sent: true });
    }

    const { name, email, message } = parsed.data;
    await sendContactEmail({ name, email, message });
    saveContactMessage({ name, email, message });

    return res.json({
      sent: true,
      message: 'Your message has been sent successfully.',
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
