import { z } from 'zod';

const optionalUrlOrUpload = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith('/uploads/')) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid http(s) URL or uploaded file path' }
  );

const optionalEmailOrPlaceholder = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val || val === '[YOUR EMAIL]') return true;
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    },
    { message: 'Must be a valid email address' }
  );

const optionalExternalUrlOrPlaceholder = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val || /^\[YOUR [A-Z0-9_ ]+\]$/.test(val)) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid http(s) URL' }
  );

export const SKILL_CATEGORIES = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Databases',
  'DevOps & Cloud',
  'Testing',
  'Development & Design Tools',
];

export const EXPERIENCE_TYPES = [
  'Job',
  'Internship',
  'Freelance',
  'Open Source',
  'Practical Experience',
];

export const profileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  title: z.string().trim().min(1, 'Professional title is required').max(120),
  location: z.string().trim().min(1, 'Location is required').max(120),
  shortIntro: z.string().trim().min(1, 'Short introduction is required').max(280),
  aboutBio: z.string().trim().max(2000).default(''),
  background: z.string().trim().max(2000).default(''),
  enjoyBuilding: z.string().trim().max(1000).default(''),
  currentFocus: z.string().trim().max(1000).default(''),
  opportunities: z.string().trim().max(1000).default(''),
  profilePhotoUrl: optionalUrlOrUpload.default(''),
  email: optionalEmailOrPlaceholder.default('[YOUR EMAIL]'),
  githubUrl: optionalExternalUrlOrPlaceholder.default('[YOUR GITHUB URL]'),
  linkedinUrl: optionalExternalUrlOrPlaceholder.default('[YOUR LINKEDIN URL]'),
  phone: z.string().trim().max(40).default(''),
  showPhone: z.boolean().default(false),
  resumeUrl: optionalUrlOrUpload.default(''),
  resumeOriginalName: z.string().trim().max(255).default(''),
  currentlyBuilding: z
    .object({
      title: z.string().trim().max(160).default(''),
      description: z.string().trim().max(600).default(''),
      link: optionalUrlOrUpload.default(''),
      updatedAt: z.string().trim().max(40).default(''),
    })
    .default({ title: '', description: '', link: '', updatedAt: '' }),
});

export const challengeItemSchema = z.object({
  challenge: z.string().trim().min(1).max(600),
  solution: z.string().trim().min(1).max(800),
});

export const projectInputSchema = z.object({
  id: z.string().trim().optional(),
  title: z.string().trim().min(1, 'Project title is required').max(140),
  slug: z
    .string()
    .trim()
    .min(1, 'Slug is required')
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens'),
  category: z.string().trim().min(1, 'Category is required').max(60).default('Full-Stack'),
  completionDate: z.string().trim().max(60).default('Ongoing'),
  shortDescription: z.string().trim().min(1, 'Short description is required').max(320),
  longDescription: z.string().trim().max(4000).default(''),
  problem: z.string().trim().max(2000).default(''),
  targetUsers: z.string().trim().max(1000).default(''),
  role: z.string().trim().max(300).default(''),
  features: z.array(z.string().trim().min(1).max(300)).default([]),
  techStack: z.array(z.string().trim().min(1).max(60)).default([]),
  technicalDecisions: z.array(z.string().trim().min(1).max(500)).default([]),
  challenges: z.array(challengeItemSchema).default([]),
  screenshotUrl: optionalUrlOrUpload.default(''),
  screenshots: z.array(optionalUrlOrUpload).default([]),
  results: z.string().trim().max(1500).default(''),
  learnings: z.string().trim().max(2000).default(''),
  futureImprovements: z.string().trim().max(1500).default(''),
  liveDemoUrl: optionalUrlOrUpload.default(''),
  githubUrl: optionalUrlOrUpload.default(''),
  featured: z.boolean().default(false),
  status: z.enum(['draft', 'published']).default('draft'),
  order: z.number().int().min(0).default(0),
});

