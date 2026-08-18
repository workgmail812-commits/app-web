import React from 'react';
import { TicketTier } from '@/types/event';
import { formatPKR } from '@/lib/utils/formatters';

export interface TicketTierCardProps {
  tier: TicketTier;
  quantity: number;
  onQuantityChange: (newQuantity: number) => void;
  maxPerOrder?: number;
}

export const TicketTierCard: React.FC<TicketTierCardProps> = ({
  tier,
  quantity,
  onQuantityChange,
  maxPerOrder = 10,
}) => {
  const isSoldOut = tier.status === 'sold_out' || (tier.quantitySold || 0) >= tier.quantity;
  const available = Math.max(0, tier.quantity - (tier.quantitySold || 0));

  return (
    <div
      className={`p-5 rounded-2xl border transition-all duration-200 ${
        quantity > 0
          ? 'bg-primary/5 border-primary shadow-sm'
          : isSoldOut
          ? 'bg-surface-container/50 border-outline-variant/30 opacity-60'
          : 'bg-surface-container-lowest border-outline-variant/40 hover:border-primary/40'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-base text-on-surface">{tier.name}</h4>
            {isSoldOut && (
              <span className="text-[10px] font-bold text-error bg-error/10 px-2 py-0.5 rounded-full">
                Sold Out
              </span>
            )}
          </div>
          {tier.description && (
            <p className="text-xs text-on-surface-variant mt-1">{tier.description}</p>
          )}
          <p className="text-xs font-bold text-primary mt-2">
            {formatPKR(tier.price)}
          </p>
        </div>

        {/* Quantity Controls */}
        {!isSoldOut ? (
          <div className="flex items-center gap-3 bg-surface-container px-3 py-1.5 rounded-xl">
            <button
              type="button"
              onClick={() => onQuantityChange(Math.max(0, quantity - 1))}
              disabled={quantity === 0}
              className="w-7 h-7 rounded-lg bg-surface-container-lowest flex items-center justify-center font-bold text-on-surface hover:bg-primary hover:text-on-primary disabled:opacity-30 disabled:pointer-events-none transition-colors shadow-sm"
            >
              -
            </button>
            <span className="w-5 text-center text-sm font-bold text-on-surface">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => onQuantityChange(Math.min(maxPerOrder, available, quantity + 1))}
              disabled={quantity >= maxPerOrder || quantity >= available}
              className="w-7 h-7 rounded-lg bg-surface-container-lowest flex items-center justify-center font-bold text-on-surface hover:bg-primary hover:text-on-primary disabled:opacity-30 disabled:pointer-events-none transition-colors shadow-sm"
            >
              +
            </button>
          </div>
        ) : (
          <div className="text-xs font-bold text-outline uppercase tracking-wider py-2">
            Unavailable
          </div>
        )}
      </div>
    </div>
  );
};
