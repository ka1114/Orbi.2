import React from 'react';
import { AlertCircle, CheckCircle2, ChevronRight, Loader2, X } from 'lucide-react';
import { OrbitalEmptyVisual } from '../visuals/OrbitalVisuals.tsx';
import { BannerOrbitalSculpture } from '../visuals/DashboardOrbitalDecor.tsx';

interface OrbiButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'fuchsia' | 'white' | 'outlineWhite' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  loading?: boolean;
}

export function OrbiButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  disabled,
  children,
  ...props
}: OrbiButtonProps) {
  const sizeClass =
    size === 'sm' ? 'px-4 py-2 text-sm' : 'px-5 py-2.5 text-[15px]';

  const variantClass =
    variant === 'primary'
      ? 'bg-gradient-to-b from-[#4F0A82] to-[#3B0663] hover:from-[#5D0C96] hover:to-[#2B044F] text-white border border-transparent shadow-[0_6px_16px_-8px_rgba(67,7,110,0.52),inset_0_1px_0_rgba(255,255,255,0.18)] hover:shadow-[0_10px_22px_-10px_rgba(67,7,110,0.62),inset_0_1px_0_rgba(255,255,255,0.22)]'
      : variant === 'fuchsia'
        ? 'bg-gradient-to-r from-[#6E129C] to-[#C026D3] hover:from-[#55087C] hover:to-[#A21CAF] text-white border border-transparent shadow-[0_8px_20px_-8px_rgba(192,38,211,0.45),inset_0_1px_0_rgba(255,255,255,0.22)]'
        : variant === 'white'
          ? 'bg-white hover:bg-[#FAF6FF] text-[#2B044F] border border-white/80 font-semibold shadow-[0_8px_20px_-10px_rgba(26,5,48,0.34),inset_0_1px_0_#FFFFFF]'
          : variant === 'outlineWhite'
            ? 'bg-white/10 hover:bg-white/18 text-white border border-white/38 backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
            : variant === 'secondary'
              ? 'bg-gradient-to-b from-[#FFFFFF] to-[#FAF7FD] hover:from-[#FFFFFF] hover:to-[#F3ECFC] text-[#1A0B2E] border border-[#DDD1EE] hover:border-[#8B6CE8]/75 shadow-[0_4px_12px_-8px_rgba(43,4,79,0.22),inset_0_1px_0_#FFFFFF]'
              : variant === 'danger'
                ? 'bg-white hover:bg-red-50 text-red-700 border border-red-200 shadow-[0_2px_8px_-6px_rgba(220,38,38,0.2)]'
                : 'bg-transparent hover:bg-[#F3ECFC] text-[#43076E] border border-transparent';

  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-[8px] transition-all duration-150 ease-out active:scale-[0.985] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6CE8]/55 ${sizeClass} ${variantClass} ${className}`}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
      {children}
    </button>
  );
}

export interface OrbiBreadcrumbItem {
  label: string;
  to?: string;
}

export function OrbiPageHeader({
  kicker,
  title,
  subtitle,
  actions,
  breadcrumb,
  onNavigate,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  breadcrumb?: OrbiBreadcrumbItem[];
  onNavigate?: (to: string) => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#EAE2F5]/75">
      <div className="space-y-1.5 max-w-2xl">
        {breadcrumb && breadcrumb.length > 0 && (
          <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-1.5 text-sm text-[#7B7190]">
            {breadcrumb.map((item, idx) => {
              const isLast = idx === breadcrumb.length - 1;
              return (
                <React.Fragment key={`${item.label}-${idx}`}>
                  {idx > 0 && <ChevronRight className="w-4 h-4 text-[#B4A7CC]" aria-hidden="true" />}
                  {item.to && !isLast && onNavigate ? (
                    <button
                      type="button"
                      onClick={() => onNavigate(item.to!)}
                      className="hover:text-[#43076E] hover:underline underline-offset-2 transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ) : (
                    <span className={isLast ? 'font-medium text-[#43076E]' : undefined}>
                      {item.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        )}
        {kicker && !breadcrumb && (
          <p className="text-sm font-medium text-[#7A63B8]">
            {kicker}
          </p>
        )}
        <h1 className="font-display text-[28px] sm:text-[34px] font-semibold text-[#1A0B2E] leading-[1.15] tracking-[-0.022em] text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[15.5px] sm:text-[16.5px] text-[#4E455F] leading-[1.58]">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function OrbiWorkspaceBanner({
  variant = 'student',
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  aside,
}: {
  variant?: 'student' | 'lawyer';
  eyebrow?: string;
  title: string;
  description: string;
  primaryAction?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  const bgClass =
    variant === 'lawyer' ? 'orbi-workspace-banner-lawyer' : 'orbi-workspace-banner-student';

  return (
    <section
      className={`relative overflow-hidden rounded-2xl text-white p-6 sm:p-8 border border-white/15 ${bgClass}`}
    >
      {/* Subtle 3D geometric orbital sculpture aligned to ORBI identity */}
      <BannerOrbitalSculpture variant={variant} />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-xl">
          {eyebrow && (
            <p className="text-sm font-medium text-white/90 tracking-[0.01em]">{eyebrow}</p>
          )}
          <h2 className="font-display text-[24px] sm:text-[28px] font-semibold text-white leading-[1.18] tracking-[-0.02em] text-balance">
            {title}
          </h2>
          <p className="text-[15px] sm:text-[16px] text-white/90 leading-[1.55] max-w-lg">
            {description}
          </p>
          {(primaryAction || secondaryAction) && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {primaryAction}
              {secondaryAction}
            </div>
          )}
        </div>
        {aside && <div className="relative z-10 shrink-0">{aside}</div>}
      </div>
    </section>
  );
}

export function OrbiPanel({
  title,
  kicker,
  action,
  children,
  className = '',
  noPadding = false,
  variant = 'default',
}: {
  title?: string;
  kicker?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
  variant?: 'default' | 'elevated' | 'tinted';
}) {
  const surfaceClass =
    variant === 'elevated'
      ? 'orbi-surface-elevated'
      : variant === 'tinted'
        ? 'orbi-surface-tinted'
        : 'orbi-surface-card';

  return (
    <section
      className={`${surfaceClass} rounded-[14px] ${noPadding ? '' : 'p-5 sm:p-6'} ${className}`}
    >
      {(title || action) && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 ${
            noPadding
              ? 'px-5 sm:px-6 pt-5 pb-3.5 border-b border-[#EFE9F8]'
              : 'pb-3.5 mb-4 border-b border-[#EFE9F8]'
          }`}
        >
          <div>
            {kicker && (
              <p className="text-sm font-medium text-[#7D6AB5] mb-0.5">
                {kicker}
              </p>
            )}
            {title && (
              <h2 className="font-display text-[22px] sm:text-[24px] font-semibold text-[#1A0B2E] leading-[1.24] tracking-[-0.018em]">
                {title}
              </h2>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function OrbiSegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel = 'Filtrar vista',
}: {
  tabs: Array<{ id: T; label: string }>;
  value: T;
  onChange: (val: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex flex-wrap p-1 bg-[#EFE8FA] border border-[#E2D6F4] rounded-[10px] self-start shadow-[inset_0_1px_2px_rgba(43,4,79,0.05)]"
    >
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`px-4 py-2 text-sm font-medium rounded-[7px] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-white text-[#43076E] border border-[#E2D6F4] shadow-[0_3px_8px_-4px_rgba(43,4,79,0.18),inset_0_1px_0_#FFFFFF]'
                : 'text-[#5B526B] hover:text-[#1A0B2E] border border-transparent'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function OrbiFilterChips({
  items,
  value,
  onChange,
}: {
  items: string[];
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      {items.map((item) => {
        const active = value === item;
        return (
          <button
            key={item}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item)}
            className={`px-4 py-2 text-sm font-medium rounded-[8px] border whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
              active
                ? 'bg-gradient-to-b from-[#4F0A82] to-[#3B0663] text-white border-transparent shadow-[0_6px_14px_-8px_rgba(67,7,110,0.45)]'
                : 'bg-white text-[#5B526B] border-[#E2D7F3] hover:border-[#8B6CE8] hover:text-[#1A0B2E] shadow-[0_2px_6px_-4px_rgba(43,4,79,0.1)]'
            }`}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}

export function OrbiFeedbackBanner({
  tone = 'success',
  title,
  description,
  action,
  onDismiss,
}: {
  tone?: 'success' | 'error';
  title: string;
  description?: string;
  action?: React.ReactNode;
  onDismiss?: () => void;
}) {
  const isError = tone === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`rounded-[10px] p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 orbi-fade-in ${
        isError
          ? 'bg-red-50/80 border-red-200 text-red-900 shadow-[0_6px_18px_-14px_rgba(185,28,28,0.28)]'
          : 'bg-gradient-to-r from-white to-[#FAF6FF] border-[#C9B6EB] text-[#1A0B2E] shadow-[0_10px_24px_-16px_rgba(85,8,124,0.3)]'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isError ? (
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-[#55087C] shrink-0 mt-0.5" />
        )}
        <div className="space-y-0.5">
          <p className="text-[15px] font-semibold">{title}</p>
          {description && (
            <p className={`text-sm leading-relaxed ${isError ? 'text-red-800' : 'text-[#4E455F]'}`}>
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {action}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Cerrar aviso"
            className="p-1.5 rounded-[6px] text-[#5B526B] hover:text-[#1A0B2E] hover:bg-[#F3ECFC] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export function OrbiConfirmInline({
  message,
  confirmLabel = 'Eliminar',
  onConfirm,
  onCancel,
}: {
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      role="group"
      aria-label={message}
      className="flex flex-wrap items-center gap-2.5 bg-red-50/85 border border-red-200 rounded-[9px] px-4 py-2.5 text-sm text-red-900 shadow-[0_4px_12px_-10px_rgba(185,28,28,0.28)]"
    >
      <span className="font-medium mr-1">{message}</span>
      <button
        type="button"
        onClick={onConfirm}
        className="px-3 py-1.5 rounded-[7px] bg-red-600 hover:bg-red-700 text-white font-medium transition-colors cursor-pointer"
      >
        {confirmLabel}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="px-3 py-1.5 rounded-[7px] bg-white hover:bg-[#FCF9FE] text-[#1A0B2E] border border-[#E6DDF5] font-medium transition-colors cursor-pointer"
      >
        Cancelar
      </button>
    </div>
  );
}

export function OrbiProgressBar({
  completed,
  total,
  label,
}: {
  completed: number;
  total: number;
  label: string;
}) {
  const safeTotal = Math.max(1, total);
  const pct = Math.round((completed / safeTotal) * 100);
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[15px] gap-3">
        <span className="font-medium text-[#1A0B2E]">{label}</span>
        <span className="font-mono text-sm font-semibold text-[#55087C] tabular-nums">
          {completed}/{total} ({pct}%)
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="h-2.5 w-full bg-[#ECE4F7] rounded-full overflow-hidden shadow-[inset_0_1px_2px_rgba(43,4,79,0.08)]"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#4B0876] via-[#8B6CE8] to-[#C026D3] shadow-[0_0_10px_rgba(139,108,232,0.4)] transition-all duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function OrbiEmptyState({
  icon,
  title,
  description,
  action,
  visualVariant = 'default',
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  visualVariant?: 'default' | 'pillar' | 'prism';
}) {
  return (
    <div className="py-10 sm:py-12 px-6 text-center orbi-surface-tinted rounded-[14px]">
      <div className="relative inline-block mb-3">
        <OrbitalEmptyVisual variant={visualVariant} />
        {icon && (
          <div className="w-8 h-8 rounded-[8px] bg-white border border-[#E2D6F4] text-[#55087C] flex items-center justify-center mx-auto -mt-3 relative orbi-icon-well-soft">
            {icon}
          </div>
        )}
      </div>
      <h3 className="font-display text-[22px] sm:text-[24px] font-semibold text-[#1A0B2E] max-w-md mx-auto leading-[1.24] tracking-[-0.016em]">
        {title}
      </h3>
      {description && (
        <p className="text-[15.5px] sm:text-[16px] text-[#4E455F] mt-2.5 max-w-lg mx-auto leading-[1.6]">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">{action}</div>}
    </div>
  );
}
