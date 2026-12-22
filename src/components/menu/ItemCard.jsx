import { Clock, Flame, Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import DietaryBadge from '@/components/shared/DietaryBadge';
import ImageFrame from '@/components/shared/ImageFrame';
import { useCart } from '@/context/CartContext';
import { formatINR } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function ItemCard({ item, categoryLabel }) {
  const { addItem, updateQty, getItemQty } = useCart();
  const qty = getItemQty(item.id);

  const handleAdd = () => {
    addItem(item);
    toast.success(`Added ${item.name} (${formatINR(item.price)})`);
  };

  return (
    <article
      data-filter-item
      className="group diner-card diner-card-hover flex flex-col justify-between overflow-hidden rounded-xl p-3.5"
    >
      <div className="space-y-3">
        <div className="relative">
          <ImageFrame
            src={item.image}
            alt={item.name}
            label={item.name}
            category={item.category}
            aspectClass="aspect-[4/3]"
            imgClassName="group-hover:scale-[1.06]"
          />

          <div className="absolute left-2 top-2 inline-flex items-center rounded border border-[#171311] bg-white/95 p-1 shadow-[1.5px_1.5px_0px_#171311]">
            <DietaryBadge dietary={item.dietary} />
          </div>

          <div className="absolute right-2 top-2 flex flex-col items-end gap-1">
            {item.isNew ? (
              <span className="rounded border border-[#171311] bg-[#D92D20] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white shadow-[1.5px_1.5px_0px_#171311]">
                NEW
              </span>
            ) : null}
            {item.isPopular ? (
              <span className="rounded border border-[#171311] bg-[#F5A623] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#171311] shadow-[1.5px_1.5px_0px_#171311]">
                BESTSELLER
              </span>
            ) : null}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-base font-extrabold leading-snug text-[#171311]">
              {item.name}
            </h3>
            {categoryLabel ? (
              <span className="shrink-0 rounded bg-[#F1E8DA] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#5C5148]">
                {categoryLabel}
              </span>
            ) : null}
          </div>

          <p className="line-clamp-2 text-xs leading-relaxed text-[#5C5148]">
            {item.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px] text-[#5C5148]">
            <span className="inline-flex items-center gap-1" title={`Spice level ${item.spiceLevel}/2`}>
              {item.spiceLevel > 0 ? (
                <span className="inline-flex items-center gap-0.5 text-[#D92D20]">
                  {Array.from({ length: item.spiceLevel }).map((_, i) => (
                    <Flame key={i} className="h-3 w-3 fill-current" />
                  ))}
                  <span className="font-medium text-[#5C5148]">
                    {item.spiceLevel === 2 ? 'Spicy' : 'Medium'}
                  </span>
                </span>
              ) : (
                <span className="font-medium text-[#5C5148]">Mild / Classic</span>
              )}
            </span>

            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Clock className="h-3 w-3" />
              ~{item.prepTime.replace('mins', 'min')}
            </span>

            {import.meta.env.VITE_DEMO_AUDIT === 'true' && item.priceNeedsConfirm ? (
              <span className="rounded border border-dashed border-[#D92D20] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#D92D20]">
                Verify ₹
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Bottom Action Bar: Tabular Price + 44px Tap-Target Add/Stepper */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E2D4C0] pt-3">
        <span className="font-mono text-base font-bold tabular-nums text-[#171311]">
          {formatINR(item.price)}
        </span>

        {qty === 0 ? (
          <button
            type="button"
            onClick={handleAdd}
            className="group/btn diner-btn inline-flex min-h-[44px] min-w-[84px] items-center justify-center gap-1 rounded-md bg-[#F5A623] px-3.5 py-2 text-xs font-extrabold text-[#171311]"
          >
            <span>Add</span>
            <Plus className="h-3.5 w-3.5 transition-transform duration-150 group-hover/btn:rotate-90" strokeWidth={2.5} />
          </button>
        ) : (
          <div className="inline-flex items-center overflow-hidden rounded-md border-[1.5px] border-[#171311] bg-[#F5A623] shadow-[2px_2px_0px_#171311] animate-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => updateQty(item.id, qty - 1)}
              className={cn(
                'inline-flex h-11 w-11 items-center justify-center text-[#171311] transition-colors hover:bg-[#171311] hover:text-[#FAF5EE]'
              )}
              aria-label={`Remove one ${item.name}`}
            >
              <Minus className="h-4 w-4" strokeWidth={2.5} />
            </button>
            <span className="min-w-[2rem] bg-white py-3 text-center font-mono text-xs font-extrabold tabular-nums text-[#171311]">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => updateQty(item.id, qty + 1)}
              className="inline-flex h-11 w-11 items-center justify-center text-[#171311] transition-colors hover:bg-[#171311] hover:text-[#FAF5EE]"
              aria-label={`Add one more ${item.name}`}
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
