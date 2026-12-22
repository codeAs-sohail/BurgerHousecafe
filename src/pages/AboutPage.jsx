import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock, Flame, Phone, ShieldCheck, Timer, Truck, Utensils } from 'lucide-react';
import DietaryBadge from '@/components/shared/DietaryBadge';
import ImageFrame from '@/components/shared/ImageFrame';
import { imageManifest } from '@/data/imageManifest';
import { siteConfig } from '@/data/siteConfig';
import { animateScrollReveals, animateStatCounters } from '@/lib/motion';

const STATS = [
  { value: '2 PM – 2 AM', label: 'Daily Hours', Icon: Clock },
  { value: '22', countTo: 22, label: 'Menu Favorites', Icon: Utensils },
  { value: '2 km', countTo: 2, suffix: ' km', label: 'Free Delivery Zone', Icon: Truck },
  { value: '10–15 min', label: 'Avg Prep Time', Icon: Timer },
];

const STANDARDS = [
  {
    step: '01',
    title: 'Pressed Fresh',
    copy: 'Every burger bun hits the griddle and every zinger fillet drops into hot oil only after your order comes in — zero heat-lamp leftovers.',
  },
  {
    step: '02',
    title: 'Double-Crisp Sides',
    copy: 'Salted, Peri-Peri, Masala, and cheese-drenched Loaded Fries are tossed immediately out of the fryer alongside our creamy house mayonnaise.',
  },
  {
    step: '03',
    title: 'Packed Hot for the Road',
    copy: 'Vented foil boxes keep crusts crackling across the 2 km Hyderabad free-delivery radius — or walk straight to the counter for takeaway.',
  },
];

export default function AboutPage() {
  const statsRef = useRef(null);
  const standardsRef = useRef(null);

  useEffect(() => {
    const cleanStats = animateStatCounters(statsRef.current);
    const cleanCards = animateScrollReveals(standardsRef.current, '[data-reveal]', 0.09);
    return () => {
      cleanStats();
      cleanCards();
    };
  }, []);

  return (
    <div className="space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-[#5C5148]">
        <Link to="/" className="hover:text-[#171311] hover:underline">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#171311]">About Us</span>
      </nav>

      {/* Editorial Story Hero */}
      <section className="diner-card overflow-hidden rounded-2xl p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.9fr] lg:items-center">
          <div className="space-y-4">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#D92D20]">
              Our Story · {siteConfig.city}
            </p>
            <h1 className="font-poster text-4xl leading-[0.95] tracking-wide text-[#171311] sm:text-6xl">
              HONEST STREET-DINER CRUNCH FROM{' '}
              <span className="font-editorial font-normal italic text-[#D92D20]">
                2 PM to 2 AM.
              </span>
            </h1>
            <p className="text-sm leading-relaxed text-[#5C5148] sm:text-base">
              {siteConfig.name} started with one late-night goal in {siteConfig.city}: serve hot, properly crisp burgers, wraps, sandwiches, wings, and loaded fries long after ordinary kitchens shut down — at transparent prices with zero inflated delivery markups inside {siteConfig.freeDeliveryKm} km.
            </p>

            {/* Veg & Non-Veg Prep Clarity */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#E2D4C0] bg-[#F1E8DA] p-3.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-[#171311]">
                <DietaryBadge dietary="veg" showLabel />
                <span className="text-[#5C5148]">Dedicated Veg burgers, wraps &amp; fries</span>
              </div>
              <div className="flex items-center gap-2 font-semibold text-[#171311]">
                <DietaryBadge dietary="non-veg" showLabel />
                <span className="text-[#5C5148]">Crispy chicken zingers, wings &amp; strips</span>
              </div>
            </div>
          </div>

          <ImageFrame
            src={imageManifest.brand.aboutKitchen}
            alt="Burger House Café kitchen firing fresh late-night orders"
            label="Late-Night Kitchen · 2 PM – 2 AM"
            category="Late-Night Kitchen"
            aspectClass="aspect-[4/3]"
            className="border-[1.5px] border-[#171311] shadow-[3px_3px_0px_#171311]"
          />
        </div>
      </section>

      {/* 4 Crisp Stat Cards with Count-Up */}
      <section ref={statsRef} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat) => {
          const Icon = stat.Icon;
          return (
            <div
              key={stat.label}
              className="diner-card diner-card-hover flex flex-col justify-between rounded-xl p-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5C5148]">
                  {stat.label}
                </span>
                <span className="rounded-md bg-[#F5A623]/25 p-1.5 text-[#171311]">
                  <Icon className="h-4 w-4 text-[#D92D20]" />
                </span>
              </div>
              <p
                data-count-to={stat.countTo}
                data-count-suffix={stat.suffix || ''}
                className="mt-4 font-mono text-2xl font-extrabold tabular-nums text-[#171311] sm:text-3xl"
              >
                {stat.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Kitchen Timeline / Standards (3 staggered cards) */}
      <section ref={standardsRef} className="space-y-5">
        <div className="space-y-1">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#D92D20]">
            Kitchen Standards
          </p>
          <h2 className="font-poster text-3xl tracking-wide text-[#171311] sm:text-4xl">
            HOW EVERY ORDER HITS YOUR DOOR HOT
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {STANDARDS.map((item, idx) => (
            <div
              key={item.step}
              data-reveal
              className={`diner-card diner-card-hover flex flex-col justify-between rounded-2xl p-5 ${
                idx === 1 ? 'md:translate-y-3 bg-[#F1E8DA]' : 'bg-white'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-md border border-[#171311] bg-[#F5A623] px-2.5 py-0.5 font-mono text-xs font-extrabold tabular-nums text-[#171311]">
                    {item.step}
                  </span>
                  <ShieldCheck className="h-4 w-4 text-[#15803D]" />
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#171311]">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#5C5148] sm:text-sm">
                  {item.copy}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Call-to-Order CTA Strip */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border-[1.5px] border-[#171311] bg-[#F5A623] p-6 shadow-[4px_4px_0px_#171311] sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#171311]">
            <Flame className="h-4 w-4 text-[#D92D20]" />
            Ready to Order?
          </p>
          <h2 className="font-display text-2xl font-extrabold text-[#171311]">
            Browse the menu or ring the kitchen directly.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/"
            className="diner-btn inline-flex min-h-[44px] items-center rounded-lg bg-white px-4 py-2 text-xs font-extrabold text-[#171311] sm:text-sm"
          >
            Browse Full Menu
          </Link>
          <a
            href={siteConfig.telHref}
            className="diner-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D92D20] px-4 py-2 text-xs font-extrabold text-white sm:text-sm"
          >
            <Phone className="h-4 w-4" />
            <span className="font-mono tabular-nums">{siteConfig.phoneDisplay}</span>
          </a>
        </div>
      </section>
    </div>
  );
}
