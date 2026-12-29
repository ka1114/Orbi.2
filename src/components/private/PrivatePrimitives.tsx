import React from 'react';
import { ChevronRight, X } from 'lucide-react';

export interface PrivateBreadcrumbItem {
  label: string;
  to?: string;
}

export function PrivatePageHeader({
  breadcrumb,
  title,
  subtitle,
  actions,
  onNavigate,
}: {
  breadcrumb?: PrivateBreadcrumbItem[];
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  onNavigate?: (to: string) => void;
}) {
  return (
    <header className="pb-6 border-b border-[#E7E4E0] space-y-3">
      {breadcrumb && breadcrumb.length > 0 && (
        <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-1.5 text-[14px] text-[#5F5A66]">
          {breadcrumb.map((item, index) => (
            <React.Fragment key={`${item.label}-${index}`}>
              {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#5F5A66]" aria-hidden="true" />}
              {item.to && onNavigate ? (
                <button
                  type="button"
                  onClick={() => onNavigate(item.to!)}
                  className="hover:text-[#3D0A5C] hover:underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ) : (
                <span className="text-[#1F1B24] font-medium">{item.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h1 className="orbi-private-serif text-[30px] sm:text-[36px] font-medium tracking-[-0.025em] leading-[1.12] text-[#1F1B24]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[15px] sm:text-[16px] text-[#5F5A66] leading-[1.6]">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
      </div>
    </header>
  );
}

export function PrivateButton({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}) {
  const sizes = {
    sm: 'h-9 px-3.5 text-[14px]',
    md: 'h-10 px-4.5 text-[14px]',
  };
  const variants = {
    primary: 'bg-[#3D0A5C] text-white hover:bg-[#2F0747] border border-transparent',
    secondary: 'bg-white text-[#1F1B24] border border-[#E7E4E0] hover:border-[#3D0A5C] hover:text-[#3D0A5C]',
    ghost: 'bg-transparent text-[#5F5A66] border border-transparent hover:text-[#3D0A5C] hover:bg-[#F3F1ED]',
    danger: 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEE2E2]',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-[8px] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function PrivateSurface({
  title,
  subtitle,
  actions,
  children,
  className = '',
}: {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`bg-white border border-[#E7E4E0] rounded-[8px] p-5 sm:p-6 ${className}`}
    >
      {(title || subtitle || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-5 border-b border-[#E7E4E0]">
          <div className="space-y-1 min-w-0">
            {title && (
              <h2 className="orbi-private-serif text-[22px] font-medium leading-[1.24] text-[#1F1B24]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-[14px] text-[#5F5A66] leading-[1.55]">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function PrivateFilterChips({
  items,
  value,
  onChange,
  ariaLabel = 'Filtrar por categoría',
}: {
  items: string[];
  value: string;
  onChange: (next: string) => void;
  ariaLabel?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex flex-wrap items-center gap-2"
    >
      {items.map((item) => {
        const active = value === item;
        return (
          <button
            key={item}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item)}
            className={`px-3.5 py-2 text-[14px] rounded-[8px] border transition-colors cursor-pointer whitespace-nowrap ${
              active
                ? 'bg-[#3D0A5C] text-white border-[#3D0A5C] font-medium'
                : 'bg-white text-[#1F1B24] border-[#E7E4E0] hover:border-[#3D0A5C] hover:text-[#3D0A5C]'
            }`}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}

export function PrivateSegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel,
}: {
  tabs: Array<{ id: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-wrap items-center gap-6 border-b border-[#E7E4E0]"
    >
      {tabs.map((tab) => {
        const active = value === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`pb-3 -mb-px text-[15px] border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              active
                ? 'border-[#3D0A5C] text-[#3D0A5C] font-medium'
                : 'border-transparent text-[#5F5A66] hover:text-[#1F1B24]'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function PrivateEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="py-12 sm:py-16 px-4 text-center max-w-[540px] mx-auto space-y-3">
      <h2 className="orbi-private-serif text-[22px] font-medium leading-[1.3] text-[#1F1B24]">
        {title}
      </h2>
      {description && (
        <p className="text-[15px] text-[#5F5A66] leading-[1.6]">{description}</p>
      )}
      {action && (
        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">{action}</div>
      )}
    </div>
  );
}

export function PrivateFeedbackBanner({
  tone = 'success',
  title,
  description,
  onDismiss,
}: {
  tone?: 'success' | 'warning' | 'error';
  title: string;
  description?: string;
  onDismiss?: () => void;
}) {
  const styles = {
    success: 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]',
    warning: 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]',
    error: 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]',
  };

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-[8px] border px-4 py-3 text-[14px] ${styles[tone]}`}
    >
      <div className="space-y-0.5">
        <p className="font-medium">{title}</p>
        {description && <p className="opacity-90 leading-snug">{description}</p>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar aviso"
          className="p-1 rounded-[8px] opacity-75 hover:opacity-100 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function PrivateConfirmInline({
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
      role="alertdialog"
      aria-label={message}
      className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[14px]"
    >
      <span className="font-medium text-[#991B1B]">{message}</span>
      <div className="flex items-center gap-2 shrink-0">
        <PrivateButton variant="secondary" size="sm" onClick={onCancel}>
          Cancelar
        </PrivateButton>
        <PrivateButton variant="danger" size="sm" onClick={onConfirm}>
          {confirmLabel}
        </PrivateButton>
      </div>
    </div>
  );
}

export function PrivateProgressBar({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[14px]">
        <span className="text-[#5F5A66]">{label}</span>
        <span className="font-medium text-[#1F1B24] tabular-nums">{clamped}%</span>
      </div>
      <div className="h-2 w-full bg-[#ECEAE5] rounded-[8px] overflow-hidden">
        <div
          className="h-full bg-[#3D0A5C] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
