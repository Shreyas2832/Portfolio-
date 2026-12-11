import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, FileText } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { SeoHead } from '../../components/common/SeoHead';
import { TechBadge } from '../../components/common/Badge';

export function BlogListPage() {
  const { portfolio, isPreviewMode } = usePortfolio();
  const posts = portfolio?.blogPosts || [];
  const suffix = isPreviewMode ? '?preview=1' : '';

  return (
    <>
      <SeoHead
        title="Writing — Software Engineer Portfolio"
        description="Engineering notes, technical write-ups, and architecture articles."
      />

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16 space-y-10">
        <div className="space-y-3">
          <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent)]">
            Notes & Articles
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold">Engineering Blog</h1>
        </div>

        {posts.length > 0 ? (
          <div className="space-y-5">
            {posts.map((post) => (
              <article key={post.id} className="surface-card p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                  {post.publishDate && (
                    <span className="inline-flex items-center gap-1.5 font-mono-tech">
                      <Calendar className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      {post.publishDate}
                    </span>
                  )}
                  {post.status === 'draft' && <TechBadge variant="warning">Draft</TechBadge>}
                </div>
                <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                  <Link to={`/blog/${post.slug}${suffix}`} className="hover:text-[var(--accent)]">
                    {post.title}
                  </Link>
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">{post.excerpt}</p>
                <Link
                  to={`/blog/${post.slug}${suffix}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)] hover:underline"
                >
                  Read Article <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="surface-card p-10 text-center space-y-2">
            <FileText className="mx-auto h-8 w-8 text-[var(--text-muted)]" aria-hidden="true" />
            <p className="text-[var(--text-secondary)]">No published articles yet.</p>
          </div>
        )}
      </section>
    </>
  );
}
