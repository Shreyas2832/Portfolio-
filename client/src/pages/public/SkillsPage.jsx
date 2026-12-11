import { Link } from 'react-router-dom';
import { ArrowUpRight, Cpu } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { SeoHead } from '../../components/common/SeoHead';
import { TechBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

const SKILL_GROUPS = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Databases',
  'DevOps & Cloud',
  'Testing',
  'Development & Design Tools',
];

export function SkillsPage() {
  const { portfolio, isPreviewMode } = usePortfolio();
  const skills = portfolio?.skills || [];
  const projects = portfolio?.projects || [];
  const suffix = isPreviewMode ? '?preview=1' : '';

  const projectsById = new Map(projects.map((p) => [p.id, p]));

  const grouped = SKILL_GROUPS.map((category) => ({
    category,
    items: skills.filter((s) => s.category === category),
  })).filter((g) => g.items.length > 0);

  return (
    <>
      <SeoHead
        title="Skills — Software Engineer Portfolio"
        description="Technical skills across programming languages, frontend, backend, databases, DevOps, testing, and engineering tools."
      />

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16 space-y-10">
        <div className="space-y-3">
          <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent)]">
            Capabilities
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold">Technical Skills</h1>
          <p className="text-[var(--text-secondary)] max-w-2xl">
            Technologies and tools I actively use to build software systems, linked directly to
            projects where they were applied.
          </p>
        </div>

        {grouped.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {grouped.map(({ category, items }) => (
              <section key={category} className="surface-card p-6 space-y-4">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">{category}</h2>
                <div className="flex flex-wrap gap-2">
                  {items.map((skill) => {
                    const related = (skill.relatedProjectIds || [])
                      .map((id) => projectsById.get(id))
                      .filter(Boolean);

                    return (
                      <div
                        key={skill.id}
                        className="inline-flex flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2"
                      >
                        <span className="font-mono-tech text-xs font-medium text-[var(--text-primary)]">
                          {skill.name}
                        </span>
                        {related.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {related.map((proj) => (
                              <Link
                                key={proj.id}
                                to={`/projects/${proj.slug}${suffix}`}
                                className="inline-flex items-center gap-0.5 text-[11px] text-[var(--accent)] hover:underline"
                              >
                                {proj.title}
                                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="surface-card p-10 text-center space-y-4">
            <Cpu className="mx-auto h-8 w-8 text-[var(--text-muted)]" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">No Skills Added Yet</h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                Only verified skills you add are displayed here. Use the Content Manager inside
                Enter Information to add your technical skills.
              </p>
            </div>
            <Button to="/admin/content" variant="secondary" size="sm">
              Add Skills in Admin
            </Button>
          </div>
        )}

        {/* Quick tech stack summary from published projects if skills list is populated */}
        {grouped.length > 0 && projects.length > 0 && (
          <div className="surface-elevated p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span>Want to see these skills in production code?</span>
              <TechBadge variant="accent">{projects.length} Published Projects</TechBadge>
            </div>
            <Button to={`/projects${suffix}`} variant="secondary" size="sm">
              Browse Case Studies
            </Button>
          </div>
        )}
      </section>
    </>
  );
}
