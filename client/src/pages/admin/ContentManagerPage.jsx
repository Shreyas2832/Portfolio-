import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Globe,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { api } from '../../services/api';
import { usePortfolio } from '../../context/PortfolioContext';
import { SeoHead } from '../../components/common/SeoHead';
import { Button } from '../../components/common/Button';
import { StatusBanner } from '../../components/common/StatusBanner';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { slugify } from '../../utils/helpers';

const SKILL_CATEGORIES = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Databases',
  'DevOps & Cloud',
  'Testing',
  'Development & Design Tools',
];

const EXPERIENCE_TYPES = ['Job', 'Internship', 'Freelance', 'Open Source', 'Practical Experience'];

const TABS = [
  { key: 'skills', label: 'Skills', previewPath: '/skills?preview=1' },
  { key: 'experience', label: 'Experience', previewPath: '/experience?preview=1' },
  { key: 'education', label: 'Education', previewPath: '/about?preview=1' },
  { key: 'blogPosts', label: 'Blog Posts', previewPath: '/blog?preview=1' },
  { key: 'certifications', label: 'Certifications', previewPath: '/about?preview=1' },
  { key: 'awards', label: 'Awards', previewPath: '/about?preview=1' },
  { key: 'openSource', label: 'Open Source', previewPath: '/about?preview=1' },
  { key: 'testimonials', label: 'Testimonials', previewPath: '/about?preview=1' },
];

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ContentManagerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const activeTab = TABS.some((t) => t.key === initialTab) ? initialTab : 'skills';

  const { reloadPortfolio } = usePortfolio();
  const [draft, setDraft] = useState(null);
  const [savedSnapshot, setSavedSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const loadState = useCallback(async () => {
    setLoading(true);
    try {
      const state = await api.getAdminState();
      setDraft(state.draft);
      setSavedSnapshot(state.draft);
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to load content.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const setTab = (key) => {
    setSearchParams({ tab: key });
    setStatus({ type: '', message: '' });
  };

  const items = draft?.[activeTab] || [];

  const updateSectionItems = (nextItems) => {
    setDraft((prev) => ({
      ...prev,
      [activeTab]: nextItems.map((it, idx) => ({ ...it, order: idx })),
    }));
  };

  const handleAddItem = () => {
    const defaults = {
      skills: () => ({
        id: makeId('skill'),
        name: '',
        category: 'Programming Languages',
        relatedProjectIds: [],
        order: items.length,
      }),
      experience: () => ({
        id: makeId('exp'),
        type: 'Job',
        role: '',
        organization: '',
        startDate: '',
        endDate: 'Present',
        location: 'Mumbai, India',
        bullets: [''],
        technologies: [],
        link: '',
        order: items.length,
      }),
      education: () => ({
        id: makeId('edu'),
        degree: '',
        institution: '',
        dates: '',
        details: '',
        order: items.length,
      }),
      blogPosts: () => ({
        id: makeId('blog'),
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        publishDate: new Date().toISOString().slice(0, 10),
        status: 'draft',
      }),
      certifications: () => ({
        id: makeId('cert'),
        name: '',
        issuer: '',
        date: '',
        verificationUrl: '',
        order: items.length,
      }),
      awards: () => ({
        id: makeId('award'),
        title: '',
        organization: '',
        date: '',
        description: '',
        link: '',
        order: items.length,
      }),
      openSource: () => ({
        id: makeId('oss'),
        projectName: '',
        roleOrSummary: '',
        repoUrl: '',
        prOrReleaseUrl: '',
        date: '',
        technologies: [],
        order: items.length,
      }),
      testimonials: () => ({
        id: makeId('test'),
        quote: '',
        personName: '',
        role: '',
        organization: '',
        permissionGranted: false,
        order: items.length,
      }),
    };

    updateSectionItems([...items, defaults[activeTab]()]);
  };

  const updateItem = (idx, patch) => {
    const next = items.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    updateSectionItems(next);
  };

  const moveItem = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    updateSectionItems(copy);
  };

  const confirmDeleteItem = () => {
    if (deleteConfirm === null) return;
    const next = items.filter((_, i) => i !== deleteConfirm);
    updateSectionItems(next);
    setDeleteConfirm(null);
    setStatus({
      type: 'info',
      message: 'Entry removed from editor. Click Save Draft or Publish Section to persist.',
    });
  };

  const handleSaveSection = async (publishAfter = false) => {
    setStatus({ type: '', message: '' });
    setSaving(true);
    try {
      const res = await api.saveContentSection(activeTab, items);
      setDraft(res.state.draft);
      setSavedSnapshot(res.state.draft);

      if (publishAfter) {
        await api.publish({ section: activeTab });
        setStatus({ type: 'success', message: `${activeTab} saved and published live!` });
        await reloadPortfolio();
      } else {
        setStatus({ type: 'success', message: `${activeTab} saved to draft.` });
      }
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Validation or save error.' });
    } finally {
      setSaving(false);
    }
  };

  const handleUnpublishSection = async () => {
    setStatus({ type: '', message: '' });
    try {
      await api.unpublish({ section: activeTab });
      setStatus({
        type: 'warning',
        message: `${activeTab} section unpublished from the public site.`,
      });
      await reloadPortfolio();
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to unpublish section.' });
    }
  };

  const handleCancel = () => {
    setDraft(savedSnapshot);
    setStatus({ type: 'info', message: 'Unsaved changes in this section were reverted.' });
  };

  const currentTabMeta = TABS.find((t) => t.key === activeTab) || TABS[0];

  return (
    <>
      <SeoHead title="Content Manager — Admin CMS" />

      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Content Manager</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Add, edit, reorder, preview, publish, or remove skills, experience, education, blog
              posts, certifications, awards, open-source work, and testimonials.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button to={currentTabMeta.previewPath} variant="secondary" size="sm">
              <Eye className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              Preview
            </Button>
            <Button variant="secondary" size="sm" onClick={handleCancel}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Cancel
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleSaveSection(false)}
              disabled={saving}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Save Draft
            </Button>
            <Button size="sm" onClick={() => handleSaveSection(true)} disabled={saving}>
              <Globe className="h-4 w-4" aria-hidden="true" />
              Publish Section
            </Button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[var(--border)] pb-3" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setTab(tab.key)}
              className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-[var(--btn-primary)] text-white'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label} ({draft?.[tab.key]?.length || 0})
            </button>
          ))}
        </div>

        {status.message && <StatusBanner type={status.type} message={status.message} />}

        {loading || !draft ? (
          <div className="h-48 rounded-[14px] bg-[var(--bg-card)] animate-pulse" />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button onClick={handleAddItem} size="sm">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add {currentTabMeta.label.replace(/s$/, '')}
              </Button>
              <Button variant="danger" size="sm" onClick={handleUnpublishSection}>
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Unpublish {currentTabMeta.label}
              </Button>
            </div>

            {items.length === 0 ? (
              <div className="surface-card p-8 text-center text-sm text-[var(--text-secondary)]">
                No {currentTabMeta.label.toLowerCase()} added yet. Empty optional sections are
                automatically hidden from the public portfolio.
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item, idx) => (
                  <div key={item.id} className="surface-card p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                      <span className="font-mono-tech text-xs text-[var(--accent)]">
                        #{idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        {activeTab !== 'blogPosts' && (
                          <>
                            <button
                              type="button"
                              onClick={() => moveItem(idx, -1)}
                              disabled={idx === 0}
                              className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] disabled:opacity-40 cursor-pointer"
                              aria-label="Move item up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveItem(idx, 1)}
                              disabled={idx === items.length - 1}
                              className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] disabled:opacity-40 cursor-pointer"
                              aria-label="Move item down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setDeleteConfirm(idx)}
                          aria-label="Delete item"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>

                    {/* SKILLS */}
                    {activeTab === 'skills' && (
                      <div className="space-y-3">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium mb-1">Skill Name *</label>
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => updateItem(idx, { name: e.target.value })}
                              placeholder="e.g. TypeScript, PostgreSQL, Docker"
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Category *</label>
                            <select
                              value={item.category}
                              onChange={(e) => updateItem(idx, { category: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            >
                              {SKILL_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {(draft.projects || []).length > 0 && (
                          <div>
                            <p className="text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                              Connect to Related Projects
                            </p>
                            <div className="flex flex-wrap gap-3">
                              {draft.projects.map((p) => {
                                const checked = (item.relatedProjectIds || []).includes(p.id);
                                return (
                                  <label
                                    key={p.id}
                                    className="inline-flex items-center gap-1.5 text-xs cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={(e) => {
                                        const current = item.relatedProjectIds || [];
                                        const nextIds = e.target.checked
                                          ? [...current, p.id]
                                          : current.filter((id) => id !== p.id);
                                        updateItem(idx, { relatedProjectIds: nextIds });
                                      }}
                                    />
                                    <span>{p.title}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* EXPERIENCE */}
                    {activeTab === 'experience' && (
                      <div className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <label className="block text-xs font-medium mb-1">Type *</label>
                            <select
                              value={item.type}
                              onChange={(e) => updateItem(idx, { type: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            >
                              {EXPERIENCE_TYPES.map((t) => (
                                <option key={t} value={t}>
                                  {t}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Role *</label>
                            <input
                              type="text"
                              value={item.role}
                              onChange={(e) => updateItem(idx, { role: e.target.value })}
                              placeholder="Software Engineer Intern"
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Organization *</label>
                            <input
                              type="text"
                              value={item.organization}
                              onChange={(e) => updateItem(idx, { organization: e.target.value })}
                              placeholder="Company / Org Name"
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Start Date *</label>
                            <input
                              type="text"
                              value={item.startDate}
                              onChange={(e) => updateItem(idx, { startDate: e.target.value })}
                              placeholder="Jun 2025"
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">End Date *</label>
                            <input
                              type="text"
                              value={item.endDate}
                              onChange={(e) => updateItem(idx, { endDate: e.target.value })}
                              placeholder="Present or Dec 2025"
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">
                              Location / Remote *
                            </label>
                            <input
                              type="text"
                              value={item.location}
                              onChange={(e) => updateItem(idx, { location: e.target.value })}
                              placeholder="Mumbai, India / Remote"
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium mb-1">
                            2–3 Concise Achievement Bullets (one per line) *
                          </label>
                          <textarea
                            rows={3}
                            value={(item.bullets || []).join('\n')}
                            onChange={(e) =>
                              updateItem(idx, {
                                bullets: e.target.value.split('\n').filter((b) => b.length > 0),
                              })
                            }
                            placeholder="Built REST API endpoints reducing checkout latency&#10;Automated CI test pipeline"
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium mb-1">
                              Technologies Used (comma-separated)
                            </label>
                            <input
                              type="text"
                              value={(item.technologies || []).join(', ')}
                              onChange={(e) =>
                                updateItem(idx, {
                                  technologies: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                })
                              }
                              placeholder="Node.js, React, PostgreSQL"
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-tech text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">
                              Optional Link
                            </label>
                            <input
                              type="text"
                              value={item.link || ''}
                              onChange={(e) => updateItem(idx, { link: e.target.value })}
                              placeholder="https://company.com"
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* EDUCATION */}
                    {activeTab === 'education' && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium mb-1">Degree *</label>
                          <input
                            type="text"
                            value={item.degree}
                            onChange={(e) => updateItem(idx, { degree: e.target.value })}
                            placeholder="B.Tech in Computer Engineering"
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Institution *</label>
                          <input
                            type="text"
                            value={item.institution}
                            onChange={(e) => updateItem(idx, { institution: e.target.value })}
                            placeholder="University / College Name"
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Dates *</label>
                          <input
                            type="text"
                            value={item.dates}
                            onChange={(e) => updateItem(idx, { dates: e.target.value })}
                            placeholder="2020 — 2024"
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Details</label>
                          <input
                            type="text"
                            value={item.details}
                            onChange={(e) => updateItem(idx, { details: e.target.value })}
                            placeholder="Relevant coursework, honors, etc."
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    )}

                    {/* BLOG POSTS */}
                    {activeTab === 'blogPosts' && (
                      <div className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-medium mb-1">Title *</label>
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) =>
                                updateItem(idx, {
                                  title: e.target.value,
                                  slug: item.slug || slugify(e.target.value),
                                })
                              }
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Status</label>
                            <select
                              value={item.status}
                              onChange={(e) => updateItem(idx, { status: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            >
                              <option value="draft">Draft</option>
                              <option value="published">Published</option>
                            </select>
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-medium mb-1">Slug *</label>
                            <input
                              type="text"
                              value={item.slug}
                              onChange={(e) =>
                                updateItem(idx, { slug: e.target.value.toLowerCase() })
                              }
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-tech text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Publish Date</label>
                            <input
                              type="text"
                              value={item.publishDate}
                              onChange={(e) => updateItem(idx, { publishDate: e.target.value })}
                              placeholder="2026-12-12"
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Excerpt *</label>
                          <textarea
                            rows={2}
                            value={item.excerpt}
                            onChange={(e) => updateItem(idx, { excerpt: e.target.value })}
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Content *</label>
                          <textarea
                            rows={5}
                            value={item.content}
                            onChange={(e) => updateItem(idx, { content: e.target.value })}
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    )}

                    {/* CERTIFICATIONS */}
                    {activeTab === 'certifications' && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            Certification Name *
                          </label>
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => updateItem(idx, { name: e.target.value })}
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Issuer *</label>
                          <input
                            type="text"
                            value={item.issuer}
                            onChange={(e) => updateItem(idx, { issuer: e.target.value })}
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Date *</label>
                          <input
                            type="text"
                            value={item.date}
                            onChange={(e) => updateItem(idx, { date: e.target.value })}
                            placeholder="Aug 2026"
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            Verification URL
                          </label>
                          <input
                            type="text"
                            value={item.verificationUrl}
                            onChange={(e) => updateItem(idx, { verificationUrl: e.target.value })}
                            placeholder="https://..."
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    )}

                    {/* AWARDS */}
                    {activeTab === 'awards' && (
                      <div className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <label className="block text-xs font-medium mb-1">Title *</label>
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) => updateItem(idx, { title: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Organization *</label>
                            <input
                              type="text"
                              value={item.organization}
                              onChange={(e) => updateItem(idx, { organization: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Date *</label>
                            <input
                              type="text"
                              value={item.date}
                              onChange={(e) => updateItem(idx, { date: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium mb-1">Description</label>
                            <input
                              type="text"
                              value={item.description}
                              onChange={(e) => updateItem(idx, { description: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Link</label>
                            <input
                              type="text"
                              value={item.link}
                              onChange={(e) => updateItem(idx, { link: e.target.value })}
                              placeholder="https://..."
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* OPEN SOURCE */}
                    {activeTab === 'openSource' && (
                      <div className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium mb-1">
                              Project Name *
                            </label>
                            <input
                              type="text"
                              value={item.projectName}
                              onChange={(e) => updateItem(idx, { projectName: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Date</label>
                            <input
                              type="text"
                              value={item.date}
                              onChange={(e) => updateItem(idx, { date: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            Contribution Summary *
                          </label>
                          <input
                            type="text"
                            value={item.roleOrSummary}
                            onChange={(e) => updateItem(idx, { roleOrSummary: e.target.value })}
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <label className="block text-xs font-medium mb-1">Repo URL</label>
                            <input
                              type="text"
                              value={item.repoUrl}
                              onChange={(e) => updateItem(idx, { repoUrl: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">
                              PR / Release URL
                            </label>
                            <input
                              type="text"
                              value={item.prOrReleaseUrl}
                              onChange={(e) => updateItem(idx, { prOrReleaseUrl: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">
                              Technologies (comma-separated)
                            </label>
                            <input
                              type="text"
                              value={(item.technologies || []).join(', ')}
                              onChange={(e) =>
                                updateItem(idx, {
                                  technologies: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                })
                              }
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-tech text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TESTIMONIALS */}
                    {activeTab === 'testimonials' && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium mb-1">Quote *</label>
                          <textarea
                            rows={3}
                            value={item.quote}
                            onChange={(e) => updateItem(idx, { quote: e.target.value })}
                            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <label className="block text-xs font-medium mb-1">Person Name *</label>
                            <input
                              type="text"
                              value={item.personName}
                              onChange={(e) => updateItem(idx, { personName: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Role *</label>
                            <input
                              type="text"
                              value={item.role}
                              onChange={(e) => updateItem(idx, { role: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Organization *</label>
                            <input
                              type="text"
                              value={item.organization}
                              onChange={(e) => updateItem(idx, { organization: e.target.value })}
                              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                            />
                          </div>
                        </div>
                        <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(item.permissionGranted)}
                            onChange={(e) =>
                              updateItem(idx, { permissionGranted: e.target.checked })
                            }
                          />
                          <span>
                            Person granted explicit permission to publish this testimonial
                            (unpublished if unchecked)
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmModal
        open={deleteConfirm !== null}
        title="Remove Entry"
        message="Remove this item from the draft list? Remember to Save Draft or Publish Section afterwards."
        confirmLabel="Remove"
        onConfirm={confirmDeleteItem}
        onCancel={() => setDeleteConfirm(null)}
      />
    </>
  );
}
