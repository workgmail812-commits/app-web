import React from 'react';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  trend?: string;
  trendPositive?: boolean;
  subtitle?: string;
  color?: 'primary' | 'tertiary' | 'success' | 'info';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  trend,
  trendPositive = true,
  subtitle,
  color = 'primary',
}) => {
  const colorMap = {
    primary: 'bg-primary/10 text-primary',
    tertiary: 'bg-tertiary-container/10 text-tertiary-container',
    success: 'bg-emerald-50 text-emerald-600',
    info: 'bg-sky-50 text-sky-600',
  };

  return (
    <div className="p-5 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-card flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
          {title}
        </span>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
          <span className="material-symbols-outlined text-2xl">{icon}</span>
        </div>
      </div>

      <div className="flex items-baseline gap-2">
        <h3 className="text-2xl font-extrabold text-on-surface font-heading">{value}</h3>
        {trend && (
          <span
            className={`text-xs font-bold flex items-center ${
              trendPositive ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {trendPositive ? '↑' : '↓'} {trend}
          </span>
        )}
      </div>

      {subtitle && <p className="text-xs text-outline mt-1">{subtitle}</p>}
    </div>
  );
};
