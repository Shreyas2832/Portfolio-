import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

const STYLES = {
  success: {
    wrap: 'bg-emerald-500/10 border-[var(--success)]/35 text-[var(--success)]',
    Icon: CheckCircle2,
  },
  warning: {
    wrap: 'bg-amber-500/10 border-[var(--warning)]/35 text-[var(--warning)]',
    Icon: AlertTriangle,
  },
  error: {
    wrap: 'bg-red-500/10 border-[var(--error)]/35 text-[var(--error)]',
    Icon: XCircle,
  },
  info: {
    wrap: 'bg-[var(--accent-soft)]/50 border-[var(--accent)]/35 text-[var(--accent)]',
    Icon: Info,
  },
};

export function StatusBanner({ type = 'info', title, message, children, className = '' }) {
  if (!message && !children) return null;
  const { wrap, Icon } = STYLES[type] || STYLES.info;

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${wrap} ${className}`}
    >
      <Icon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-semibold text-[var(--text-primary)]">{title}</p>}
        {message && <p className="text-[var(--text-primary)]/90">{message}</p>}
        {children}
      </div>
    </div>
  );
}
