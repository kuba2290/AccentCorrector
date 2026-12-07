'use client';

import { PromptCategory } from '@/types/practice';
import { CATEGORY_LABELS, CATEGORY_DESCRIPTIONS } from '@/lib/practice-prompts';

interface CategorySelectorProps {
  selectedCategory: PromptCategory | null;
  onCategorySelect: (category: PromptCategory) => void;
}

export function CategorySelector({
  selectedCategory,
  onCategorySelect,
}: CategorySelectorProps) {
  const categories: PromptCategory[] = [
    'th_sounds',
    'consonant_clusters',
    'final_consonants',
    'vowel_pairs',
    'ng_sounds',
    'diphthongs',
    'spelling',
    'stress',
  ];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
          Choose a Category
        </h3>
        <p className="text-sm text-[var(--slate-gray)]">
          Select the type of pronunciation challenge you want to practice
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={category}
              onClick={() => onCategorySelect(category)}
              className={`
                relative group p-4 rounded-xl border-2 transition-all
                ${
                  isSelected
                    ? 'border-[var(--sunset-coral)] bg-gradient-to-br from-[var(--sunset-coral)]/10 to-[var(--sunset-amber)]/10 shadow-md'
                    : 'border-gray-200 bg-white hover:border-[var(--sunset-coral)]/50 hover:bg-[var(--warm-sand)]'
                }
              `}
            >
              {/* Icon/Indicator */}
              <div
                className={`
                w-10 h-10 rounded-lg flex items-center justify-center mb-3 mx-auto
                ${
                  isSelected
                    ? 'bg-gradient-to-br from-[var(--sunset-coral)] to-[var(--sunset-amber)]'
                    : 'bg-gradient-to-br from-gray-100 to-gray-200 group-hover:from-[var(--sunset-coral)]/20 group-hover:to-[var(--sunset-amber)]/20'
                }
              `}
              >
                <span className={`text-xl ${isSelected ? 'text-white' : 'text-gray-600'}`}>
                  {getCategoryIcon(category)}
                </span>
              </div>

              {/* Label */}
              <div className="text-center">
                <div
                  className={`text-sm font-semibold mb-1 ${
                    isSelected ? 'text-[var(--sunset-coral)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {CATEGORY_LABELS[category]}
                </div>
                <div className="text-xs text-[var(--slate-gray)] line-clamp-2">
                  {CATEGORY_DESCRIPTIONS[category]}
                </div>
              </div>

              {/* Selected indicator */}
              {isSelected && (
                <div className="absolute top-2 right-2">
                  <svg
                    className="w-5 h-5 text-[var(--sunset-coral)]"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function getCategoryIcon(category: PromptCategory): string {
  const icons: Record<PromptCategory, string> = {
    th_sounds: '👅',
    consonant_clusters: '🔤',
    final_consonants: '🔚',
    vowel_pairs: '🎭',
    ng_sounds: '🔔',
    diphthongs: '↗️',
    spelling: '🤫',
    stress: '💪',
  };
  return icons[category] || '📝';
}
