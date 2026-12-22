import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ChevronRight, Clock, Flame, Phone, RotateCcw, ShoppingBag, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import DietaryBadge from '@/components/shared/DietaryBadge';
import ImageFrame from '@/components/shared/ImageFrame';
import { useCart } from '@/context/CartContext';
import { useOpenStatus } from '@/hooks/useOpenStatus';
import { siteConfig } from '@/data/siteConfig';
import { api } from '@/lib/api';
import { formatINR } from '@/lib/format';
import { animateScrollReveals } from '@/lib/motion';
import { cn } from '@/lib/utils';

export default function DealsPage() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const gridRef = useRef(null);
  const { addItem, setIsCartOpen } = useCart();
  const openStatus = useOpenStatus();

  const fetchDeals = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api
      .getDeals()
      .then((res) => setDeals(res.deals || []))
      .catch((err) => {
        setLoadError(err.message || 'Could not load deals.');
        toast.error('Could not load deals');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  useEffect(() => {
    if (loading || loadError || deals.length === 0) return;
    return animateScrollReveals(gridRef.current, '[data-reveal]', 0.08);
  }, [loading, loadError, deals.length]);

  const handleAddCombo = (deal) => {
    addItem({
      id: deal.id,
      name: deal.title,
      price: deal.price,
      dietary: deal.dietary,
      category: 'burgers',
      image: deal.image,
    });
    toast.success(`Added ${deal.title} to your bag`);
    setIsCartOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-[#5C5148]">
        <Link to="/" className="hover:text-[#171311] hover:underline">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#171311]">Deals &amp; Combos</span>
      </nav>

      {/* Live Late-Night Cravings Banner */}
      <section className="overflow-hidden rounded-2xl border-[1.5px] border-[#171311] bg-[#120F0D] p-6 text-[#FAF5EE] shadow-[4px_4px_0px_#171311] sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F5A623] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#171311]">
                <Flame className="h-3.5 w-3.5 text-[#D92D20]" />
                Late-Night Cravings
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums',
                  openStatus.isOpen
                    ? 'border-[#15803D] bg-[#15803D]/20 text-[#86EFAC]'
                    : 'border-[#F5A623]/50 bg-[#F5A623]/15 text-[#F5A623]'
                )}
              >
                <Clock className="h-3.5 w-3.5" />
                {openStatus.label} · {openStatus.countdownText} ({openStatus.hours} IST)
              </span>
            </div>

            <h1 className="font-poster text-4xl tracking-wide sm:text-5xl">
              COMBO BOXES &amp; MIDNIGHT SAVINGS
            </h1>
            <p className="max-w-2xl font-editorial text-base text-[#E2D4C0]">
              Every combo is built straight from our regular Burger House Café menu — with honest savings calculated against single-item prices.
            </p>
          </div>

          <Link
            to="/"
            className="diner-btn inline-flex shrink-0 items-center justify-center rounded-lg bg-[#F5A623] px-5 py-2.5 text-sm font-extrabold text-[#171311]"
          >
            Explore À La Carte →
          </Link>
        </div>
      </section>

      {/* Deals Grid */}
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="diner-card space-y-4 rounded-2xl p-5">
              <Skeleton className="aspect-[16/9] w-full rounded-xl bg-[#E2D4C0]/60" />
              <Skeleton className="h-6 w-1/2 bg-[#E2D4C0]/70" />
              <Skeleton className="h-20 w-full rounded-xl bg-[#E2D4C0]/50" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="diner-card flex flex-col items-center rounded-2xl p-8 text-center">
          <AlertTriangle className="h-8 w-8 text-[#D92D20]" />
          <p className="mt-3 font-display text-lg font-extrabold text-[#171311]">
            Could not load combos
          </p>
          <p className="mt-1 text-xs text-[#5C5148]">{loadError}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchDeals}
              className="diner-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#F5A623] px-4 py-2 text-xs font-extrabold text-[#171311]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retry
            </button>
            <a
              href={siteConfig.telHref}
              className="diner-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#D92D20] px-4 py-2 text-xs font-extrabold text-white"
            >
              <Phone className="h-3.5 w-3.5" /> Call {siteConfig.phoneDisplay}
            </a>
          </div>
        </div>
      ) : (
        <div ref={gridRef} className="grid gap-6 md:grid-cols-2">
          {deals.map((deal) => (
            <article
              key={deal.id}
              data-reveal
              className="group diner-card diner-card-hover flex flex-col justify-between overflow-hidden rounded-2xl p-4 sm:p-5"
            >
              <div className="space-y-4">
                <div className="relative">
                  <ImageFrame
                    src={deal.image}
                    alt={deal.title}
                    label={deal.title}
                    category={deal.dietary === 'veg' ? 'veg' : 'burgers'}
                    aspectClass="aspect-[16/9]"
                    imgClassName="group-hover:scale-[1.04]"
                  />

                  <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
                    <span className="inline-flex items-center rounded border border-[#171311] bg-white/95 p-1 shadow-[1.5px_1.5px_0px_#171311]">
                      <DietaryBadge dietary={deal.dietary} />
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-[#171311] bg-[#120F0D] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAF5EE] shadow-[1.5px_1.5px_0px_#171311]">
                      <Tag className="h-3 w-3 text-[#F5A623]" />
                      {deal.badge}
                    </span>
                  </div>

                  <div className="absolute right-2.5 top-2.5 rounded border-[1.5px] border-[#171311] bg-[#F5A623] px-2.5 py-1 font-mono text-xs font-extrabold tabular-nums text-[#171311] shadow-[2px_2px_0px_#171311]">
                    Save {formatINR(deal.savings)}
                  </div>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-[#171311]">
                      {deal.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C5148]">
                      {deal.description}
                    </p>
                  </div>

                  <div className="shrink-0 text-right font-mono tabular-nums">
                    <span className="block text-2xl font-extrabold text-[#D92D20]">
                      {formatINR(deal.price)}
                    </span>
                    <span className="block text-xs text-[#5C5148] line-through">
                      {formatINR(deal.originalPrice)}
                    </span>
                  </div>
                </div>

                {/* Exact Included Items Breakdown */}
                <div className="rounded-xl border border-[#E2D4C0] bg-[#F1E8DA] p-3.5">
                  <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#5C5148]">
                    What&apos;s Inside ({deal.includedItems.reduce((s, i) => s + i.qty, 0)} items)
                  </p>
                  <ul className="space-y-1.5">
                    {deal.includedItems.map((inc) => (
                      <li
                        key={inc.id}
                        className="flex items-center justify-between text-xs text-[#171311]"
                      >
                        <span className="font-medium">{inc.name}</span>
                        <span className="font-mono text-[11px] font-bold tabular-nums text-[#5C5148]">
                          ×{inc.qty}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E2D4C0] pt-4">
                <span className="font-mono text-xs font-bold tabular-nums text-[#15803D]">
                  Bundle Price · {formatINR(deal.price)}
                </span>
                <button
                  type="button"
                  onClick={() => handleAddCombo(deal)}
                  className="diner-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D92D20] px-4 py-2.5 text-xs font-extrabold text-white sm:text-sm"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add Combo to Cart</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
