import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  Globe,
  Lock,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { api } from '../../services/api';
import { usePortfolio } from '../../context/PortfolioContext';
import { SeoHead } from '../../components/common/SeoHead';
import { Button } from '../../components/common/Button';
import { TechBadge } from '../../components/common/Badge';
import { StatusBanner } from '../../components/common/StatusBanner';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { isValidHttpOrUploadUrl, slugify } from '../../utils/helpers';

function createEmptyProject() {
  return {
    title: '',
    slug: '',
    category: 'Full-Stack',
    completionDate: 'Ongoing',
    shortDescription: '',
    longDescription: '',
    problem: '',
    targetUsers: '',
    role: '',
    featuresText: '',
    techStackText: '',
    decisionsText: '',
    challenges: [],
    screenshotUrl: '',
    screenshots: [],
    results: '',
    learnings: '',
    futureImprovements: '',
    liveDemoUrl: '',
    githubUrl: '',
    featured: false,
    status: 'draft',
  };
}

function toFormModel(proj) {
  return {
    ...proj,
    featuresText: (proj.features || []).join('\n'),
    techStackText: (proj.techStack || []).join(', '),
    decisionsText: (proj.technicalDecisions || []).join('\n'),
    challenges: proj.challenges || [],
  };
}

function toPayload(form) {
  const splitLines = (str) =>
    String(str || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  const splitCommas = (str) =>
    String(str || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  return {
    title: form.title.trim(),
    slug: form.slug.trim(),
    category: form.category.trim() || 'Full-Stack',
    completionDate: form.completionDate.trim() || 'Ongoing',
    shortDescription: form.shortDescription.trim(),
    longDescription: form.longDescription.trim(),
    problem: form.problem.trim(),
    targetUsers: form.targetUsers.trim(),
    role: form.role.trim(),
    features: splitLines(form.featuresText),
    techStack: splitCommas(form.techStackText),
    technicalDecisions: splitLines(form.decisionsText),
    challenges: (form.challenges || []).filter(
      (c) => c.challenge?.trim() && c.solution?.trim()
    ),
    screenshotUrl: form.screenshotUrl.trim(),
    screenshots: (form.screenshots || []).filter(Boolean),
    results: form.results.trim(),
    learnings: form.learnings.trim(),
    futureImprovements: form.futureImprovements.trim(),
    liveDemoUrl: form.liveDemoUrl.trim(),
    githubUrl: form.githubUrl.trim(),
    featured: Boolean(form.featured),
    status: form.status === 'published' ? 'published' : 'draft',
  };
}

export function ProjectsManagerPage() {
  const { reloadPortfolio } = usePortfolio();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null); // null = list view, 'new' = creating, or project id
  const [form, setForm] = useState(createEmptyProject());
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const state = await api.getAdminState();
      setProjects([...(state.draft.projects || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to load projects.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const startNew = () => {
    setEditingId('new');
    setForm(createEmptyProject());
    setSlugTouched(false);
    setStatus({ type: '', message: '' });
  };

  const startEdit = (project) => {
    setEditingId(project.id);
    setForm(toFormModel(project));
    setSlugTouched(true);
    setStatus({ type: '', message: '' });
  };

  const handleTitleChange = (val) => {
    setForm((prev) => ({
      ...prev,
      title: val,
      slug: !slugTouched ? slugify(val) : prev.slug,
    }));
  };

  const validateProjectForm = () => {
    if (!form.title.trim()) return 'Project title is required.';
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())) {
      return 'Slug must contain only lowercase letters, numbers, and hyphens.';
    }
    if (!form.shortDescription.trim()) return 'Short description is required.';
    for (const [label, val] of [
      ['Screenshot URL', form.screenshotUrl],
      ['Live Demo URL', form.liveDemoUrl],
      ['GitHub URL', form.githubUrl],
    ]) {
      if (val.trim() && !isValidHttpOrUploadUrl(val.trim())) {
        return `${label} must be a valid http(s) URL or uploaded file path.`;
      }
    }
    return '';
  };

  const saveProject = async (publishImmediately = false) => {
    setStatus({ type: '', message: '' });
    const errMsg = validateProjectForm();
    if (errMsg) {
      setStatus({ type: 'error', message: errMsg });
      return;
    }

    setSaving(true);
    try {
      const payload = toPayload(form);
      if (publishImmediately) payload.status = 'published';

      let savedProject;
      if (editingId === 'new') {
        const res = await api.createProject(payload);
        savedProject = res.project;
      } else {
        const res = await api.updateProject(editingId, payload);
        savedProject = res.project;
      }

      if (publishImmediately && savedProject?.id) {
        await api.publish({ projectId: savedProject.id });
        setStatus({
          type: 'success',
          message: `Project "${savedProject.title}" saved and published!`,
        });
      } else {
        setStatus({
          type: 'success',
          message: `Project "${savedProject.title}" saved to draft.`,
        });
      }

      await loadProjects();
      await reloadPortfolio();
      setEditingId(null);
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to save project.' });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (project) => {
    setStatus({ type: '', message: '' });
    try {
      if (project.status === 'published') {
        await api.unpublish({ projectId: project.id });
        setStatus({ type: 'warning', message: `"${project.title}" unpublished to draft.` });
      } else {
        await api.publish({ projectId: project.id });
        setStatus({ type: 'success', message: `"${project.title}" published live!` });
      }
      await loadProjects();
      await reloadPortfolio();
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to update publish status.' });
    }
  };

  const handleMove = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setProjects(copy);
    try {
      await api.reorderProjects(copy.map((p) => p.id));
      await api.publish({ section: 'projects' });
      await reloadPortfolio();
      setStatus({ type: 'success', message: 'Project order updated.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Reorder failed.' });
      loadProjects();
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteProject(deleteTarget.id);
      setStatus({ type: 'success', message: `Deleted "${deleteTarget.title}".` });
      setDeleteTarget(null);
      await loadProjects();
      await reloadPortfolio();
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to delete project.' });
    } finally {
      setDeleting(false);
    }
  };

  const handleScreenshotUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setForm((prev) => ({ ...prev, screenshotUrl: res.url }));
      setStatus({ type: 'success', message: 'Screenshot uploaded. Save project to apply.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Upload failed.' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const addChallenge = () => {
    setForm((prev) => ({
      ...prev,
      challenges: [...(prev.challenges || []), { challenge: '', solution: '' }],
    }));
  };

  const updateChallenge = (idx, key, val) => {
    setForm((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c, i) => (i === idx ? { ...c, [key]: val } : c)),
    }));
  };

  const removeChallenge = (idx) => {
    setForm((prev) => ({
      ...prev,
      challenges: prev.challenges.filter((_, i) => i !== idx),
    }));
  };

  return (
    <>
      <SeoHead title="Projects Manager — Admin CMS" />

      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Projects Manager</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Create, edit, reorder, preview, publish, or delete portfolio projects and case studies.
            </p>
          </div>

          {!editingId ? (
            <div className="flex flex-wrap gap-2">
              <Button to="/projects?preview=1" variant="secondary" size="sm">
                <Eye className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                Preview Projects
              </Button>
              <Button onClick={startNew}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Project
              </Button>
            </div>
          ) : (
            <Button variant="secondary" onClick={() => setEditingId(null)}>
              <X className="h-4 w-4" aria-hidden="true" />
              Back to List
            </Button>
          )}
        </div>

        {status.message && <StatusBanner type={status.type} message={status.message} />}

        {editingId ? (
          <div className="surface-card p-6 sm:p-8 space-y-6 max-w-4xl">
            <h2 className="text-xl font-semibold">
              {editingId === 'new' ? 'New Project' : `Edit: ${form.title}`}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="proj-title" className="block text-sm font-medium mb-1.5">
                  Project Title <span className="text-[var(--error)]">*</span>
                </label>
                <input
                  id="proj-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Distributed Task Queue"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="proj-slug" className="block text-sm font-medium mb-1.5">
                  URL Slug <span className="text-[var(--error)]">*</span>
                </label>
                <input
                  id="proj-slug"
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm((p) => ({ ...p, slug: e.target.value.toLowerCase() }));
                  }}
                  placeholder="distributed-task-queue"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 font-mono-tech text-sm"
                />
              </div>

              <div>
                <label htmlFor="proj-category" className="block text-sm font-medium mb-1.5">
                  Category
                </label>
                <input
                  id="proj-category"
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  placeholder="Full-Stack / Backend / Frontend / DevOps"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="proj-date" className="block text-sm font-medium mb-1.5">
                  Completion Date or “Ongoing”
                </label>
                <input
                  id="proj-date"
                  type="text"
                  value={form.completionDate}
                  onChange={(e) => setForm((p) => ({ ...p, completionDate: e.target.value }))}
                  placeholder="Ongoing or Nov 2026"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="proj-short" className="block text-sm font-medium mb-1.5">
                Short Description <span className="text-[var(--error)]">*</span>
              </label>
              <textarea
                id="proj-short"
                rows={2}
                value={form.shortDescription}
                onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))}
                placeholder="1–2 sentence summary shown on project cards."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
              />
            </div>

            {/* Screenshot */}
            <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
              <p className="text-sm font-medium">Project Screenshot / GIF / Demo Image</p>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-medium cursor-pointer hover:border-[var(--accent)]">
                  <Upload className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="sr-only"
                    onChange={handleScreenshotUpload}
                    disabled={uploading}
                  />
                </label>
                <input
                  type="text"
                  aria-label="Screenshot URL"
                  value={form.screenshotUrl}
                  onChange={(e) => setForm((p) => ({ ...p, screenshotUrl: e.target.value }))}
                  placeholder="Or paste screenshot/GIF URL (https://...)"
                  className="flex-1 min-w-[220px] rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm"
                />
              </div>
              {isValidHttpOrUploadUrl(form.screenshotUrl) && (
                <img
                  src={form.screenshotUrl}
                  alt="Project screenshot preview"
                  className="h-36 rounded-lg border border-[var(--border)] object-cover"
                />
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="proj-role" className="block text-sm font-medium mb-1.5">
                  Your Role / Contribution
                </label>
                <input
                  id="proj-role"
                  type="text"
                  value={form.role}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                  placeholder="e.g. Solo Engineer / Backend Architect"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="proj-users" className="block text-sm font-medium mb-1.5">
                  Target Users
                </label>
                <input
                  id="proj-users"
                  type="text"
                  value={form.targetUsers}
                  onChange={(e) => setForm((p) => ({ ...p, targetUsers: e.target.value }))}
                  placeholder="e.g. Backend developers & DevOps teams"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="proj-demo" className="block text-sm font-medium mb-1.5">
                  Live Demo URL
                </label>
                <input
                  id="proj-demo"
                  type="text"
                  value={form.liveDemoUrl}
                  onChange={(e) => setForm((p) => ({ ...p, liveDemoUrl: e.target.value }))}
                  placeholder="https://app.example.com"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="proj-github" className="block text-sm font-medium mb-1.5">
                  GitHub Repository URL
                </label>
                <input
                  id="proj-github"
                  type="text"
                  value={form.githubUrl}
                  onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
                  placeholder="https://github.com/username/repo"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="proj-tech" className="block text-sm font-medium mb-1.5">
                Tech Stack (comma-separated)
              </label>
              <input
                id="proj-tech"
                type="text"
                value={form.techStackText}
                onChange={(e) => setForm((p) => ({ ...p, techStackText: e.target.value }))}
                placeholder="React, Node.js, Express, PostgreSQL, Docker"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 font-mono-tech text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="proj-overview" className="block text-sm font-medium mb-1.5">
                  Overview (Case Study)
                </label>
                <textarea
                  id="proj-overview"
                  rows={4}
                  value={form.longDescription}
                  onChange={(e) => setForm((p) => ({ ...p, longDescription: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="proj-problem" className="block text-sm font-medium mb-1.5">
                  Problem It Solves
                </label>
                <textarea
                  id="proj-problem"
                  rows={4}
                  value={form.problem}
                  onChange={(e) => setForm((p) => ({ ...p, problem: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="proj-features" className="block text-sm font-medium mb-1.5">
                  Main Features (one per line)
                </label>
                <textarea
                  id="proj-features"
                  rows={4}
                  value={form.featuresText}
                  onChange={(e) => setForm((p) => ({ ...p, featuresText: e.target.value }))}
                  placeholder="Real-time webhook delivery&#10;Role-based access control"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="proj-decisions" className="block text-sm font-medium mb-1.5">
                  Important Technical Decisions (one per line)
                </label>
                <textarea
                  id="proj-decisions"
                  rows={4}
                  value={form.decisionsText}
                  onChange={(e) => setForm((p) => ({ ...p, decisionsText: e.target.value }))}
                  placeholder="Used Redis streams instead of polling for lower latency"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            {/* Challenges & Solutions */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Challenges & Solutions</span>
                <Button size="sm" variant="secondary" onClick={addChallenge}>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Challenge
                </Button>
              </div>
              {(form.challenges || []).map((item, idx) => (
                <div
                  key={idx}
                  className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-[1fr_1fr_auto]"
                >
                  <input
                    type="text"
                    placeholder="Challenge faced..."
                    value={item.challenge}
                    onChange={(e) => updateChallenge(idx, 'challenge', e.target.value)}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="How you solved it..."
                    value={item.solution}
                    onChange={(e) => updateChallenge(idx, 'solution', e.target.value)}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm"
                  />
                  <Button variant="danger" size="sm" onClick={() => removeChallenge(idx)}>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="proj-results" className="block text-sm font-medium mb-1.5">
                  Verified Results (Leave empty if unverified)
                </label>
                <textarea
                  id="proj-results"
                  rows={3}
                  value={form.results}
                  onChange={(e) => setForm((p) => ({ ...p, results: e.target.value }))}
                  placeholder="Only enter measured metrics"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="proj-learnings" className="block text-sm font-medium mb-1.5">
                  What I Learned
                </label>
                <textarea
                  id="proj-learnings"
                  rows={3}
                  value={form.learnings}
                  onChange={(e) => setForm((p) => ({ ...p, learnings: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="proj-future" className="block text-sm font-medium mb-1.5">
                  Future Improvements
                </label>
                <textarea
                  id="proj-future"
                  rows={3}
                  value={form.futureImprovements}
                  onChange={(e) => setForm((p) => ({ ...p, futureImprovements: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.featured)}
                  onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                />
                <span>Mark as Featured Project (shown on Home page)</span>
              </label>

              <div className="flex items-center gap-2 text-sm">
                <label htmlFor="proj-status" className="font-medium">
                  Visibility:
                </label>
                <select
                  id="proj-status"
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-1.5 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setEditingId(null)}>
                Cancel
              </Button>
              <Button variant="secondary" onClick={() => saveProject(false)} disabled={saving}>
                <Save className="h-4 w-4" aria-hidden="true" />
                Save Draft
              </Button>
              <Button onClick={() => saveProject(true)} disabled={saving}>
                <Globe className="h-4 w-4" aria-hidden="true" />
                Save & Publish
              </Button>
            </div>
          </div>
        ) : loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-[14px] bg-[var(--bg-card)] animate-pulse" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="surface-card p-10 text-center space-y-3">
            <p className="text-[var(--text-secondary)]">No projects yet. Add your first project.</p>
            <Button onClick={startNew}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Project
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((proj, index) => (
              <div
                key={proj.id}
                className="surface-card p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-[var(--text-primary)]">{proj.title}</h2>
                    <TechBadge variant={proj.status === 'published' ? 'success' : 'warning'}>
                      {proj.status}
                    </TechBadge>
                    {proj.featured && (
                      <TechBadge variant="accent">
                        <Star className="h-3 w-3 mr-1" aria-hidden="true" />
                        Featured
                      </TechBadge>
                    )}
                    <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                      /{proj.slug}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] line-clamp-1">
                    {proj.shortDescription}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0}
                    className="p-2 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] disabled:opacity-40 cursor-pointer"
                    aria-label={`Move ${proj.title} up`}
                    title="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 1)}
                    disabled={index === projects.length - 1}
                    className="p-2 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] disabled:opacity-40 cursor-pointer"
                    aria-label={`Move ${proj.title} down`}
                    title="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <Button
                    to={`/projects/${proj.slug}?preview=1`}
                    variant="ghost"
                    size="sm"
                    title="Preview project"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleTogglePublish(proj)}
                  >
                    {proj.status === 'published' ? (
                      <>
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                        Publish
                      </>
                    )}
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => startEdit(proj)}>
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteTarget(proj)}
                    aria-label={`Delete ${proj.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"? This removes it from both draft and live portfolio.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </>
  );
}
