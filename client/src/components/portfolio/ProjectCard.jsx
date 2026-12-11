import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, Code2, ExternalLink, Github, Star } from 'lucide-react';
import { TechBadge } from '../common/Badge';
import { isValidHttpOrUploadUrl } from '../../utils/helpers';

export function ProjectCard({ project, previewSuffix = '', showCategoryAndDate = false }) {
  const hasScreenshot = isValidHttpOrUploadUrl(project.screenshotUrl);
  const hasDemo = isValidHttpOrUploadUrl(project.liveDemoUrl);
  const hasGithub = isValidHttpOrUploadUrl(project.githubUrl);

  return (
    <article className="surface-card flex flex-col overflow-hidden transition-colors duration-150 hover:border-[var(--accent)]/60">
      <div className="relative aspect-video w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg-elevated)]">
        {hasScreenshot ? (
          <img
            src={project.screenshotUrl}
            alt={`${project.title} screenshot`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center hero-grid-bg">
            <Code2 className="h-8 w-8 text-[var(--accent)]/70" aria-hidden="true" />
            <span className="font-mono-tech text-xs text-[var(--text-muted)]">
              {project.category || 'Software Project'}
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {project.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-page)]/90 border border-[var(--accent)]/40 px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)] backdrop-blur-xs">
              <Star className="h-3 w-3" aria-hidden="true" />
              Featured
            </span>
          )}
          {project.status === 'draft' && (
            <span className="inline-flex items-center rounded-full bg-amber-500/20 border border-[var(--warning)]/40 px-2.5 py-0.5 text-[11px] font-medium text-[var(--warning)]">
              Draft
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        {(showCategoryAndDate || project.role) && (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            {showCategoryAndDate ? (
              <>
                <span className="font-mono-tech text-[var(--accent)]">{project.category}</span>
                {project.completionDate && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {project.completionDate}
                  </span>
                )}
              </>
            ) : (
              project.role && <span className="font-medium text-[var(--accent)]">{project.role}</span>
            )}
          </div>
        )}

        <h3 className="text-lg font-semibold text-[var(--text-primary)]">{project.title}</h3>
        <p className="mt-2 text-sm text-[var(--text-secondary)] line-clamp-3">
          {project.shortDescription}
        </p>

        {project.role && showCategoryAndDate && (
          <p className="mt-2.5 text-xs text-[var(--text-muted)]">
            <span className="font-medium text-[var(--text-secondary)]">Role:</span> {project.role}
          </p>
        )}

        {(project.techStack || []).length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.techStack.slice(0, 6).map((tech) => (
              <TechBadge key={tech}>{tech}</TechBadge>
            ))}
          </div>
        )}

        <div className="mt-auto pt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] mt-5">
          <Link
            to={`/projects/${project.slug}${previewSuffix}`}
            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)] hover:underline"
          >
            View Case Study
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <div className="flex items-center gap-3 text-xs font-medium text-[var(--text-secondary)]">
            {hasDemo && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Live Demo
              </a>
            )}
            {hasGithub && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                GitHub
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