export const skillItemSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1, 'Skill name is required').max(80),
  category: z.enum(SKILL_CATEGORIES),
  relatedProjectIds: z.array(z.string().trim()).default([]),
  order: z.number().int().min(0).default(0),
});

export const experienceItemSchema = z.object({
  id: z.string().trim().min(1),
  type: z.enum(EXPERIENCE_TYPES).default('Job'),
  role: z.string().trim().min(1, 'Role is required').max(140),
  organization: z.string().trim().min(1, 'Organization is required').max(140),
  startDate: z.string().trim().min(1, 'Start date is required').max(40),
  endDate: z.string().trim().min(1, 'End date is required').max(40),
  location: z.string().trim().min(1, 'Location or Remote is required').max(120),
  bullets: z.array(z.string().trim().min(1).max(400)).min(1).max(5),
  technologies: z.array(z.string().trim().min(1).max(60)).default([]),
  link: optionalUrlOrUpload.default(''),
  order: z.number().int().min(0).default(0),
});

export const educationItemSchema = z.object({
  id: z.string().trim().min(1),
  degree: z.string().trim().min(1, 'Degree is required').max(160),
  institution: z.string().trim().min(1, 'Institution is required').max(160),
  dates: z.string().trim().min(1, 'Dates are required').max(60),
  details: z.string().trim().max(1000).default(''),
  order: z.number().int().min(0).default(0),
});

export const blogPostItemSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1, 'Title is required').max(180),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens'),
  excerpt: z.string().trim().min(1, 'Excerpt is required').max(400),
  content: z.string().trim().min(1, 'Content is required').max(25000),
  publishDate: z.string().trim().max(40).default(''),
  status: z.enum(['draft', 'published']).default('draft'),
});

export const certificationItemSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1, 'Certification name is required').max(160),
  issuer: z.string().trim().min(1, 'Issuer is required').max(140),
  date: z.string().trim().min(1, 'Date is required').max(40),
  verificationUrl: optionalUrlOrUpload.default(''),
  order: z.number().int().min(0).default(0),
});

export const awardItemSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1, 'Award title is required').max(160),
  organization: z.string().trim().min(1, 'Organization is required').max(140),
  date: z.string().trim().min(1, 'Date is required').max(40),
  description: z.string().trim().max(800).default(''),
  link: optionalUrlOrUpload.default(''),
  order: z.number().int().min(0).default(0),
});

export const openSourceItemSchema = z.object({
  id: z.string().trim().min(1),
  projectName: z.string().trim().min(1, 'Project name is required').max(140),
  roleOrSummary: z.string().trim().min(1, 'Contribution summary is required').max(400),
  repoUrl: optionalUrlOrUpload.default(''),
  prOrReleaseUrl: optionalUrlOrUpload.default(''),
  date: z.string().trim().max(40).default(''),
  technologies: z.array(z.string().trim().min(1).max(60)).default([]),
  order: z.number().int().min(0).default(0),
});

export const testimonialItemSchema = z.object({
  id: z.string().trim().min(1),
  quote: z.string().trim().min(1, 'Quote is required').max(1000),
  personName: z.string().trim().min(1, 'Person name is required').max(120),
  role: z.string().trim().min(1, 'Role is required').max(120),
  organization: z.string().trim().min(1, 'Organization is required').max(120),
  permissionGranted: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

export const sectionSchemas = {
  skills: z.array(skillItemSchema),
  experience: z.array(experienceItemSchema),
  education: z.array(educationItemSchema),
  blogPosts: z.array(blogPostItemSchema),
  certifications: z.array(certificationItemSchema),
  awards: z.array(awardItemSchema),
  openSource: z.array(openSourceItemSchema),
  testimonials: z.array(testimonialItemSchema),
};

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 characters)').max(100),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  message: z.string().trim().min(10, 'Please write a message (at least 10 characters)').max(2000),
  website: z.string().optional().default(''), // honeypot field
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(200),
});
