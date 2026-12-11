import {
  Award,
  BadgeCheck,
  Briefcase,
  Code2,
  Download,
  ExternalLink,
  GitPullRequest,
  GraduationCap,
  HeartHandshake,
  Quote,
  User,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { SeoHead } from '../../components/common/SeoHead';
import { Button } from '../../components/common/Button';
import { TechBadge } from '../../components/common/Badge';
import { isValidHttpOrUploadUrl } from '../../utils/helpers';

export function AboutPage() {
  const { portfolio, isPreviewMode } = usePortfolio();
  const profile = portfolio?.profile || {};
  const education = portfolio?.education || [];
  const certifications = portfolio?.certifications || [];
  const awards = portfolio?.awards || [];
  const openSource = portfolio?.openSource || [];
  const testimonials = portfolio?.testimonials || [];
  const suffix = isPreviewMode ? '?preview=1' : '';

  const hasPhoto = isValidHttpOrUploadUrl(profile.profilePhotoUrl);
  const hasResume = isValidHttpOrUploadUrl(profile.resumeUrl);
  const resumeHref = hasResume
    ? isPreviewMode
      ? profile.resumeUrl
      : '/api/public/resume'
    : null;

  return (
    <>
      <SeoHead
        title={`About — ${profile.name || 'Software Engineer'}`}
        description={profile.aboutBio || profile.shortIntro}
      />

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16 space-y-12">
        {/* Intro Header */}
        <div className="grid gap-8 md:grid-cols-[1fr_auto] items-start">
          <div className="space-y-4">
            <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent)]">
              About Me
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold">
              {profile.name || '[YOUR NAME]'}
            </h1>
            <p className="text-[var(--text-secondary)] text-base sm:text-lg leading-relaxed whitespace-pre-line">
              {profile.aboutBio || profile.shortIntro}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              {resumeHref && (
                <Button
                  href={resumeHref}
                  target={resumeHref.startsWith('http') ? '_blank' : undefined}
                  rel={resumeHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                  download={!resumeHref.startsWith('http') ? true : undefined}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Resume
                </Button>
              )}
              <Button to={`/contact${suffix}`} variant="secondary">
                Get in Touch
              </Button>
            </div>
          </div>

          {hasPhoto ? (
            <div className="h-44 w-44 sm:h-52 sm:w-52 overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--bg-card)]">
              <img
                src={profile.profilePhotoUrl}
                alt={`${profile.name} portrait`}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="hidden md:flex h-44 w-44 items-center justify-center rounded-[14px] border border-dashed border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-muted)]">
              <User className="h-10 w-10" aria-hidden="true" />
            </div>
          )}
        </div>

        {/* Optional Story Cards */}
        {(profile.background ||
          profile.enjoyBuilding ||
          profile.currentFocus ||
          profile.opportunities) && (
          <div className="grid gap-6 md:grid-cols-2">
            {profile.background && (
              <div className="surface-card p-6 space-y-2">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <Code2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                  Background & Interests
                </h2>
                <p className="text-sm text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                  {profile.background}
                </p>
              </div>
            )}

            {profile.enjoyBuilding && (
              <div className="surface-card p-6 space-y-2">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <HeartHandshake className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                  What I Enjoy Building
                </h2>
                <p className="text-sm text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                  {profile.enjoyBuilding}
                </p>
              </div>
            )}

            {profile.currentFocus && (
              <div className="surface-card p-6 space-y-2">
                <h2 className="text-lg font-semibold">Current Focus</h2>
                <p className="text-sm text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                  {profile.currentFocus}
                </p>
              </div>
            )}

            {profile.opportunities && (
              <div className="surface-card p-6 space-y-2">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <Briefcase className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                  Opportunities Open To
                </h2>
                <p className="text-sm text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                  {profile.opportunities}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <section className="space-y-5">
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              <GraduationCap className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
              Education
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {education.map((edu) => (
                <article key={edu.id} className="surface-card p-6 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-[var(--text-primary)]">{edu.degree}</h3>
                    <span className="font-mono-tech text-xs text-[var(--accent)] shrink-0">
                      {edu.dates}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[var(--text-secondary)]">
                    {edu.institution}
                  </p>
                  {edu.details && (
                    <p className="text-sm text-[var(--text-muted)] pt-1">{edu.details}</p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Optional Certifications */}
        {certifications.length > 0 && (
          <section className="space-y-5">
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              <BadgeCheck className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
              Certifications
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {certifications.map((cert) => (
                <article key={cert.id} className="surface-card p-5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-semibold text-[var(--text-primary)]">{cert.name}</h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {cert.issuer} • <span className="font-mono-tech text-xs">{cert.date}</span>
                    </p>
                  </div>
                  {isValidHttpOrUploadUrl(cert.verificationUrl) && (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline shrink-0"
                    >
                      Verify <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Optional Awards */}
        {awards.length > 0 && (
          <section className="space-y-5">
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              <Award className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
              Awards & Recognition
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {awards.map((award) => (
                <article key={award.id} className="surface-card p-5 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-[var(--text-primary)]">{award.title}</h3>
                    <span className="font-mono-tech text-xs text-[var(--accent)] shrink-0">
                      {award.date}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">{award.organization}</p>
                  {award.description && (
                    <p className="text-sm text-[var(--text-muted)]">{award.description}</p>
                  )}
                  {isValidHttpOrUploadUrl(award.link) && (
                    <a
                      href={award.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                    >
                      View Details <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Optional Open-Source Contributions */}
        {openSource.length > 0 && (
          <section className="space-y-5">
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              <GitPullRequest className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
              Open-Source Contributions
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {openSource.map((oss) => (
                <article key={oss.id} className="surface-card p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-[var(--text-primary)]">{oss.projectName}</h3>
                    {oss.date && (
                      <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                        {oss.date}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">{oss.roleOrSummary}</p>
                  {(oss.technologies || []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {oss.technologies.map((t) => (
                        <TechBadge key={t}>{t}</TechBadge>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-4 text-xs font-medium">
                    {isValidHttpOrUploadUrl(oss.repoUrl) && (
                      <a
                        href={oss.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                      >
                        Repository <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                    {isValidHttpOrUploadUrl(oss.prOrReleaseUrl) && (
                      <a
                        href={oss.prOrReleaseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                      >
                        Pull Request / Release <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Optional Approved Testimonials */}
        {testimonials.length > 0 && (
          <section className="space-y-5">
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              <Quote className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
              Testimonials
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {testimonials.map((t) => (
                <blockquote key={t.id} className="surface-card p-6 space-y-4">
                  <p className="text-sm text-[var(--text-secondary)] italic leading-relaxed">
                    “{t.quote}”
                  </p>
                  <footer className="text-xs">
                    <p className="font-semibold text-[var(--text-primary)]">{t.personName}</p>
                    <p className="text-[var(--text-muted)]">
                      {t.role} at {t.organization}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}
      </section>
    </>
  );
}
