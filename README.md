# Software Engineer Portfolio & Private Admin CMS

A responsive, dark-first personal portfolio website for a Software Engineer in Mumbai, India, paired with a private, authenticated **"Enter Information"** admin CMS to add, edit, preview, publish, and delete all portfolio content without editing code.

---

## Tech Stack

- **Frontend**: React 19, Vite, React Router v7, Tailwind CSS v4, Lucide React
- **Backend**: Node.js, Express, Zod, Multer (with magic-byte validation), Nodemailer, Helmet, Express Rate Limit, bcryptjs, JWT (`HttpOnly` cookies)
- **Storage**: Atomic JSON content store (`server/data/portfolio.json`) with separate `draft` and `published` states and pre-publish backups (`server/data/backups/`)

---

## Project Folder Structure

```text
d:\Portfoilo\
├── package.json
├── .env.example
├── README.md
├── client/                  # React + Vite + Tailwind frontend
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── components/      # Layout, common UI, project cards
│       ├── context/         # Theme, Auth, Portfolio state
│       ├── pages/
│       │   ├── public/      # Home, Projects, Case Study, About, Skills, Experience, Contact, Blog, 404
│       │   └── admin/       # Login, Dashboard, Enter Information, Projects Manager, Content Manager
│       ├── services/api.js
│       ├── styles/index.css
│       └── utils/helpers.js
└── server/                  # Express API + storage + uploads
    ├── scripts/
    │   ├── hash-password.js # Generates ADMIN_PASSWORD_HASH
    │   └── test-api.js      # Automated API, auth, upload & publish tests
    ├── data/                # Auto-created portfolio.json, contact-messages.json, backups/
    ├── uploads/             # Uploaded images/ and resume/
    └── src/
        ├── config/env.js
        ├── middleware/      # auth, csrfCheck, rateLimit, upload
        ├── routes/          # authRoutes, publicRoutes, adminRoutes
        ├── schemas/         # Zod validation schemas
        ├── services/        # mailService (Nodemailer)
        └── storage/         # contentStore & default placeholders
```

---

## Setup & Local Development

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy `.env.example` to `server/.env`:
```bash
cp .env.example server/.env
```
Generate a password hash for your admin login:
```bash
npm run hash-password -- "YourStrongPassword123!"
```
Paste the printed `ADMIN_PASSWORD_HASH=...` into `server/.env`, set `ADMIN_EMAIL=you@example.com`, and set a long random `JWT_SECRET` (32+ characters).

### 3. Run Locally (Frontend + Backend)
```bash
npm run dev
```
- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000`

### 4. Run Automated Tests & Production Build
```bash
npm test
npm run build
```

---

## Using the "Enter Information" Admin Area

1. Click **Enter Information** in the header or Hero section (or visit `/admin`).
2. Sign in with your `ADMIN_EMAIL` and password.
3. **Enter Information (`/admin/profile`)**:
   - Update your Name, Title, Location, One-line Introduction, Bio, Background, Current Focus, Email, GitHub, LinkedIn, and optional Phone (checked only if you want it public).
   - Upload your Profile Photo (`.png`, `.jpg`, `.webp`, `.gif`, max 5 MB) or paste an image URL.
   - Upload your Resume (`.pdf`, max 5 MB) or paste an external link.
   - Update the optional **Currently Building / Now** banner.
4. **Projects Manager (`/admin/projects`)**:
   - Add or edit full project case studies (overview, problem, target users, role, features, tech stack, technical decisions, challenges & solutions, verified results, learnings, future improvements).
   - Upload project screenshots, mark featured projects, reorder projects, toggle Draft vs. Published, or delete with confirmation.
5. **Content Manager (`/admin/content`)**:
   - Manage **Skills** (7 categories, linked to projects), **Experience** (Job, Internship, Freelance, Open Source, Practical Experience), **Education**, **Blog Posts**, **Certifications**, **Awards**, **Open Source**, and **Testimonials** (requires explicit permission checkbox before public display).
6. **Preview & Publish**:
   - Click **Save Draft** to save without altering the live site.
   - Click **Preview Draft** (`?preview=1`) to inspect the exact public UI with your unpublished changes.
   - Click **Publish** when ready to update the live portfolio.

---

## Contact Form SMTP Configuration

To enable live email sending from `/contact`, configure these variables in `server/.env`:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM="Portfolio Contact <your-email@gmail.com>"
CONTACT_RECEIVER_EMAIL=your-receiving-email@gmail.com
```
If SMTP is not configured, `/contact` automatically displays an honest warning and a direct `mailto:` fallback link rather than faking delivery.

---

## Build & Deployment

### Single Node Service (Recommended: Render, Railway, Fly.io, or VPS)
1. Mount persistent storage on `server/data` and `server/uploads` so uploaded media, resumes, and JSON data persist across redeploys.
2. Set environment variables (`NODE_ENV=production`, `PORT`, `CLIENT_ORIGIN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `JWT_SECRET`, and optional SMTP vars).
3. Build command:
   ```bash
   npm run install:all && npm run build
   ```
4. Start command:
   ```bash
   npm start
   ```
Express serves `client/dist`, `/api`, and `/uploads` from one origin.

---

## Pre-Deployment Launch Checklist

- [ ] Replace all `[YOUR ...]` and `[PROJECT TITLE ...]` placeholders via **Enter Information**
- [ ] Set a strong unique `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `JWT_SECRET` (32+ chars) in production env vars
- [ ] Upload your real Resume PDF and verify **Download Resume** works
- [ ] Verify GitHub, LinkedIn, and Live Demo URLs open correctly
- [ ] Configure SMTP env vars if you want live Contact Form emails (or verify your public email is set for `mailto:` fallback)
- [ ] Set `NODE_ENV=production` and `CLIENT_ORIGIN` to your live `https://` domain
- [ ] Mount persistent disk on `server/data` and `server/uploads`
- [ ] Verify `/robots.txt` and `/sitemap.xml` on your live domain
