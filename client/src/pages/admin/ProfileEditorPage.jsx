import { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  FileText,
  Globe,
  Lock,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { api } from '../../services/api';
import { usePortfolio } from '../../context/PortfolioContext';
import { SeoHead } from '../../components/common/SeoHead';
import { Button } from '../../components/common/Button';
import { StatusBanner } from '../../components/common/StatusBanner';
import { isValidEmail, isValidHttpOrUploadUrl } from '../../utils/helpers';

export function ProfileEditorPage() {
  const { reloadPortfolio } = usePortfolio();
  const [form, setForm] = useState(null);
  const [savedSnapshot, setSavedSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const loadState = useCallback(async () => {
    setLoading(true);
    try {
      const state = await api.getAdminState();
      setForm(state.draft.profile);
      setSavedSnapshot(state.draft.profile);
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to load profile.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateNowField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      currentlyBuilding: { ...(prev.currentlyBuilding || {}), [field]: value },
    }));
  };

  const validateClient = () => {
    if (!form.name?.trim()) return 'Name is required.';
    if (!form.title?.trim()) return 'Professional title is required.';
    if (!form.location?.trim()) return 'Location is required.';
    if (!form.shortIntro?.trim()) return 'Short introduction is required.';
    if (form.email && form.email !== '[YOUR EMAIL]' && !isValidEmail(form.email)) {
      return 'Please enter a valid email address.';
    }
    for (const [label, val] of [
      ['GitHub URL', form.githubUrl],
      ['LinkedIn URL', form.linkedinUrl],
    ]) {
      if (val && !/^\[YOUR [A-Z0-9_ ]+\]$/.test(val) && !isValidHttpOrUploadUrl(val)) {
        return `${label} must start with http:// or https://`;
      }
    }
    if (form.resumeUrl && !isValidHttpOrUploadUrl(form.resumeUrl)) {
      return 'Resume URL must be a valid http(s) URL or uploaded PDF path.';
    }
    if (form.profilePhotoUrl && !isValidHttpOrUploadUrl(form.profilePhotoUrl)) {
      return 'Profile photo URL must be a valid http(s) URL or uploaded image path.';
    }
    return '';
  };

  const handleSaveDraft = async (e) => {
    if (e) e.preventDefault();
    setStatus({ type: '', message: '' });
    const clientErr = validateClient();
    if (clientErr) {
      setStatus({ type: 'error', message: clientErr });
      return false;
    }

    setSaving(true);
    try {
      const res = await api.saveProfile(form);
      setForm(res.state.draft.profile);
      setSavedSnapshot(res.state.draft.profile);
      setStatus({
        type: 'success',
        message: 'Profile changes saved to draft. Use Preview Draft or Publish to push live.',
      });
      return true;
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to save profile.' });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndPublish = async () => {
    const ok = await handleSaveDraft();
    if (!ok) return;
    try {
      await api.publish({ section: 'profile' });
      setStatus({ type: 'success', message: 'Profile saved and published to the live website!' });
      await reloadPortfolio();
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to publish profile.' });
    }
  };

  const handleUnpublishProfile = async () => {
    setStatus({ type: '', message: '' });
    try {
      await api.unpublish({ section: 'profile' });
      setStatus({
        type: 'warning',
        message: 'Profile section unpublished from public view (draft preserved).',
      });
      await reloadPortfolio();
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to unpublish profile.' });
    }
  };

  const handleCancel = () => {
    setForm(savedSnapshot);
    setStatus({ type: 'info', message: 'Unsaved form changes reverted.' });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await api.uploadImage(file);
      updateField('profilePhotoUrl', res.url);
      setStatus({ type: 'success', message: 'Profile photo uploaded. Click Save Draft to keep it.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Image upload failed.' });
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await api.uploadResume(file);
      setForm((prev) => ({
        ...prev,
        resumeUrl: res.url,
        resumeOriginalName: res.originalName,
      }));
      setStatus({
        type: 'success',
        message: 'Resume PDF uploaded. Click Save Draft or Save & Publish to apply.',
      });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Resume upload failed.' });
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  if (loading || !form) {
    return <div className="h-64 rounded-[14px] bg-[var(--bg-card)] animate-pulse" />;
  }

  return (
    <>
      <SeoHead title="Enter Information — Profile Editor" />

      <div className="space-y-8 max-w-4xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Enter Information</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Edit your core profile, bio, contact links, photo, resume, and Currently Building
              updates. Need projects, skills, or experience?{' '}
              <a href="/admin/projects" className="text-[var(--accent)] hover:underline">
                Projects Manager
              </a>{' '}
              &bull;{' '}
              <a href="/admin/content" className="text-[var(--accent)] hover:underline">
                Content Manager
              </a>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button to="/?preview=1" variant="secondary" size="sm">
              <Eye className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              Preview
            </Button>
            <Button variant="secondary" size="sm" onClick={handleCancel}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Cancel
            </Button>
            <Button variant="secondary" size="sm" onClick={handleSaveDraft} disabled={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? 'Saving...' : 'Save Draft'}
            </Button>
            <Button size="sm" onClick={handleSaveAndPublish} disabled={saving}>
              <Globe className="h-4 w-4" aria-hidden="true" />
              Publish
            </Button>
          </div>
        </div>

        {status.message && <StatusBanner type={status.type} message={status.message} />}

        <form onSubmit={handleSaveDraft} className="space-y-6">
          {/* Identity & Hero */}
          <section className="surface-card p-6 space-y-5">
            <h2 className="text-lg font-semibold">1. Identity & Hero Section</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-name" className="block text-sm font-medium mb-1.5">
                  Full Name <span className="text-[var(--error)]">*</span>
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="prof-title" className="block text-sm font-medium mb-1.5">
                  Professional Title <span className="text-[var(--error)]">*</span>
                </label>
                <input
                  id="prof-title"
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Software Engineer"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="prof-location" className="block text-sm font-medium mb-1.5">
                  Location <span className="text-[var(--error)]">*</span>
                </label>
                <input
                  id="prof-location"
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="Mumbai, India"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-intro" className="block text-sm font-medium mb-1.5">
                One-Line Introduction <span className="text-[var(--error)]">*</span>
              </label>
              <input
                id="prof-intro"
                type="text"
                required
                value={form.shortIntro}
                onChange={(e) => updateField('shortIntro', e.target.value)}
                placeholder="e.g. Building resilient full-stack web apps and distributed APIs in Node.js and React."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
              />
            </div>
          </section>

          {/* Profile Photo */}
          <section className="surface-card p-6 space-y-4">
            <h2 className="text-lg font-semibold">2. Profile Photo (Optional)</h2>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              {isValidHttpOrUploadUrl(form.profilePhotoUrl) ? (
                <img
                  src={form.profilePhotoUrl}
                  alt="Profile preview"
                  className="h-24 w-24 rounded-2xl object-cover border border-[var(--border)]"
                />
              ) : (
                <div className="h-24 w-24 rounded-2xl border border-dashed border-[var(--border)] flex items-center justify-center text-xs text-[var(--text-muted)]">
                  No Photo
                </div>
              )}

              <div className="flex-1 space-y-3 w-full">
                <div className="flex flex-wrap gap-2.5">
                  <label className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm font-medium cursor-pointer hover:border-[var(--accent)]">
                    <Upload className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>{uploadingPhoto ? 'Uploading...' : 'Upload Image (PNG/JPG/WEBP)'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="sr-only"
                      onChange={handlePhotoUpload}
                      disabled={uploadingPhoto}
                    />
                  </label>
                  {form.profilePhotoUrl && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => updateField('profilePhotoUrl', '')}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </Button>
                  )}
                </div>

                <div>
                  <label htmlFor="prof-photo-url" className="block text-xs text-[var(--text-muted)] mb-1">
                    Or paste an image URL
                  </label>
                  <input
                    id="prof-photo-url"
                    type="text"
                    value={form.profilePhotoUrl}
                    onChange={(e) => updateField('profilePhotoUrl', e.target.value)}
                    placeholder="https://example.com/avatar.jpg"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* About Me */}
          <section className="surface-card p-6 space-y-4">
            <h2 className="text-lg font-semibold">3. About Page Content</h2>
            <div>
              <label htmlFor="prof-bio" className="block text-sm font-medium mb-1.5">
                Short Bio (2–4 sentences)
              </label>
              <textarea
                id="prof-bio"
                rows={4}
                value={form.aboutBio}
                onChange={(e) => updateField('aboutBio', e.target.value)}
                placeholder="Summarize your engineering focus, experience, and approach to software."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-bg" className="block text-sm font-medium mb-1.5">
                  Background & Interests (Optional)
                </label>
                <textarea
                  id="prof-bg"
                  rows={3}
                  value={form.background}
                  onChange={(e) => updateField('background', e.target.value)}
                  placeholder="How you got into software engineering and areas that interest you."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="prof-enjoy" className="block text-sm font-medium mb-1.5">
                  What I Enjoy Building (Optional)
                </label>
                <textarea
                  id="prof-enjoy"
                  rows={3}
                  value={form.enjoyBuilding}
                  onChange={(e) => updateField('enjoyBuilding', e.target.value)}
                  placeholder="e.g. Developer tools, clean APIs, fast web interfaces."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="prof-focus" className="block text-sm font-medium mb-1.5">
                  Current Focus (Optional)
                </label>
                <textarea
                  id="prof-focus"
                  rows={3}
                  value={form.currentFocus}
                  onChange={(e) => updateField('currentFocus', e.target.value)}
                  placeholder="e.g. Distributed systems, system design, and TypeScript tooling."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="prof-opps" className="block text-sm font-medium mb-1.5">
                  Opportunities Open To (Optional)
                </label>
                <textarea
                  id="prof-opps"
                  rows={3}
                  value={form.opportunities}
                  onChange={(e) => updateField('opportunities', e.target.value)}
                  placeholder="e.g. Full-time Software Engineer roles in Mumbai or remote."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Contact & Links */}
          <section id="contact" className="surface-card p-6 space-y-4">
            <h2 className="text-lg font-semibold">4. Contact & Social Links</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-email" className="block text-sm font-medium mb-1.5">
                  Public Email
                </label>
                <input
                  id="prof-email"
                  type="text"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="prof-github" className="block text-sm font-medium mb-1.5">
                  GitHub URL
                </label>
                <input
                  id="prof-github"
                  type="text"
                  value={form.githubUrl}
                  onChange={(e) => updateField('githubUrl', e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="prof-linkedin" className="block text-sm font-medium mb-1.5">
                  LinkedIn URL
                </label>
                <input
                  id="prof-linkedin"
                  type="text"
                  value={form.linkedinUrl}
                  onChange={(e) => updateField('linkedinUrl', e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-sm font-medium mb-1.5">
                  Phone Number (Optional)
                </label>
                <input
                  id="prof-phone"
                  type="text"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
                <label className="mt-2 inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.showPhone)}
                    onChange={(e) => updateField('showPhone', e.target.checked)}
                    className="rounded border-[var(--border)]"
                  />
                  <span>Explicitly publish phone number on public Contact page</span>
                </label>
              </div>
            </div>
          </section>

          {/* Resume */}
          <section className="surface-card p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <FileText className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              5. Resume PDF or Link
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm font-medium cursor-pointer hover:border-[var(--accent)]">
                <Upload className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>{uploadingResume ? 'Uploading PDF...' : 'Upload Resume (PDF, max 5 MB)'}</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="sr-only"
                  onChange={handleResumeUpload}
                  disabled={uploadingResume}
                />
              </label>

              {form.resumeUrl && (
                <>
                  <a
                    href={form.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    Preview Current Resume ({form.resumeOriginalName || 'PDF'})
                  </a>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, resumeUrl: '', resumeOriginalName: '' }))
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear Resume
                  </Button>
                </>
              )}
            </div>

            <div>
              <label htmlFor="prof-resume-url" className="block text-xs text-[var(--text-muted)] mb-1">
                Or paste an external resume URL (Google Drive / Dropbox / hosted PDF)
              </label>
              <input
                id="prof-resume-url"
                type="text"
                value={form.resumeUrl}
                onChange={(e) => updateField('resumeUrl', e.target.value)}
                placeholder="https://example.com/resume.pdf"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm"
              />
            </div>
          </section>

          {/* Currently Building / Now Section */}
          <section className="surface-card p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Sparkles className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              6. Currently Building / Now Section (Optional)
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Leave title blank to hide this section from the public homepage.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="now-title" className="block text-sm font-medium mb-1.5">
                  Current Project / Focus Title
                </label>
                <input
                  id="now-title"
                  type="text"
                  value={form.currentlyBuilding?.title || ''}
                  onChange={(e) => updateNowField('title', e.target.value)}
                  placeholder="e.g. Building an open-source job queue monitor"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="now-updated" className="block text-sm font-medium mb-1.5">
                  Updated Label (e.g. Dec 2026)
                </label>
                <input
                  id="now-updated"
                  type="text"
                  value={form.currentlyBuilding?.updatedAt || ''}
                  onChange={(e) => updateNowField('updatedAt', e.target.value)}
                  placeholder="Dec 2026"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="now-desc" className="block text-sm font-medium mb-1.5">
                Short Update
              </label>
              <textarea
                id="now-desc"
                rows={2}
                value={form.currentlyBuilding?.description || ''}
                onChange={(e) => updateNowField('description', e.target.value)}
                placeholder="Briefly describe what you are actively exploring or building right now."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="now-link" className="block text-sm font-medium mb-1.5">
                Optional Link
              </label>
              <input
                id="now-link"
                type="text"
                value={form.currentlyBuilding?.link || ''}
                onChange={(e) => updateNowField('link', e.target.value)}
                placeholder="https://github.com/username/current-project"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm"
              />
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button variant="danger" size="sm" onClick={handleUnpublishProfile}>
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Unpublish Profile
            </Button>

            <div className="flex flex-wrap gap-2.5">
              <Button variant="secondary" onClick={handleCancel}>
                Cancel
              </Button>
              <Button type="submit" variant="secondary" disabled={saving}>
                <Save className="h-4 w-4" aria-hidden="true" />
                Save Draft
              </Button>
              <Button onClick={handleSaveAndPublish} disabled={saving}>
                <Globe className="h-4 w-4" aria-hidden="true" />
                Save & Publish
              </Button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
