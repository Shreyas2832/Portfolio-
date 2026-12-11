import { Briefcase, Calendar, ExternalLink, MapPin } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { SeoHead } from '../../components/common/SeoHead';
import { TechBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { isValidHttpOrUploadUrl } from '../../utils/helpers';

export function ExperiencePage() {
  const { portfolio } = usePortfolio();
  const experience = portfolio?.experience || [];

  return (
    <>
      <SeoHead
        title="Experience — Software Engineer Portfolio"
        description="Professional roles, internships, freelance work, open-source contributions, and practical engineering experience."
      />

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16 space-y-10">
        <div className="space-y-3">
          <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent)]">
            Background
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold">Experience</h1>
          <p className="text-[var(--text-secondary)] max-w-2xl">
            Employment, internships, freelance engagements, open-source work, and practical
            engineering contributions—clearly labeled by engagement type.
          </p>
        </div>

        {experience.length > 0 ? (
          <div className="relative space-y-6 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-[var(--border)] sm:before:left-6">
            {experience.map((item) => (
              <article key={item.id} className="relative pl-11 sm:pl-16">
                <span
                  className="absolute left-2.5 top-6 h-3 w-3 rounded-full border-2 border-[var(--accent)] bg-[var(--bg-page)] sm:left-4.5"
                  aria-hidden="true"
                />
                <div className="surface-card p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <TechBadge variant="accent">{item.type || 'Experience'}</TechBadge>
                        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                          {item.role}
                        </h2>
                      </div>
                      <p className="text-sm font-medium text-[var(--text-secondary)]">
                        {item.organization}
                      </p>
                    </div>

                    <div className="text-xs text-[var(--text-muted)] space-y-1 sm:text-right">
                      <p className="inline-flex items-center gap-1.5 font-mono-tech">
                        <Calendar className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        {item.startDate} — {item.endDate}
                      </p>
                      <p className="flex items-center gap-1.5 sm:justify-end">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.location}
                      </p>
                    </div>
                  </div>

                  {(item.bullets || []).length > 0 && (
                    <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                      {item.bullets.map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    {(item.technologies || []).length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.technologies.map((tech) => (
                          <TechBadge key={tech}>{tech}</TechBadge>
                        ))}
                      </div>
                    )}

                    {isValidHttpOrUploadUrl(item.link) && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                      >
                        Reference Link
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="surface-card p-10 text-center space-y-4">
            <Briefcase className="mx-auto h-8 w-8 text-[var(--text-muted)]" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">No Experience Entries Added Yet</h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                Add verified jobs, internships, freelance projects, or open-source work from the
                Content Manager inside Enter Information.
              </p>
            </div>
            <Button to="/admin/content" variant="secondary" size="sm">
              Add Experience in Admin
            </Button>
          </div>
        )}
      </section>
    </>
  );
}
