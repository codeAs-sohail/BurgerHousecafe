import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function RatingStars({ rating = 5, size = 'sm', className = '' }) {
  const starSize = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  return (
    <div
      className={cn('inline-flex items-center gap-0.5 text-[#F5A623]', className)}
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <Star
          key={idx}
          className={cn(
            starSize,
            idx < Math.round(rating)
              ? 'fill-[#F5A623] text-[#171311]'
              : 'fill-transparent text-[#E2D4C0]'
          )}
          strokeWidth={1.75}
        />
      ))}
    </div>
  );
}
