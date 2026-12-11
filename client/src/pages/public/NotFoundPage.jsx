import { Home } from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';
import { Button } from '../../components/common/Button';

export function NotFoundPage() {
  return (
    <>
      <SeoHead title="Page Not Found — 404" />
      <section className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
        <p className="font-mono-tech text-sm font-semibold text-[var(--accent)]">404</p>
        <h1 className="text-3xl sm:text-4xl font-bold">Page not found</h1>
        <p className="text-[var(--text-secondary)]">
          The page you are looking for doesn’t exist or may have been moved.
        </p>
        <div className="pt-2">
          <Button to="/">
            <Home className="h-4 w-4" aria-hidden="true" />
            Return to Home
          </Button>
        </div>
      </section>
    </>
  );
}
