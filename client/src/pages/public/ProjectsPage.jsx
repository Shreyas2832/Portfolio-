import { useMemo, useState } from 'react';
import { FolderGit2, Search } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { SeoHead } from '../../components/common/SeoHead';
import { ProjectCard } from '../../components/portfolio/ProjectCard';
import { Button } from '../../components/common/Button';

export function ProjectsPage() {
  const { portfolio, isPreviewMode } = usePortfolio();
  const projects = portfolio?.projects || [];
  const suffix = isPreviewMode ? '?preview=1' : '';

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects
      .filter((p) => selectedCategory === 'All' || p.category === selectedCategory)
      .filter((p) => {
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          (p.techStack || []).some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return (a.order ?? 0) - (b.order ?? 0);
      });
  }, [projects, selectedCategory, searchQuery]);

  return (
    <>
      <SeoHead
        title="Projects — Software Engineer Portfolio"
        description="Explore published software engineering projects, technical architecture decisions, and case studies."
      />

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 space-y-10">
        <div className="space-y-3">
          <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent)]">
            Portfolio
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold">Projects</h1>
          <p className="text-[var(--text-secondary)] max-w-2xl">
            Published engineering work with featured projects listed first. Select any project to
            read its problem statement, architecture choices, and implementation details.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--btn-primary)] text-white border-transparent'
                      : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--accent)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <label htmlFor="project-search" className="sr-only">
              Search projects by title or technology
            </label>
            <input
              id="project-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title or tech stack..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                previewSuffix={suffix}
                showCategoryAndDate
              />
            ))}
          </div>
        ) : (
          <div className="surface-card p-10 text-center space-y-3">
            <FolderGit2 className="mx-auto h-8 w-8 text-[var(--text-muted)]" aria-hidden="true" />
            <p className="text-[var(--text-secondary)]">
              No projects match the selected filter.
            </p>
            {selectedCategory !== 'All' || searchQuery ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </Button>
            ) : null}
          </div>
        )}
      </section>
    </>
  );
}
