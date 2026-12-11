import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, Globe, Lock } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { api } from '../../services/api';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { Button } from '../common/Button';
import { StatusBanner } from '../common/StatusBanner';

export function PublicLayout() {
  const { isPublished, isPreviewMode, loading, error, reloadPortfolio } = usePortfolio();
  const [publishing, setPublishing] = useState(false);
  const [publishNotice, setPublishNotice] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handlePublishFromPreview = async () => {
    setPublishing(true);
    setPublishNotice('');
    try {
      await api.publish({ section: 'all' });
      setPublishNotice('All draft changes have been published to the live portfolio.');
      await reloadPortfolio();
    } catch (err) {
      setPublishNotice(err.message || 'Failed to publish changes.');
    } finally {
      setPublishing(false);
    }
  };

  const exitPreview = () => {
    navigate(location.pathname);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {isPreviewMode && (
        <div className="bg-[var(--accent-soft)] border-b border-[var(--accent)]/40 px-4 py-2.5 text-xs sm:text-sm">
          <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
              <Eye className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Preview Mode — Viewing unpublished draft changes</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={handlePublishFromPreview} disabled={publishing}>
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                {publishing ? 'Publishing...' : 'Publish All Changes'}
              </Button>
              <Button size="sm" variant="secondary" to="/admin">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Admin
              </Button>
              <Button size="sm" variant="ghost" onClick={exitPreview}>
                Exit Preview
              </Button>
            </div>
          </div>
          {publishNotice && (
            <p className="mx-auto max-w-6xl mt-1.5 text-xs text-[var(--success)] font-medium">
              {publishNotice}
            </p>
          )}
        </div>
      )}

      <Navbar />

      <main id="main-content" className="flex-1">
        {loading ? (
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 space-y-6" aria-busy="true">
            <div className="h-10 w-64 rounded-xl bg-[var(--bg-card)] animate-pulse" />
            <div className="h-5 w-96 max-w-full rounded-lg bg-[var(--bg-card)] animate-pulse" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 pt-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 rounded-[14px] bg-[var(--bg-card)] animate-pulse" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="mx-auto max-w-2xl px-4 py-16">
            <StatusBanner type="error" title="Unable to load portfolio" message={error} />
          </div>
        ) : !isPublished ? (
          <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold">Portfolio Currently Unpublished</h1>
            <p className="text-[var(--text-secondary)]">
              This portfolio is in private draft mode. If you are the site owner, sign in to the
              Enter Information area to preview or publish it.
            </p>
            <div className="pt-2">
              <Button to="/admin">Enter Information</Button>
            </div>
          </div>
        ) : (
          <Outlet />
        )}
      </main>

      <Footer />
    </div>
  );
}
