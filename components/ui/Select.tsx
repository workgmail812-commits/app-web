import React from 'react';
import { classNames } from '@/lib/utils/formatters';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  options?: { value: string; label: string }[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({
  label,
  error,
  leftIcon,
  options,
  children,
  className = '',
  id,
  ...props
}, ref) => {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <div className="absolute left-3.5 text-outline pointer-events-none flex items-center">
            {leftIcon}
          </div>
        )}
        <select
          id={selectId}
          ref={ref}
          className={classNames(
            'w-full py-3 text-sm text-on-surface bg-surface-container-lowest border rounded-xl outline-none transition-all duration-200 appearance-none cursor-pointer pr-10',
            leftIcon ? 'pl-11' : 'pl-4',
            error
              ? 'border-error focus:ring-2 focus:ring-error/20'
              : 'border-outline-variant/60 focus:border-primary focus:ring-2 focus:ring-primary/15',
            className
          )}
          {...props}
        >
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        <div className="absolute right-3.5 text-outline pointer-events-none flex items-center">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      {error && <p className="text-xs text-error font-medium">{error}</p>}
    </div>
  );
});

Select.displayName = 'Select';
