export function TechBadge({ children, variant = 'default', className = '' }) {
  const styles = {
    default:
      'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border)]',
    accent:
      'bg-[var(--accent-soft)]/70 text-[var(--accent)] border border-[var(--accent)]/30',
    success:
      'bg-emerald-500/10 text-[var(--success)] border border-[var(--success)]/30',
    warning:
      'bg-amber-500/10 text-[var(--warning)] border border-[var(--warning)]/30',
    error:
      'bg-red-500/10 text-[var(--error)] border border-[var(--error)]/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium font-mono-tech ${styles[variant] || styles.default} ${className}`}
    >
      {children}
    </span>
  );
}
