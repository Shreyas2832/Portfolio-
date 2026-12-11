import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  Lightbulb,
  Target,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { api } from '../../services/api';
import { SeoHead } from '../../components/common/SeoHead';
import { Button } from '../../components/common/Button';
import { TechBadge } from '../../components/common/Badge';
import { isValidHttpOrUploadUrl } from '../../utils/helpers';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const { portfolio, isPreviewMode } = usePortfolio();
  const suffix = isPreviewMode ? '?preview=1' : '';

  const contextMatch = (portfolio?.projects || []).find((p) => p.slug === slug);
  const [project, setProject] = useState(contextMatch || null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (contextMatch) {
      setProject(contextMatch);
      setNotFound(false);
      return;
    }

    if (isPreviewMode) {
      setNotFound(Boolean(portfolio));
      return;
    }

    let cancelled = false;
    api
      .getPublicProject(slug)
      .then((res) => {
        if (!cancelled) {
          setProject(res.project);
          setNotFound(false);
        }
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, contextMatch, isPreviewMode, portfolio]);

  if (notFound || !project) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center space-y-5">
        <SeoHead title="Project Not Found" />
        <h1 className="text-3xl font-bold">Project Not Found</h1>
        <p className="text-[var(--text-secondary)]">
          This project case study is either unpublished or does not exist.
        </p>
        <Button to={`/projects${suffix}`} variant="secondary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Projects
        </Button>
      </section>
    );
  }

  const hasHeroImage = isValidHttpOrUploadUrl(project.screenshotUrl);
  const extraScreenshots = (project.screenshots || []).filter((s) => isValidHttpOrUploadUrl(s));
  const hasDemo = isValidHttpOrUploadUrl(project.liveDemoUrl);
  const hasGithub = isValidHttpOrUploadUrl(project.githubUrl);

  return (
    <>
      <SeoHead
        title={`${project.title} — Case Study`}
        description={project.shortDescription}
        image={hasHeroImage ? project.screenshotUrl : undefined}
      />

      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 space-y-10">
        <div>
          <Link
            to={`/projects${suffix}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Projects
          </Link>
        </div>

        {/* Header */}
        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <TechBadge variant="accent">{project.category || 'Project'}</TechBadge>
            {project.completionDate && (
              <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {project.completionDate}
              </span>
            )}
            {project.status === 'draft' && <TechBadge variant="warning">Draft Preview</TechBadge>}
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            {project.title}
          </h1>

          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            {project.shortDescription}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {hasDemo && (
              <Button href={project.liveDemoUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Live Demo
              </Button>
            )}
            {hasGithub && (
              <Button
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                GitHub Repository
              </Button>
            )}
          </div>
        </header>

        {/* Main Screenshot / Demo */}
        {hasHeroImage && (
          <div className="overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--bg-card)]">
            <img
              src={project.screenshotUrl}
              alt={`${project.title} preview`}
              className="w-full max-h-[480px] object-cover"
            />
          </div>
        )}

        {/* Overview + Meta Grid */}
        <div className="grid gap-6 md:grid-cols-3">
          {project.role && (
            <div className="surface-card p-5 space-y-1.5">
              <p className="font-mono-tech text-xs uppercase text-[var(--accent)]">
                Role & Responsibilities
              </p>
              <p className="text-sm text-[var(--text-primary)]">{project.role}</p>
            </div>
          )}

          {project.targetUsers && (
            <div className="surface-card p-5 space-y-1.5">
              <p className="font-mono-tech text-xs uppercase text-[var(--accent)]">Target Users</p>
              <p className="text-sm text-[var(--text-primary)]">{project.targetUsers}</p>
            </div>
          )}

          {(project.techStack || []).length > 0 && (
            <div className="surface-card p-5 space-y-2 md:col-span-1">
              <p className="font-mono-tech text-xs uppercase text-[var(--accent)]">Tech Stack</p>
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <TechBadge key={tech}>{tech}</TechBadge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Narrative Case Study Sections */}
        <div className="space-y-6">
          {project.longDescription && (
            <section className="surface-card p-6 space-y-2.5">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Layers className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                Overview
              </h2>
              <p className="text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                {project.longDescription}
              </p>
            </section>
          )}

          {project.problem && (
            <section className="surface-card p-6 space-y-2.5">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Target className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                Problem It Solves
              </h2>
              <p className="text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                {project.problem}
              </p>
            </section>
          )}

          {(project.features || []).length > 0 && (
            <section className="surface-card p-6 space-y-3">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <CheckCircle2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                Solution & Main Features
              </h2>
              <ul className="space-y-2 text-[var(--text-secondary)]">
                {project.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(project.technicalDecisions || []).length > 0 && (
            <section className="surface-card p-6 space-y-3">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Wrench className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                Important Technical Decisions
              </h2>
              <ul className="space-y-2.5 text-[var(--text-secondary)]">
                {project.technicalDecisions.map((decision, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                    <span>{decision}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(project.challenges || []).length > 0 && (
            <section className="surface-card p-6 space-y-4">
              <h2 className="text-xl font-semibold">Challenges & Solutions</h2>
              <div className="space-y-4">
                {project.challenges.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 space-y-2"
                  >
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Challenge: <span className="font-normal text-[var(--text-secondary)]">{item.challenge}</span>
                    </p>
                    <p className="text-sm font-semibold text-[var(--success)]">
                      Solution: <span className="font-normal text-[var(--text-secondary)]">{item.solution}</span>
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {extraScreenshots.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-semibold">Screenshots</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {extraScreenshots.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`${project.title} screenshot ${idx + 1}`}
                    loading="lazy"
                    className="rounded-[14px] border border-[var(--border)] w-full object-cover aspect-video"
                  />
                ))}
              </div>
            </section>
          )}

          {/* Verified Results — strictly rendered only if provided */}
          {project.results && (
            <section className="surface-card border-[var(--success)]/30 p-6 space-y-2.5">
              <h2 className="flex items-center gap-2 text-xl font-semibold text-[var(--success)]">
                <TrendingUp className="h-5 w-5" aria-hidden="true" />
                Verified Results
              </h2>
              <p className="text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                {project.results}
              </p>
            </section>
          )}

          {(project.learnings || project.futureImprovements) && (
            <div className="grid gap-6 md:grid-cols-2">
              {project.learnings && (
                <section className="surface-card p-6 space-y-2">
                  <h2 className="flex items-center gap-2 text-lg font-semibold">
                    <Lightbulb className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                    What I Learned
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                    {project.learnings}
                  </p>
                </section>
              )}

              {project.futureImprovements && (
                <section className="surface-card p-6 space-y-2">
                  <h2 className="text-lg font-semibold">Future Improvements</h2>
                  <p className="text-sm text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                    {project.futureImprovements}
                  </p>
                </section>
              )}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
          <Button to={`/projects${suffix}`} variant="secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Projects
          </Button>

          <div className="flex flex-wrap gap-3">
            {hasDemo && (
              <Button href={project.liveDemoUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Live Demo
              </Button>
            )}
            {hasGithub && (
              <Button
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                GitHub Repo
              </Button>
            )}
          </div>
        </div>
      </article>
    </>
  );
}
