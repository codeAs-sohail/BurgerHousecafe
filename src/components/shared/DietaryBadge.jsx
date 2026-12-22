import { cn } from '@/lib/utils';

export default function DietaryBadge({ dietary = 'veg', showLabel = false, className = '' }) {
  const isVeg = dietary === 'veg';
  const label = isVeg ? 'Veg' : 'Non-Veg';

  return (
    <span
      className={cn('inline-flex items-center gap-1.5 select-none', className)}
      title={label}
      aria-label={label}
    >
      <span
        className={cn(
          'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-white',
          isVeg ? 'border-[#15803D]' : 'border-[#D92D20]'
        )}
      >
        <span
          className={cn(
            'h-2 w-2 rounded-full',
            isVeg ? 'bg-[#15803D]' : 'bg-[#D92D20]'
          )}
        />
      </span>
      {showLabel ? (
        <span
          className={cn(
            'font-mono text-[11px] font-semibold uppercase tracking-wide',
            isVeg ? 'text-[#15803D]' : 'text-[#D92D20]'
          )}
        >
          {label}
        </span>
      ) : null}
    </span>
  );
}
