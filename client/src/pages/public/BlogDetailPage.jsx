import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { api } from '../../services/api';
import { SeoHead } from '../../components/common/SeoHead';
import { Button } from '../../components/common/Button';

export function BlogDetailPage() {
  const { slug } = useParams();
  const { portfolio, isPreviewMode } = usePortfolio();
  const suffix = isPreviewMode ? '?preview=1' : '';

  const contextMatch = (portfolio?.blogPosts || []).find((p) => p.slug === slug);
  const [post, setPost] = useState(contextMatch || null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (contextMatch) {
      setPost(contextMatch);
      setNotFound(false);
      return;
    }
    if (isPreviewMode) {
      setNotFound(Boolean(portfolio));
      return;
    }
    let cancelled = false;
    api
      .getPublicBlogPost(slug)
      .then((res) => {
        if (!cancelled) {
          setPost(res.post);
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

  if (notFound || !post) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center space-y-4">
        <SeoHead title="Article Not Found" />
        <h1 className="text-3xl font-bold">Article Not Found</h1>
        <Button to={`/blog${suffix}`} variant="secondary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Blog
        </Button>
      </section>
    );
  }

  return (
    <>
      <SeoHead title={post.title} description={post.excerpt} />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 space-y-8">
        <Link
          to={`/blog${suffix}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Blog
        </Link>

        <header className="space-y-3">
          {post.publishDate && (
            <p className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--accent)]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {post.publishDate}
            </p>
          )}
          <h1 className="text-3xl sm:text-4xl font-bold">{post.title}</h1>
          <p className="text-base text-[var(--text-secondary)]">{post.excerpt}</p>
        </header>

        <div className="surface-card p-6 sm:p-8 text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
          {post.content}
        </div>
      </article>
    </>
  );
}
