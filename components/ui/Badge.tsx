import React from 'react';
import { classNames } from '@/lib/utils/formatters';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'trending' | 'featured' | 'success' | 'warning' | 'error' | 'neutral' | 'glass';
  size?: 'sm' | 'md';
  pulse?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  pulse = false,
  className = '',
}) => {
  const base = 'inline-flex items-center font-semibold rounded-full tracking-wide transition-colors';

  const sizeStyles = {
    sm: 'px-2.5 py-0.5 text-[11px] gap-1',
    md: 'px-3 py-1 text-xs gap-1.5',
  };

  const variantStyles = {
    primary: 'bg-primary/10 text-primary border border-primary/20',
    trending: 'bg-error/10 text-error border border-error/20',
    featured: 'bg-tertiary-container/15 text-tertiary border border-tertiary/25 font-bold',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
    error: 'bg-rose-50 text-rose-700 border border-rose-200',
    neutral: 'bg-surface-container text-on-surface-variant border border-outline-variant/30',
    glass: 'bg-surface/80 backdrop-blur-md text-on-surface border border-outline-variant/40 shadow-sm',
  };

  return (
    <span className={classNames(base, sizeStyles[size], variantStyles[variant], className)}>
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-current"></span>
        </span>
      )}
      {children}
    </span>
  );
};
