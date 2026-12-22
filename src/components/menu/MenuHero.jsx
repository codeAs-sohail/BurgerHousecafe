import { useEffect, useRef } from 'react';
import { ArrowDown, Clock, Flame, Phone, Truck } from 'lucide-react';
import ImageFrame from '@/components/shared/ImageFrame';
import { useOpenStatus } from '@/hooks/useOpenStatus';
import { imageManifest } from '@/data/imageManifest';
import { siteConfig } from '@/data/siteConfig';
import { animateHeroEntrance } from '@/lib/motion';
import { cn } from '@/lib/utils';

export default function MenuHero({ totalItems = 22, onBrowseMenu }) {
  const heroRef = useRef(null);
  const openStatus = useOpenStatus();

  useEffect(() => {
    return animateHeroEntrance(heroRef.current);
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden rounded-2xl border-[1.5px] border-[#171311] bg-[#FFFFFF] p-5 shadow-[4px_4px_0px_#171311] sm:p-7"
    >
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.95fr] lg:items-center">
        {/* Left: Editorial Copy & Actions */}
        <div className="space-y-4">
          <div data-hero-eyebrow className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border-[1.5px] border-[#171311] bg-[#F5A623] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#171311] shadow-[2px_2px_0px_#171311]">
              <Truck className="h-3.5 w-3.5 text-[#171311]" />
              FREE DELIVERY WITHIN {siteConfig.freeDeliveryKm} KM
            </span>

            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums',
                openStatus.isOpen
                  ? 'border-[#15803D]/30 bg-[#E9F3EC] text-[#15803D]'
                  : 'border-[#F5A623]/40 bg-[#FDF1D6] text-[#8C4F08]'
              )}
            >
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  openStatus.isOpen ? 'bg-[#15803D]' : 'bg-[#F5A623]'
                )}
              />
              <span>{openStatus.label}</span>
              <span className="text-[#5C5148]">·</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {openStatus.countdownText}
              </span>
            </span>
          </div>

          <div className="space-y-1">
            <h1 className="font-poster text-5xl leading-[0.94] tracking-wide text-[#171311] sm:text-6xl lg:text-[4rem]">
              <span className="inline-block overflow-hidden pb-1 align-bottom">
                <span data-hero-line className="inline-block">
                  HOT. CRISPY.{' '}
                </span>
              </span>
              <span className="inline-block overflow-hidden pb-1 align-bottom">
                <span data-hero-line className="inline-block font-editorial font-normal italic text-[#D92D20]">
                  Till 2 AM.
                </span>
              </span>
            </h1>
            <p
              data-hero-body
              className="max-w-xl pt-1 text-sm leading-relaxed text-[#5C5148] sm:text-base"
            >
              Burgers, wraps, loaded fries &amp; wings made fresh every night in {siteConfig.city}.
            </p>
          </div>

          <div data-hero-body className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onBrowseMenu}
              className="group diner-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F5A623] px-5 py-2.5 text-sm font-extrabold text-[#171311]"
            >
              <span>Browse Menu</span>
              <ArrowDown className="h-4 w-4 transition-transform duration-150 group-hover:translate-y-0.5" />
            </button>

            <a
              href={siteConfig.telHref}
              className="group diner-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D92D20] px-5 py-2.5 text-sm font-bold text-white"
            >
              <Phone className="h-4 w-4 transition-transform duration-150 group-hover:rotate-12" />
              <span>Order by Call: </span>
              <span className="font-mono tabular-nums">{siteConfig.phoneDisplay}</span>
            </a>
          </div>
        </div>

        {/* Right: Framed Hero Visual + Floating Tilted Micro-Badges */}
        <div className="relative pt-2 pb-2 lg:pl-2">
          <div data-hero-frame className="group relative">
            <ImageFrame
              src={imageManifest.brand.heroBurger}
              alt="Burger House Café signature burgers, wraps, and loaded fries"
              label="Zinger Burger, Loaded Fries & Wings"
              category="burgers"
              aspectClass="aspect-[4/3]"
              className="rounded-xl border-[1.5px] border-[#171311] shadow-[4px_4px_0px_#171311]"
              imgClassName="group-hover:scale-[1.03]"
            />

            <div
              data-hero-float
              className="pointer-events-none absolute -top-2.5 right-3 rotate-3 rounded-md border-[1.5px] border-[#171311] bg-[#F5A623] px-3 py-1 font-mono text-xs font-bold tabular-nums text-[#171311] shadow-[2px_2px_0px_#171311]"
            >
              {totalItems} Menu Items
            </div>

            <div
              data-hero-float
              className="pointer-events-none absolute -bottom-2.5 left-3 -rotate-2 inline-flex items-center gap-1.5 rounded-md border-[1.5px] border-[#171311] bg-[#120F0D] px-3 py-1 font-mono text-xs font-bold tabular-nums text-[#F5A623] shadow-[2px_2px_0px_#171311]"
            >
              <Flame className="h-3.5 w-3.5 text-[#D92D20]" />
              <span>₹100+ Cravings</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
