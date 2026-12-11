import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import multer from 'multer';
import { env } from './config/env.js';
import { apiRateLimiter } from './middleware/rateLimit.js';
import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { getPublicPortfolio } from './storage/contentStore.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(compression());
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'", env.clientOrigin],
        },
      },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: env.clientOrigin,
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  app.use('/api', apiRateLimiter);

  // Serve uploaded images & resumes safely
  app.use(
    '/uploads',
    express.static(env.paths.uploadsDir, {
      dotfiles: 'ignore',
      maxAge: '7d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, env: env.nodeEnv });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/admin', adminRoutes);

  // Dynamic robots.txt and sitemap.xml
  app.get('/robots.txt', (req, res) => {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const { isPublished, portfolio } = getPublicPortfolio();
    const staticPaths = ['/', '/projects', '/about', '/skills', '/experience', '/contact'];
    const dynamicPaths = [];

    if (isPublished && portfolio) {
      for (const project of portfolio.projects || []) {
        dynamicPaths.push(`/projects/${encodeURIComponent(project.slug)}`);
      }
      if ((portfolio.blogPosts || []).length > 0) {
        staticPaths.push('/blog');
        for (const post of portfolio.blogPosts) {
          dynamicPaths.push(`/blog/${encodeURIComponent(post.slug)}`);
        }
      }
    }

    const urls = [...staticPaths, ...dynamicPaths]
      .map((p) => `  <url><loc>${baseUrl}${p}</loc></url>`)
      .join('\n');

    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
    );
  });

  // Serve built React app in production (or when client/dist exists)
  if (fs.existsSync(env.paths.clientDistDir)) {
    app.use(
      express.static(env.paths.clientDistDir, {
        maxAge: '1y',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );

    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        return next();
      }
      return res.sendFile(path.join(env.paths.clientDistDir, 'index.html'));
    });
  }

  // Error handler (including multer file size errors & custom status codes)
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);

    if (err instanceof multer.MulterError) {
      const msg =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'File exceeds maximum allowed size of 5 MB.'
          : err.message;
      return res.status(400).json({ error: msg });
    }

    const status = err.statusCode || 500;
    const message =
      status >= 500 && env.isProduction
        ? 'An unexpected server error occurred.'
        : err.message || 'Server error.';

    if (status >= 500) {
      console.error('[API Error]', err);
    }

    return res.status(status).json({
      error: message,
      code: err.code || undefined,
    });
  });

  return app;
}
