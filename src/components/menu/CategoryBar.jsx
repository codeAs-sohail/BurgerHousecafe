import { useEffect, useRef } from 'react';
import { Flame, Search, X } from 'lucide-react';
import DietaryBadge from '@/components/shared/DietaryBadge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export default function CategoryBar({
  categories = [],
  categoryCounts = {},
  totalCount = 22,
  activeCategory = 'all',
  scrollSpyId = '',
  onSelectCategory,
  search = '',
  onSearchChange,
  dietary = 'all',
  onDietaryChange,
  sortBy = 'menu',
  onSortChange,
  onlyNew = false,
  onToggleOnlyNew,
}) {
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      const isEditing =
        tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable;

      if (e.key === '/' && !isEditing) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchInputRef.current) {
        onSearchChange('');
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSearchChange]);

  const highlightedId = activeCategory === 'all' ? scrollSpyId || 'all' : activeCategory;

  return (
    <div
      id="menu-controls"
      className="sticky top-[62px] z-30 -mx-4 border-y-[1.5px] border-[#171311] bg-[#FAF5EE]/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6"
    >
      <div className="space-y-3">
        {/* Horizontal Scrollable Category Pills with Snap Points + Right Fade Mask */}
        <div className="relative">
          <div className="flex snap-x snap-mandatory items-center gap-2 overflow-x-auto pb-1 pr-6 no-scrollbar">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={cn(
                'min-h-[44px] shrink-0 snap-start rounded-md border-[1.5px] px-3.5 py-2 font-mono text-xs font-bold tabular-nums transition-all',
                activeCategory === 'all' && !scrollSpyId
                  ? 'border-[#171311] bg-[#F5A623] text-[#171311] shadow-[2px_2px_0px_#171311]'
                  : activeCategory === 'all'
                  ? 'border-[#171311] bg-[#171311] text-[#FAF5EE]'
                  : 'border-[#E2D4C0] bg-[#F1E8DA] text-[#5C5148] hover:border-[#171311] hover:text-[#171311]'
              )}
            >
              All ({totalCount})
            </button>

            {categories.map((cat) => {
              const count = categoryCounts[cat.id] ?? 0;
              const isHighlighted =
                activeCategory === cat.id || (activeCategory === 'all' && highlightedId === cat.id);

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={cn(
                    'min-h-[44px] shrink-0 snap-start rounded-md border-[1.5px] px-3.5 py-2 font-mono text-xs font-bold tabular-nums transition-all',
                    isHighlighted
                      ? 'border-[#171311] bg-[#F5A623] text-[#171311] shadow-[2px_2px_0px_#171311]'
                      : 'border-[#E2D4C0] bg-white text-[#5C5148] hover:border-[#171311] hover:text-[#171311]'
                  )}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#FAF5EE] to-transparent lg:hidden"
          />
        </div>

        {/* Utility Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Instant Search Input with `/` shortcut & `Esc` clear */}
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C5148]" />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search burgers, wraps, fries..."
              aria-label="Search menu items"
              className="min-h-[44px] w-full rounded-md border-[1.5px] border-[#171311] bg-white pl-9 pr-14 text-xs font-medium text-[#171311] placeholder:text-[#5C5148]/70 focus:outline-none focus:ring-2 focus:ring-[#F5A623]"
            />
            {search ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded bg-[#F1E8DA] text-[#171311] hover:bg-[#F5A623]"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-[#E2D4C0] bg-[#FAF5EE] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#5C5148]">
                /
              </kbd>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Dietary Segmented Toggle (44px min height tap targets) */}
            <div className="inline-flex min-h-[44px] items-center rounded-md border-[1.5px] border-[#171311] bg-[#F1E8DA] p-0.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'veg', label: 'Veg' },
                { id: 'non-veg', label: 'Non-Veg' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onDietaryChange(opt.id)}
                  className={cn(
                    'inline-flex min-h-[38px] items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold transition-colors',
                    dietary === opt.id
                      ? 'bg-[#171311] text-[#FAF5EE]'
                      : 'text-[#5C5148] hover:text-[#171311]'
                  )}
                >
                  {opt.id !== 'all' ? <DietaryBadge dietary={opt.id} /> : null}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Quick Filter Chip: New Additions */}
            <button
              type="button"
              onClick={onToggleOnlyNew}
              className={cn(
                'inline-flex min-h-[44px] items-center gap-1.5 rounded-md border-[1.5px] px-3.5 text-xs font-bold transition-all',
                onlyNew
                  ? 'border-[#171311] bg-[#D92D20] text-white shadow-[2px_2px_0px_#171311]'
                  : 'border-[#E2D4C0] bg-white text-[#171311] hover:border-[#171311]'
              )}
            >
              <Flame className={cn('h-3.5 w-3.5', onlyNew ? 'text-[#F5A623]' : 'text-[#D92D20]')} />
              <span>New Additions</span>
            </button>

            {/* Sort Dropdown */}
            <Select value={sortBy} onValueChange={onSortChange}>
              <SelectTrigger
                aria-label="Sort menu items"
                className="min-h-[44px] w-full border-[1.5px] border-[#171311] bg-white text-xs font-bold text-[#171311] sm:w-[165px]"
              >
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent className="border-[1.5px] border-[#171311] bg-white">
                <SelectItem value="menu">Menu Order</SelectItem>
                <SelectItem value="popular">Popular First</SelectItem>
                <SelectItem value="price-asc">Price: Low → High</SelectItem>
                <SelectItem value="price-desc">Price: High → Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
