import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env.js';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export const imageUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES },
});

export const resumeUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RESUME_BYTES },
});

function detectImageExtension(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return '.png';
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }

  // GIF: GIF8
  if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x38) {
    return '.gif';
  }

  // WEBP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return '.webp';
  }

  return null;
}

function isPdfBuffer(buffer) {
  if (!buffer || buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

export function saveValidatedImage(file) {
  if (!file) {
    const err = new Error('No image file provided.');
    err.statusCode = 400;
    throw err;
  }
  const ext = detectImageExtension(file.buffer);
  if (!ext) {
    const err = new Error('Unsupported or corrupted image. Allowed formats: PNG, JPG, GIF, WEBP.');
    err.statusCode = 400;
    throw err;
  }

  fs.mkdirSync(env.paths.imagesDir, { recursive: true });
  const filename = `img-${crypto.randomUUID().slice(0, 12)}${ext}`;
  const fullPath = path.join(env.paths.imagesDir, filename);
  fs.writeFileSync(fullPath, file.buffer);
  return {
    filename,
    url: `/uploads/images/${filename}`,
    size: file.size,
  };
}

export function saveValidatedResume(file) {
  if (!file) {
    const err = new Error('No resume PDF file provided.');
    err.statusCode = 400;
    throw err;
  }
  if (!isPdfBuffer(file.buffer)) {
    const err = new Error('Invalid file format. Resume upload must be a valid PDF file.');
    err.statusCode = 400;
    throw err;
  }

  fs.mkdirSync(env.paths.resumeDir, { recursive: true });
  const filename = `resume-${Date.now()}-${crypto.randomUUID().slice(0, 6)}.pdf`;
  const fullPath = path.join(env.paths.resumeDir, filename);
  fs.writeFileSync(fullPath, file.buffer);
  return {
    filename,
    originalName: path.basename(file.originalname || 'resume.pdf').replace(/[^a-zA-Z0-9._-]/g, '_'),
    url: `/uploads/resume/${filename}`,
    size: file.size,
  };
}

export function deleteUploadedFileByUrl(fileUrl) {
  if (!fileUrl || !fileUrl.startsWith('/uploads/')) return false;
  const relative = fileUrl.replace(/^\/uploads\//, '');
  const resolved = path.resolve(env.paths.uploadsDir, relative);
  const uploadsRoot = path.resolve(env.paths.uploadsDir);
  if (!resolved.startsWith(uploadsRoot + path.sep)) {
    return false;
  }
  if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
    fs.unlinkSync(resolved);
    return true;
  }
  return false;
}
