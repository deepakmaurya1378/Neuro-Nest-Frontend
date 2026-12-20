/* eslint-disable react/prop-types */
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { FiX } from 'react-icons/fi';
import { intensityLabel } from '../utils/emotions';
import { initials } from '../utils/format';
import Nest from './Nest';

export function Spinner({ className = 'h-5 w-5' }) {
  return (
    <svg className={`animate-spin text-current ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-20" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function LoadingBlock({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-stone-500" role="status">
      <Spinner className="h-5 w-5 text-brand-600" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="title">{title}</h1>
        {subtitle && <p className="mt-2 max-w-xl text-stone-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

// An empty nest, with the section's icon resting in it.
export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <span className="relative mb-4 block w-36 text-brand-600">
        <Nest bowl="#d7f2ec" className="w-full" />
        {Icon && (
          <span className="absolute left-1/2 top-2 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full bg-white text-brand-700 shadow-soft">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
      </span>
      <h3 className="text-lg font-semibold">{title}</h3>
      {children && <p className="mt-1 max-w-sm text-sm text-stone-600">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// Calendar-page tile for a session date.
export function DateTile({ value, muted = false }) {
  const d = new Date(value);
  return (
    <span className="block w-14 shrink-0 overflow-hidden rounded-xl bg-white text-center shadow-soft ring-1 ring-stone-900/10" aria-hidden="true">
      <span className={`block py-0.5 text-xs font-semibold text-white ${muted ? 'bg-stone-500' : 'bg-brand-700'}`}>
        {d.toLocaleDateString([], { month: 'short' })}
      </span>
      <span className="block py-1 text-2xl font-bold leading-8 text-stone-900">{d.getDate()}</span>
    </span>
  );
}

// Ten-step intensity meter. One colour throughout: a strong feeling isn't a "bad" one.
export function Intensity({ value, showLabel = false }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex flex-1 gap-0.5" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={`h-2 flex-1 first:rounded-l-full last:rounded-r-full ${i < value ? 'bg-brand-500' : 'bg-stone-200'}`} />
        ))}
      </span>
      <span className="shrink-0 text-[13px] font-medium text-stone-600">
        <span className="sr-only">Intensity </span>{value}/10{showLabel && `, ${intensityLabel(value).toLowerCase()}`}
      </span>
    </div>
  );
}

export function EmotionBadge({ meta, size = 'md' }) {
  const sizes = { md: 'h-12 w-12 text-2xl', lg: 'h-16 w-16 text-4xl' };
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset ${sizes[size]} ${meta.classes}`} aria-hidden="true">
      {meta.emoji}
    </span>
  );
}

// Shown when a list fails to load, so a failure never looks like an empty list.
export function LoadError({ children, onRetry }) {
  return (
    <Alert>
      <span className="flex flex-wrap items-center justify-between gap-3">
        <span>{children}</span>
        <button type="button" className="btn-secondary btn-sm" onClick={onRetry}>Try again</button>
      </span>
    </Alert>
  );
}

const AVATAR_TONES = [
  'bg-brand-100 text-brand-800',
  'bg-accent-100 text-accent-700',
  'bg-amber-100 text-amber-800',
  'bg-sky-100 text-sky-800',
  'bg-rose-100 text-rose-800',
];

export function Avatar({ name = '', size = 'md' }) {
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg' };
  const tone = AVATAR_TONES[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % AVATAR_TONES.length];
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${sizes[size]} ${tone}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export function Alert({ tone = 'error', children }) {
  const tones = {
    error: 'bg-rose-50 text-rose-700 ring-rose-200',
    info: 'bg-brand-50 text-brand-800 ring-brand-200',
    warning: 'bg-amber-50 text-amber-800 ring-amber-200',
  };
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl px-4 py-3 text-sm ring-1 ring-inset ${tones[tone]}`}>
      {children}
    </div>
  );
}

// Accessible modal: closes on Escape / backdrop click, moves focus inside, locks page scroll.
export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  const panelRef = useRef(null);
  // Keep the latest onClose without re-running the open/close effect (which moves focus).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    const onKey = (e) => e.key === 'Escape' && onCloseRef.current?.();
    document.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const focusable = panelRef.current?.querySelector('input, select, textarea, button:not([data-close])');
    (focusable || panelRef.current)?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  const widths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg' };

  // Rendered on <body>: an animated ancestor would otherwise trap the fixed overlay inside it.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div className="absolute inset-0 bg-brand-950/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`card relative flex max-h-full w-full flex-col ${widths[size]} animate-scale-in outline-none`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-stone-100 px-5 py-4">
          <h2 id="modal-title" className="text-lg font-semibold">
            {title}
          </h2>
          <button type="button" data-close className="icon-btn -mr-2 -mt-1" onClick={onClose} aria-label="Close">
            <FiX className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-stone-100 px-5 py-3">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
