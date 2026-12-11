import {
  ArrowRight,
  Download,
  Github,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  Sparkles,
  User,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { SeoHead } from '../../components/common/SeoHead';
import { Button } from '../../components/common/Button';
import { ProjectCard } from '../../components/portfolio/ProjectCard';
import { isPlaceholder, isValidEmail, isValidHttpOrUploadUrl } from '../../utils/helpers';

export function HomePage() {
  const { portfolio, isPreviewMode } = usePortfolio();
  const profile = portfolio?.profile || {};
  const projects = portfolio?.projects || [];
  const suffix = isPreviewMode ? '?preview=1' : '';

  const featured = projects.filter((p) => p.featured).slice(0, 5);
  const displayedProjects = featured.length > 0 ? featured : projects.slice(0, 3);

  const hasPhoto = isValidHttpOrUploadUrl(profile.profilePhotoUrl);
  const hasGithub = isValidHttpOrUploadUrl(profile.githubUrl);
  const hasLinkedin = isValidHttpOrUploadUrl(profile.linkedinUrl);
  const hasResume = isValidHttpOrUploadUrl(profile.resumeUrl);
  const hasNow = Boolean(profile.currentlyBuilding?.title?.trim());

  const resumeHref = hasResume
    ? isPreviewMode
      ? profile.resumeUrl
      : '/api/public/resume'
    : null;

  const displayName = profile.name || '[YOUR NAME]';

  return (
    <>
      <SeoHead
        title={`${isPlaceholder(displayName) ? 'Software Engineer' : displayName} — ${profile.title || 'Software Engineer'}`}
        description={profile.shortIntro}
        image={hasPhoto ? profile.profilePhotoUrl : undefined}
      />

      {/* Hero Section */}
      <section className="hero-grid-bg border-b border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div className="space-y-6 max-w-3xl">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-card)]/85 px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>{profile.location || 'Mumbai, India'}</span>
                <span className="text-[var(--border)]">|</span>
                <span className="font-mono-tech text-[var(--accent)]">
                  {profile.title || 'Software Engineer'}
                </span>
              </div>

              <div className="space-y-3">
                <p className="text-base sm:text-lg font-medium text-[var(--accent)]">Hi, I’m</p>
                <h1 className="text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
                  {displayName}
                </h1>
                <p className="text-xl sm:text-2xl font-medium text-[var(--text-secondary)]">
                  {profile.title || 'Software Engineer'}
                </p>
              </div>

              <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                {profile.shortIntro}
              </p>

              {/* Primary CTA buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button to={`/projects${suffix}`} size="lg">
                  View Projects
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>

                {resumeHref ? (
                  <Button
                    href={resumeHref}
                    target={resumeHref.startsWith('http') ? '_blank' : undefined}
                    rel={resumeHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                    download={!resumeHref.startsWith('http') ? true : undefined}
                    variant="secondary"
                    size="lg"
                  >
                    <Download className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    Download Resume
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="lg"
                    disabled
                    title="Upload or link a resume in Enter Information to enable download"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Resume Unavailable
                  </Button>
                )}

                <Button to={`/contact${suffix}`} variant="secondary" size="lg">
                  <Mail className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  Contact Me
                </Button>

                <Button to="/admin" variant="accentSoft" size="lg">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Enter Information
                </Button>
              </div>

              {/* Social links */}
              <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-[var(--text-secondary)]">
                {hasGithub ? (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Github className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 text-xs font-mono-tech text-[var(--text-muted)]">
                    <Github className="h-4 w-4" aria-hidden="true" />
                    [YOUR GITHUB URL]
                  </span>
                )}

                {hasLinkedin ? (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Linkedin className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>LinkedIn</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 text-xs font-mono-tech text-[var(--text-muted)]">
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                    [YOUR LINKEDIN URL]
                  </span>
                )}

                {isValidEmail(profile.email) && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Mail className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>{profile.email}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Optional Profile Photo */}
            {hasPhoto ? (
              <div className="mx-auto lg:mx-0">
                <div className="h-52 w-52 sm:h-64 sm:w-64 overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--bg-card)] p-1.5 shadow-xl">
                  <img
                    src={profile.profilePhotoUrl}
                    alt={`${displayName} profile photo`}
                    className="h-full w-full rounded-[14px] object-cover"
                  />
                </div>
              </div>
            ) : (
              <div className="hidden lg:flex h-56 w-56 flex-col items-center justify-center rounded-[20px] border border-dashed border-[var(--border)] bg-[var(--bg-card)]/60 p-6 text-center">
                <User className="h-10 w-10 text-[var(--text-muted)] mb-2" aria-hidden="true" />
                <p className="text-xs text-[var(--text-muted)]">
                  Optional profile photo can be uploaded in Enter Information
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Currently Building / Now Section (shown only when populated) */}
      {hasNow && (
        <section className="border-b border-[var(--border)] bg-[var(--bg-alt)]">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
            <div className="surface-card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[var(--accent)]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Currently Building</span>
                  {profile.currentlyBuilding.updatedAt && (
                    <span className="text-[var(--text-muted)]">
                      • {profile.currentlyBuilding.updatedAt}
                    </span>
                  )}
                </div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  {profile.currentlyBuilding.title}
                </h2>
                {profile.currentlyBuilding.description && (
                  <p className="text-sm text-[var(--text-secondary)]">
                    {profile.currentlyBuilding.description}
                  </p>
                )}
              </div>
              {isValidHttpOrUploadUrl(profile.currentlyBuilding.link) && (
                <Button
                  href={profile.currentlyBuilding.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  size="sm"
                >
                  View Progress
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Featured Projects Grid */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent)]">
                Selected Work
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                Featured Projects
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl">
                End-to-end engineering builds focusing on clean architecture, reliability, and
                practical user impact.
              </p>
            </div>
            <Button to={`/projects${suffix}`} variant="secondary">
              View All Projects
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          {displayedProjects.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayedProjects.map((project) => (
                <ProjectCard key={project.id} project={project} previewSuffix={suffix} />
              ))}
            </div>
          ) : (
            <div className="surface-card p-8 text-center space-y-3">
              <p className="text-[var(--text-secondary)]">
                No published projects yet. Add and publish projects from the admin area.
              </p>
              <Button to="/admin/projects" variant="secondary" size="sm">
                Manage Projects
              </Button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
