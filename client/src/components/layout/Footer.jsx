import { Link } from 'react-router-dom';
import { Github, Linkedin, Mail, MapPin } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { isPlaceholder, isValidEmail, isValidHttpOrUploadUrl } from '../../utils/helpers';

export function Footer() {
  const { portfolio, isPreviewMode } = usePortfolio();
  const profile = portfolio?.profile;
  const suffix = isPreviewMode ? '?preview=1' : '';

  const name =
    profile?.name && !isPlaceholder(profile.name) ? profile.name : '[YOUR NAME]';
  const hasGithub = isValidHttpOrUploadUrl(profile?.githubUrl);
  const hasLinkedin = isValidHttpOrUploadUrl(profile?.linkedinUrl);
  const hasEmail = isValidEmail(profile?.email);
  const hasBlog = (portfolio?.blogPosts || []).length > 0;

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-alt)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="font-['Space_Grotesk'] text-base font-semibold text-[var(--text-primary)]">
              {name}
            </p>
            <p className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
              <span>{profile?.title || 'Software Engineer'}</span>
              <span>•</span>
              <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>{profile?.location || 'Mumbai, India'}</span>
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--text-secondary)]" aria-label="Footer navigation">
            <Link to={`/${suffix}`} className="hover:text-[var(--text-primary)]">
              Home
            </Link>
            <Link to={`/projects${suffix}`} className="hover:text-[var(--text-primary)]">
              Projects
            </Link>
            <Link to={`/about${suffix}`} className="hover:text-[var(--text-primary)]">
              About
            </Link>
            <Link to={`/skills${suffix}`} className="hover:text-[var(--text-primary)]">
              Skills
            </Link>
            <Link to={`/experience${suffix}`} className="hover:text-[var(--text-primary)]">
              Experience
            </Link>
            {hasBlog && (
              <Link to={`/blog${suffix}`} className="hover:text-[var(--text-primary)]">
                Blog
              </Link>
            )}
            <Link to={`/contact${suffix}`} className="hover:text-[var(--text-primary)]">
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {hasGithub && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
                aria-label="GitHub profile"
              >
                <Github className="h-4 w-4" />
              </a>
            )}
            {hasLinkedin && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
                aria-label="LinkedIn profile"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            )}
            {hasEmail && (
              <a
                href={`mailto:${profile.email}`}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
                aria-label="Send email"
              >
                <Mail className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 border-t border-[var(--border)] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <p>© {new Date().getFullYear()} {name}. All rights reserved.</p>
          <Link to="/admin" className="hover:text-[var(--text-secondary)]">
            Admin Area
          </Link>
        </div>
      </div>
    </footer>
  );
}
