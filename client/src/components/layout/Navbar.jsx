import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Code2, Lock, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { usePortfolio } from '../../context/PortfolioContext';
import { isPlaceholder } from '../../utils/helpers';
import { Button } from '../common/Button';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { portfolio, isPreviewMode } = usePortfolio();
  const location = useLocation();

  const suffix = isPreviewMode ? '?preview=1' : '';
  const hasBlogPosts = (portfolio?.blogPosts || []).length > 0;
  const displayName =
    portfolio?.profile?.name && !isPlaceholder(portfolio.profile.name)
      ? portfolio.profile.name
      : 'Portfolio';

  const navItems = [
    { label: 'Home', to: `/${suffix}` },
    { label: 'Projects', to: `/projects${suffix}` },
    { label: 'About', to: `/about${suffix}` },
    { label: 'Skills', to: `/skills${suffix}` },
    { label: 'Experience', to: `/experience${suffix}` },
    ...(hasBlogPosts ? [{ label: 'Blog', to: `/blog${suffix}` }] : []),
    { label: 'Contact', to: `/contact${suffix}` },
  ];

  const isActivePath = (to) => {
    const cleanTarget = to.split('?')[0];
    if (cleanTarget === '/') return location.pathname === '/';
    return location.pathname === cleanTarget || location.pathname.startsWith(`${cleanTarget}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg-page)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to={`/${suffix}`}
          className="flex items-center gap-2.5 font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/25">
            <Code2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-['Space_Grotesk'] text-base sm:text-lg truncate max-w-[180px] sm:max-w-none">
            {displayName}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={() =>
                `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActivePath(item.to)
                    ? 'bg-[var(--accent-soft)]/70 text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors cursor-pointer"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Button to="/admin" variant="secondary" size="sm">
            <Lock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            Enter Information
          </Button>
        </div>

        {/* Mobile controls */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <nav
          className="md:hidden border-t border-[var(--border)] bg-[var(--bg-alt)] px-4 py-4 space-y-1"
          aria-label="Mobile navigation"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={() =>
                `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActivePath(item.to)
                    ? 'bg-[var(--accent-soft)]/70 text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-[var(--border)]">
            <Button
              to="/admin"
              variant="secondary"
              className="w-full"
              onClick={() => setMobileOpen(false)}
            >
              <Lock className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              Enter Information
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
