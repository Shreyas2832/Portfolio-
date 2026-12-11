import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Circle,
  Cpu,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Lock,
  Mail,
  UserCog,
} from 'lucide-react';
import { api } from '../../services/api';
import { SeoHead } from '../../components/common/SeoHead';
import { Button } from '../../components/common/Button';
import { StatusBanner } from '../../components/common/StatusBanner';
import { TechBadge } from '../../components/common/Badge';
import { computeProfileCompletion, formatDateTime } from '../../utils/helpers';
import { usePortfolio } from '../../context/PortfolioContext';

export function AdminDashboardPage() {
  const { reloadPortfolio } = usePortfolio();
  const [state, setState] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState({ type: '', message: '' });
  const [busyAction, setBusyAction] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [adminState, msgRes] = await Promise.all([api.getAdminState(), api.getMessages()]);
      setState(adminState);
      setMessages(msgRes.messages || []);
    } catch (err) {
      setBanner({ type: 'error', message: err.message || 'Failed to load dashboard data.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePublishAll = async () => {
    setBusyAction('publish');
    setBanner({ type: '', message: '' });
    try {
      const res = await api.publish({ section: 'all' });
      setState((prev) => ({ ...prev, ...res.state }));
      setBanner({ type: 'success', message: 'All draft changes are now live on the public site.' });
      await reloadPortfolio();
    } catch (err) {
      setBanner({ type: 'error', message: err.message || 'Failed to publish.' });
    } finally {
      setBusyAction('');
    }
  };

  const handleUnpublishSite = async () => {
    setBusyAction('unpublish');
    setBanner({ type: '', message: '' });
    try {
      const res = await api.unpublish({ section: 'all' });
      setState((prev) => ({ ...prev, ...res.state }));
      setBanner({
        type: 'warning',
        message: 'Public site is now unpublished. Visitors will see a private draft notice.',
      });
      await reloadPortfolio();
    } catch (err) {
      setBanner({ type: 'error', message: err.message || 'Failed to unpublish.' });
    } finally {
      setBusyAction('');
    }
  };

  if (loading || !state) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-10 w-64 rounded-xl bg-[var(--bg-card)] animate-pulse" />
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 rounded-[14px] bg-[var(--bg-card)] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const draft = state.draft;
  const meta = state.meta;
  const completion = computeProfileCompletion(draft);
  const publishedProjectsCount = (draft.projects || []).filter(
    (p) => p.status === 'published'
  ).length;
  const draftProjectsCount = (draft.projects || []).filter((p) => p.status === 'draft').length;

  const quickLinks = [
    { label: 'Profile & Photo', to: '/admin/profile', icon: UserCog },
    { label: 'Projects Manager', to: '/admin/projects', icon: FolderKanban },
    { label: 'Technical Skills', to: '/admin/content?tab=skills', icon: Cpu },
    { label: 'Work Experience', to: '/admin/content?tab=experience', icon: Briefcase },
    { label: 'Education', to: '/admin/content?tab=education', icon: GraduationCap },
    { label: 'Resume & Contact', to: '/admin/profile#contact', icon: FileText },
    { label: 'Certifications & Awards', to: '/admin/content?tab=certifications', icon: Award },
  ];

  return (
    <>
      <SeoHead title="Admin Dashboard — Portfolio CMS" />

      <div className="space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Portfolio Dashboard</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Manage drafts, preview changes safely, and publish updates to your public site.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button to="/?preview=1" variant="secondary">
              <Eye className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              Preview Draft
            </Button>

            <Button onClick={handlePublishAll} disabled={busyAction === 'publish'}>
              <Globe className="h-4 w-4" aria-hidden="true" />
              {busyAction === 'publish' ? 'Publishing...' : 'Publish All Changes'}
            </Button>

            {meta.isSitePublished && (
              <Button
                variant="danger"
                onClick={handleUnpublishSite}
                disabled={busyAction === 'unpublish'}
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                {busyAction === 'unpublish' ? 'Unpublishing...' : 'Unpublish Site'}
              </Button>
            )}
          </div>
        </div>

        {banner.message && <StatusBanner type={banner.type} message={banner.message} />}

        {/* Top KPI Cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="surface-card p-5 space-y-2">
            <p className="text-xs font-mono-tech uppercase text-[var(--text-muted)]">
              Publication Status
            </p>
            <div className="flex items-center gap-2">
              <TechBadge variant={meta.isSitePublished ? 'success' : 'warning'}>
                {meta.isSitePublished ? 'Published (Live)' : 'Unpublished (Private)'}
              </TechBadge>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Last published: {formatDateTime(meta.lastPublishedAt)}
            </p>
          </div>

          <div className="surface-card p-5 space-y-2">
            <p className="text-xs font-mono-tech uppercase text-[var(--text-muted)]">
              Profile Completion
            </p>
            <p className="text-2xl font-bold text-[var(--text-primary)]">{completion.percent}%</p>
            <div className="h-2 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div
                className="h-full bg-[var(--btn-primary)] transition-all"
                style={{ width: `${completion.percent}%` }}
              />
            </div>
          </div>

          <div className="surface-card p-5 space-y-2">
            <p className="text-xs font-mono-tech uppercase text-[var(--text-muted)]">Projects</p>
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold text-[var(--success)]">
                {publishedProjectsCount}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">Published</span>
              <span className="text-2xl font-bold text-[var(--warning)]">
                {draftProjectsCount}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">Draft</span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Featured: {(draft.projects || []).filter((p) => p.featured).length}
            </p>
          </div>

          <div className="surface-card p-5 space-y-2">
            <p className="text-xs font-mono-tech uppercase text-[var(--text-muted)]">
              Contact Delivery
            </p>
            <TechBadge variant={state.contactConfigured ? 'success' : 'warning'}>
              {state.contactConfigured ? 'SMTP Configured' : 'Fallback Mode (mailto)'}
            </TechBadge>
            <p className="text-xs text-[var(--text-muted)]">
              {messages.length} saved contact message{messages.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        {/* Quick Links */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Quick Edit Sections</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quickLinks.map(({ label, to, icon: Icon }) => (
              <Button key={label} to={to} variant="secondary" className="justify-start h-12">
                <Icon className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                {label}
              </Button>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Completion Checklist */}
          <section className="surface-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Profile Readiness Checklist</h2>
              <Button to="/admin/profile" variant="ghost" size="sm">
                Edit Profile →
              </Button>
            </div>
            <ul className="space-y-2.5 text-sm">
              {completion.checks.map((item) => (
                <li key={item.label} className="flex items-center gap-2.5">
                  {item.done ? (
                    <CheckCircle2 className="h-4 w-4 text-[var(--success)] shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                  )}
                  <span
                    className={
                      item.done ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                    }
                  >
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Recent Updates */}
          <section className="surface-card p-6 space-y-4">
            <h2 className="text-lg font-semibold">Recent Updates</h2>
            {(meta.recentUpdates || []).length > 0 ? (
              <ul className="space-y-3 text-sm">
                {meta.recentUpdates.slice(0, 8).map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-2.5 last:border-0 last:pb-0"
                  >
                    <div>
                      <span className="font-medium text-[var(--text-primary)]">{entry.action}</span>{' '}
                      <span className="text-[var(--text-secondary)]">— {entry.section}</span>
                    </div>
                    <span className="font-mono-tech text-xs text-[var(--text-muted)] shrink-0">
                      {formatDateTime(entry.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">No updates logged yet.</p>
            )}
          </section>
        </div>

        {/* Contact Messages Log */}
        {messages.length > 0 && (
          <section className="surface-card p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Mail className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              Recent Contact Submissions
            </h2>
            <div className="space-y-3">
              {messages.slice(0, 5).map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {m.name} ({m.email})
                    </span>
                    <span className="font-mono-tech text-[var(--text-muted)]">
                      {formatDateTime(m.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] whitespace-pre-line">
                    {m.message}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
