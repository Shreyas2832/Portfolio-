import { Link } from 'react-router-dom';

const VARIANTS = {
  primary:
    'bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-white border border-transparent shadow-sm',
  secondary:
    'bg-[var(--bg-elevated)] hover:border-[var(--accent)] text-[var(--text-primary)] border border-[var(--border)]',
  accentSoft:
    'bg-[var(--accent-soft)] hover:brightness-110 text-[var(--accent)] border border-[var(--accent)]/30',
  ghost:
    'bg-transparent hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent',
  danger:
    'bg-red-500/15 hover:bg-red-500/25 text-[var(--error)] border border-[var(--error)]/30',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-5 py-3 text-sm gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  to,
  href,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center rounded-xl font-medium transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap';
  const classes = `${base} ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
