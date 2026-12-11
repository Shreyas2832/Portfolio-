import { useState } from 'react';
import { Github, Linkedin, Mail, MapPin, Phone, Send } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { api } from '../../services/api';
import { SeoHead } from '../../components/common/SeoHead';
import { Button } from '../../components/common/Button';
import { StatusBanner } from '../../components/common/StatusBanner';
import { isValidEmail, isValidHttpOrUploadUrl } from '../../utils/helpers';

export function ContactPage() {
  const { portfolio, contactConfigured } = usePortfolio();
  const profile = portfolio?.profile || {};

  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const hasEmail = isValidEmail(profile.email);
  const hasGithub = isValidHttpOrUploadUrl(profile.githubUrl);
  const hasLinkedin = isValidHttpOrUploadUrl(profile.linkedinUrl);
  const hasPhone = Boolean(profile.showPhone && profile.phone?.trim());

  const validate = () => {
    const errs = {};
    if (form.name.trim().length < 2) {
      errs.name = 'Please enter your name (at least 2 characters).';
    }
    if (!isValidEmail(form.email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (form.message.trim().length < 10) {
      errs.message = 'Please enter a message of at least 10 characters.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await api.submitContact(form);
      setStatus({
        type: 'success',
        message: res.message || 'Your message was sent successfully.',
      });
      setForm({ name: '', email: '', message: '', website: '' });
      setFieldErrors({});
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err.message ||
          'Unable to send message right now. Please use the direct email link instead.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact — Software Engineer Portfolio"
        description="Get in touch for software engineering roles, freelance projects, or technical collaboration."
      />

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16 space-y-10">
        <div className="space-y-3">
          <p className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent)]">
            Get in Touch
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold">Contact</h1>
          <p className="text-[var(--text-secondary)] max-w-2xl">
            Open to discussing software engineering roles, backend/full-stack collaboration, and
            interesting technical problems.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.35fr]">
          {/* Direct Contact Details */}
          <div className="space-y-4">
            <div className="surface-card p-6 space-y-5">
              <h2 className="text-lg font-semibold">Direct Channels</h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">Professional Email</p>
                    {hasEmail ? (
                      <a
                        href={`mailto:${profile.email}`}
                        className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)] break-all"
                      >
                        {profile.email}
                      </a>
                    ) : (
                      <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                        {profile.email || '[YOUR EMAIL]'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">Location</p>
                    <p className="font-medium text-[var(--text-primary)]">
                      {profile.location || 'Mumbai, India'}
                    </p>
                  </div>
                </div>

                {hasPhone && (
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">Phone</p>
                      <a
                        href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                        className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {profile.phone}
                      </a>
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-[var(--border)] flex flex-wrap gap-3">
                  {hasLinkedin ? (
                    <Button
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="secondary"
                      size="sm"
                    >
                      <Linkedin className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                      LinkedIn
                    </Button>
                  ) : (
                    <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                      [YOUR LINKEDIN URL]
                    </span>
                  )}

                  {hasGithub ? (
                    <Button
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="secondary"
                      size="sm"
                    >
                      <Github className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                      GitHub
                    </Button>
                  ) : (
                    <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                      [YOUR GITHUB URL]
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="surface-card p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">Send a Message</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Fill out the form below and your inquiry will be delivered directly.
              </p>
            </div>

            {!contactConfigured && (
              <StatusBanner
                type="warning"
                title="Direct Email Fallback Active"
                message="Server email delivery (SMTP) is not yet configured in server/.env. You can still reach out directly via email."
              >
                {hasEmail && (
                  <div className="pt-2">
                    <Button
                      href={`mailto:${profile.email}?subject=${encodeURIComponent('Portfolio Inquiry')}`}
                      variant="secondary"
                      size="sm"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      Email {profile.email} Directly
                    </Button>
                  </div>
                )}
              </StatusBanner>
            )}

            {status.message && <StatusBanner type={status.type} message={status.message} />}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Honeypot field hidden from screen readers and users */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
                >
                  Name <span className="text-[var(--error)]">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Your full name"
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-[var(--error)]">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
                >
                  Email <span className="text-[var(--error)]">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@company.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-[var(--error)]">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
                >
                  Message <span className="text-[var(--error)]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Tell me about the role, project, or question..."
                  aria-invalid={Boolean(fieldErrors.message)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
                {fieldErrors.message && (
                  <p className="mt-1 text-xs text-[var(--error)]">{fieldErrors.message}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Button type="submit" disabled={submitting}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </Button>

                {hasEmail && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]"
                  >
                    Or open in email client →
                  </a>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
