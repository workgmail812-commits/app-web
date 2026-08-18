import React from 'react';

export interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  icon?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionText,
  onAction,
  icon = 'event_busy',
}) => {
  return (
    <div className="w-full flex flex-col items-center justify-center text-center p-8 md:p-12 bg-surface-container-lowest rounded-3xl border border-outline-variant/30 shadow-[0px_4px_20px_rgba(15,23,42,0.04)] my-6">
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
        <span className="material-symbols-outlined text-3xl">{icon}</span>
      </div>
      <h3 className="text-lg font-bold text-on-surface mb-2">{title}</h3>
      <p className="text-xs text-on-surface-variant max-w-md mb-6">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="bg-primary text-on-primary text-xs font-bold px-6 py-2.5 rounded-xl shadow-md hover:bg-primary-container transition-all"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
