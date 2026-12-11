import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Eye,
  FolderKanban,
  LayoutDashboard,
  Layers,
  LogOut,
  Moon,
  Sun,
  UserCog,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../common/Button';

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const navLinks = [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Enter Information', to: '/admin/profile', icon: UserCog },
    { label: 'Projects Manager', to: '/admin/projects', icon: FolderKanban },
    { label: 'Content Manager', to: '/admin/content', icon: Layers },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg-alt)]/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 font-mono-tech text-xs font-semibold text-[var(--accent)]">
              ADMIN CMS
            </span>
            <span className="text-sm text-[var(--text-secondary)] hidden sm:inline">
              Signed in as <strong className="text-[var(--text-primary)]">{user?.email}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button to="/?preview=1" variant="accentSoft" size="sm">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Preview Draft
            </Button>
            <Button to="/" variant="secondary" size="sm">
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Live Site
            </Button>
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Logout
            </Button>
          </div>
        </div>

        <nav
          className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6"
          aria-label="Admin sections"
        >
          {navLinks.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[var(--btn-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
