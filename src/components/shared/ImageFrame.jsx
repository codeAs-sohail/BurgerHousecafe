import { useLayoutEffect, useRef, useState } from 'react';
import {
  Camera,
  ChefHat,
  Flame,
  Sandwich,
  Sparkles,
  Store,
  Utensils,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const CATEGORY_STYLES = {
  veg: {
    bg: 'bg-[#E9F3EC]',
    accent: 'text-[#15803D]',
    badge: 'bg-[#15803D]/10 text-[#15803D]',
    Icon: Utensils,
    tag: 'Fresh Veg',
  },
  burgers: {
    bg: 'bg-[#FCECE8]',
    accent: 'text-[#D92D20]',
    badge: 'bg-[#D92D20]/10 text-[#D92D20]',
    Icon: Sandwich,
    tag: 'House Burger',
  },
  wraps: {
    bg: 'bg-[#FDF1D6]',
    accent: 'text-[#9A5B04]',
    badge: 'bg-[#F5A623]/20 text-[#7A4600]',
    Icon: Flame,
    tag: 'Grilled Wrap',
  },
  fries: {
    bg: 'bg-[#FEF3C7]',
    accent: 'text-[#A16207]',
    badge: 'bg-[#F5A623]/20 text-[#7A4600]',
    Icon: Sparkles,
    tag: 'Golden Fries',
  },
  sandwiches: {
    bg: 'bg-[#F4EAE0]',
    accent: 'text-[#5C5148]',
    badge: 'bg-[#171311]/10 text-[#171311]',
    Icon: Sandwich,
    tag: 'Pressed Grill',
  },
  'new-additions': {
    bg: 'bg-[#FDE9E5]',
    accent: 'text-[#D92D20]',
    badge: 'bg-[#D92D20]/10 text-[#D92D20]',
    Icon: Flame,
    tag: 'New Addition',
  },
  nuggets: {
    bg: 'bg-[#F8EDD9]',
    accent: 'text-[#8C4F08]',
    badge: 'bg-[#F5A623]/20 text-[#7A4600]',
    Icon: Utensils,
    tag: 'Crispy Bites',
  },
  addons: {
    bg: 'bg-[#F1E8DA]',
    accent: 'text-[#5C5148]',
    badge: 'bg-[#171311]/10 text-[#171311]',
    Icon: Utensils,
    tag: 'House Dip',
  },
  'Burgers & Wraps': {
    bg: 'bg-[#FCECE8]',
    accent: 'text-[#D92D20]',
    badge: 'bg-[#D92D20]/10 text-[#D92D20]',
    Icon: Sandwich,
    tag: 'Burgers & Wraps',
  },
  'Loaded Sides': {
    bg: 'bg-[#FDF1D6]',
    accent: 'text-[#9A5B04]',
    badge: 'bg-[#F5A623]/20 text-[#7A4600]',
    Icon: Flame,
    tag: 'Loaded Sides',
  },
  'Late-Night Kitchen': {
    bg: 'bg-[#F1E8DA]',
    accent: 'text-[#171311]',
    badge: 'bg-[#171311]/10 text-[#171311]',
    Icon: ChefHat,
    tag: 'Late-Night Kitchen',
  },
  'Cafe Vibe': {
    bg: 'bg-[#F4EAE0]',
    accent: 'text-[#5C5148]',
    badge: 'bg-[#171311]/10 text-[#171311]',
    Icon: Store,
    tag: 'Cafe Vibe',
  },
};

export default function ImageFrame({
  src,
  alt,
  label,
  category = 'burgers',
  aspectClass = 'aspect-[4/3]',
  className = '',
  imgClassName = '',
}) {
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(!src);

  useLayoutEffect(() => {
    if (!src) {
      setLoaded(false);
      setFailed(true);
      return;
    }
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete) {
      setLoaded(img.naturalWidth > 0);
      if (img.naturalWidth === 0) setFailed(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const theme = CATEGORY_STYLES[category] || {
    bg: 'bg-[#F1E8DA]',
    accent: 'text-[#5C5148]',
    badge: 'bg-[#171311]/10 text-[#171311]',
    Icon: Camera,
    tag: 'Burger House Café',
  };

  const Icon = theme.Icon;
  const filename = src ? src.split('/').pop() : null;
  const showImage = Boolean(src) && !failed;

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border border-[#E2D4C0] bg-[#F1E8DA]',
        aspectClass,
        className
      )}
    >
      {/* Editorial Fallback Card stays cleanly underneath until real image loads */}
      <div
        aria-hidden={loaded && showImage}
        className={cn(
          'flex h-full w-full flex-col justify-between p-3.5 transition-opacity duration-300',
          theme.bg,
          loaded && showImage ? 'opacity-0' : 'opacity-100'
        )}
      >
        <div className="flex h-full w-full flex-col justify-between rounded-md border border-dashed border-[#171311]/25 p-3">
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'inline-flex items-center rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider',
                theme.badge
              )}
            >
              {theme.tag}
            </span>
            <span className={cn('rounded-full border border-[#171311]/10 bg-white/85 p-1.5', theme.accent)}>
              <Icon className="h-4 w-4" strokeWidth={2} />
            </span>
          </div>

          <div className="space-y-1">
            <p className="line-clamp-2 font-display text-sm font-bold leading-tight text-[#171311]">
              {label || alt || 'Freshly Crisped'}
            </p>
            {import.meta.env.DEV && filename ? (
              <p className="truncate font-mono text-[10px] text-[#5C5148]/80">
                Drop photo: {filename}
              </p>
            ) : (
              <p className="font-editorial text-[11px] text-[#5C5148]">
                Made fresh · 2 PM – 2 AM
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Real Image fades in cleanly ONLY once naturalWidth > 0 */}
      {showImage ? (
        <img
          ref={imgRef}
          src={src}
          alt={alt || label || 'Burger House Café dish'}
          decoding="async"
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth > 0) {
              setLoaded(true);
            } else {
              setFailed(true);
            }
          }}
          onError={() => {
            setFailed(true);
            setLoaded(false);
          }}
          className={cn(
            'absolute inset-0 h-full w-full object-cover transition-all duration-300 ease-out',
            loaded ? 'opacity-100' : 'pointer-events-none opacity-0',
            imgClassName
          )}
        />
      ) : null}
    </div>
  );
}
