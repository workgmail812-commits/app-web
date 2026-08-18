import React from 'react';
import { MOCK_CATEGORIES } from '@/lib/mockData';

export interface CategoryPillsProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  className?: string;
}

export const CategoryPills: React.FC<CategoryPillsProps> = ({
  selectedCategory,
  onSelectCategory,
  className = '',
}) => {
  return (
    <div className={`flex items-center gap-2 overflow-x-auto pb-2 hide-scrollbar ${className}`}>
      {MOCK_CATEGORIES.map((cat) => {
        const isSelected = selectedCategory === cat;
        return (
          <button
            key={cat}
            onClick={() => onSelectCategory(cat)}
            className={`px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 active:scale-95 shrink-0 ${
              isSelected
                ? 'bg-primary text-on-primary shadow-md shadow-primary/20 scale-[1.02]'
                : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/40 hover:border-primary/50 hover:text-primary hover:bg-surface-container'
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
};
