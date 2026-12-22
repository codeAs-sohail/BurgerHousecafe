import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import DietaryBadge from '@/components/shared/DietaryBadge';
import ImageFrame from '@/components/shared/ImageFrame';
import { useCart } from '@/context/CartContext';
import { siteConfig } from '@/data/siteConfig';
import { formatINR } from '@/lib/format';
import { cn } from '@/lib/utils';

const DISTANCE_PRESETS = [
  { label: '0–2 km', value: 1.5 },
  { label: '2–5 km', value: 4 },
  { label: '5–8 km', value: 7 },
  { label: '8+ km', value: 10 },
];

export default function CartDrawer() {
  const navigate = useNavigate();
  const {
    items,
    itemCount,
    subtotal,
    orderType,
    setOrderType,
    distanceKm,
    setDistanceKm,
    deliveryEstimate,
    deliveryFee,
    grandTotal,
    isCartOpen,
    setIsCartOpen,
    addItem,
    updateQty,
    removeItem,
    clearCart,
  } = useCart();

  const handleProceedToTrack = () => {
    setIsCartOpen(false);
    navigate('/track');
  };

  const hasMayo = items.some((i) => i.id === 'extra-mayonnaise');
  const hasFries = items.some(
    (i) => i.category === 'fries' || i.id.includes('fries')
  );

  const handleUpsellMayo = () => {
    addItem({
      id: 'extra-mayonnaise',
      name: 'Extra Mayonnaise',
      price: 20,
      dietary: 'veg',
      category: 'addons',
      image: '/images/menu/extra-mayonnaise.jpg',
    });
    toast.success('Added Extra Mayonnaise (+₹20)');
  };

  const handleUpsellFries = () => {
    addItem({
      id: 'peri-peri-fries',
      name: 'Peri-Peri Fries',
      price: 120,
      dietary: 'veg',
      category: 'fries',
      image: '/images/menu/peri-peri-fries.jpg',
    });
    toast.success('Paired with Peri-Peri Fries (+₹120)');
  };

  const handleDistanceInput = (rawValue) => {
    const num = Number(rawValue);
    if (Number.isNaN(num)) return;
    setDistanceKm(Math.min(15, Math.max(0, num)));
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
      <SheetContent
        side="right"
        className="flex w-full flex-col justify-between border-l-[1.5px] border-[#171311] bg-[#FAF5EE] p-0 text-[#171311] sm:max-w-md"
      >
        {/* Header */}
        <SheetHeader className="border-b-[1.5px] border-[#171311] bg-[#FFFFFF] px-5 py-4 text-left">
          <div className="flex items-center justify-between pr-7">
            <SheetTitle className="font-display text-xl font-extrabold text-[#171311]">
              Your Order Bag
            </SheetTitle>
            <span className="rounded-md border border-[#171311] bg-[#F5A623] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[#171311]">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          </div>
          <SheetDescription className="text-xs text-[#5C5148]">
            Free delivery within {siteConfig.freeDeliveryKm} km · Open daily {siteConfig.hoursDisplay}
          </SheetDescription>
        </SheetHeader>

        {/* Scrollable Middle */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#171311]/25 bg-[#F1E8DA] px-6 py-12 text-center">
              <ShoppingBag className="h-9 w-9 text-[#5C5148]" />
              <p className="mt-3 font-display text-base font-bold text-[#171311]">
                Your order bag is empty
              </p>
              <p className="mt-1 text-xs text-[#5C5148]">
                Add crispy zingers, wraps, or loaded fries from the menu to calculate delivery and confirm your order.
              </p>
            </div>
          ) : (
            <>
              {/* Line Items */}
              <div className="space-y-2.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-xl border-[1.5px] border-[#171311] bg-white p-2.5 shadow-[2px_2px_0px_#171311]"
                  >
                    <ImageFrame
                      src={item.image}
                      alt={item.name}
                      label={item.name}
                      category={item.category}
                      aspectClass="aspect-square"
                      className="h-14 w-14 shrink-0 rounded-lg"
                    />

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <DietaryBadge dietary={item.dietary} />
                        <p className="truncate font-display text-sm font-bold text-[#171311]">
                          {item.name}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs tabular-nums text-[#5C5148]">
                          {formatINR(item.price)} × {item.qty}
                        </span>
                        <span className="font-mono text-xs font-bold tabular-nums text-[#171311]">
                          {formatINR(item.price * item.qty)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <div className="inline-flex items-center overflow-hidden rounded border border-[#171311] bg-[#F1E8DA]">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, item.qty - 1)}
                          className="inline-flex h-11 w-11 items-center justify-center text-[#171311] hover:bg-[#F5A623]"
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 bg-white py-3 text-center font-mono text-xs font-bold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, item.qty + 1)}
                          className="inline-flex h-11 w-11 items-center justify-center text-[#171311] hover:bg-[#F5A623]"
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded px-1.5 text-[10px] font-semibold text-[#5C5148] transition-colors hover:bg-[#D92D20]/10 hover:text-[#D92D20]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Smart Upsell Strip */}
              {(!hasMayo || !hasFries) && (
                <div className="rounded-xl border border-[#E2D4C0] bg-[#F1E8DA] p-3">
                  <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#5C5148]">
                    <Sparkles className="h-3 w-3 text-[#D92D20]" />
                    Complete Your Meal
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {!hasMayo && (
                      <button
                        type="button"
                        onClick={handleUpsellMayo}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-[#171311] bg-white px-2.5 py-1.5 text-xs font-bold text-[#171311] shadow-[1.5px_1.5px_0px_#171311] transition-all hover:-translate-y-0.5 hover:bg-[#F5A623]"
                      >
                        <span>Add Extra Mayo</span>
                        <span className="font-mono text-[#15803D]">+₹20</span>
                      </button>
                    )}
                    {!hasFries && (
                      <button
                        type="button"
                        onClick={handleUpsellFries}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-[#171311] bg-white px-2.5 py-1.5 text-xs font-bold text-[#171311] shadow-[1.5px_1.5px_0px_#171311] transition-all hover:-translate-y-0.5 hover:bg-[#F5A623]"
                      >
                        <span>Pair with Peri-Peri Fries</span>
                        <span className="font-mono text-[#D92D20]">+₹120</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Live Price Breakdown Card */}
              <div className="space-y-3 rounded-xl border-[1.5px] border-[#171311] bg-white p-3.5 shadow-[3px_3px_0px_#171311]">
                {/* Order Mode Toggle */}
                <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#E2D4C0] bg-[#F1E8DA] p-1">
                  <button
                    type="button"
                    onClick={() => setOrderType('delivery')}
                    className={cn(
                      'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-bold transition-colors',
                      orderType === 'delivery'
                        ? 'bg-[#171311] text-[#FAF5EE]'
                        : 'text-[#5C5148] hover:text-[#171311]'
                    )}
                  >
                    <Truck className="h-3.5 w-3.5" />
                    Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType('pickup')}
                    className={cn(
                      'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-bold transition-colors',
                      orderType === 'pickup'
                        ? 'bg-[#171311] text-[#FAF5EE]'
                        : 'text-[#5C5148] hover:text-[#171311]'
                    )}
                  >
                    <Store className="h-3.5 w-3.5" />
                    Self Pickup
                  </button>
                </div>

                {/* Distance Slider & Quick Selectors when Delivery active */}
                {orderType === 'delivery' && (
                  <div className="space-y-2.5 rounded-lg border border-[#E2D4C0] bg-[#FAF5EE] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="cart-distance-input" className="text-xs font-bold text-[#171311]">
                        Delivery Distance
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="cart-distance-input"
                          type="number"
                          min="0"
                          max="15"
                          step="0.5"
                          value={distanceKm}
                          onChange={(e) => handleDistanceInput(e.target.value)}
                          className="h-7 w-16 rounded border border-[#171311] bg-white px-2 text-right font-mono text-xs font-bold tabular-nums text-[#171311]"
                        />
                        <span className="font-mono text-xs text-[#5C5148]">km</span>
                      </div>
                    </div>

                    <input
                      type="range"
                      min="0"
                      max="12"
                      step="0.5"
                      value={Math.min(12, distanceKm)}
                      onChange={(e) => handleDistanceInput(e.target.value)}
                      aria-label="Distance in kilometers"
                      className="w-full accent-[#D92D20]"
                    />

                    <div className="grid grid-cols-4 gap-1.5">
                      {DISTANCE_PRESETS.map((preset) => {
                        const isSelected =
                          (preset.value <= 2 && distanceKm <= 2) ||
                          (preset.value > 2 && preset.value <= 5 && distanceKm > 2 && distanceKm <= 5) ||
                          (preset.value > 5 && preset.value <= 8 && distanceKm > 5 && distanceKm <= 8) ||
                          (preset.value > 8 && distanceKm > 8);

                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => setDistanceKm(preset.value)}
                            className={cn(
                              'min-h-[40px] rounded border py-1 font-mono text-[10px] font-bold tabular-nums transition-colors',
                              isSelected
                                ? 'border-[#171311] bg-[#F5A623] text-[#171311]'
                                : 'border-[#E2D4C0] bg-white text-[#5C5148] hover:border-[#171311]'
                            )}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>

                    {distanceKm <= 2 ? (
                      <p className="font-mono text-[11px] font-semibold text-[#15803D]">
                        Within 2 km? Your delivery is ₹0 (FREE).
                      </p>
                    ) : distanceKm <= 8 ? (
                      <p className="text-[11px] text-[#5C5148]">
                        Within 2 km? Your delivery is <span className="font-mono font-bold">₹0</span>. Demo delivery estimate applied for <span className="font-mono font-bold">{distanceKm} km</span>.
                      </p>
                    ) : (
                      <div className="space-y-2 rounded-lg border border-[#D92D20] bg-[#D92D20]/10 p-2.5 text-xs">
                        <p className="flex items-start gap-1.5 font-semibold text-[#D92D20]">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>Online delivery stops at 8 km. Call us to check rider availability.</span>
                        </p>
                        <a
                          href={siteConfig.telHref}
                          className="diner-btn inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[#D92D20] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          Call {siteConfig.phoneDisplay}
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {/* Totals */}
                <div className="space-y-1.5 border-t border-[#E2D4C0] pt-2.5 text-xs">
                  <div className="flex items-center justify-between text-[#5C5148]">
                    <span>Food Subtotal</span>
                    <span className="font-mono font-semibold tabular-nums text-[#171311]">
                      {formatINR(subtotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#5C5148]">
                    <span>
                      {orderType === 'pickup' ? 'Counter Pickup' : `Delivery (${distanceKm} km)`}
                    </span>
                    {!deliveryEstimate.available ? (
                      <span className="font-mono font-bold text-[#D92D20]">Call Only</span>
                    ) : deliveryFee === 0 ? (
                      <span className="rounded bg-[#E9F3EC] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#15803D]">
                        FREE (₹0)
                      </span>
                    ) : (
                      <span className="font-mono font-semibold tabular-nums text-[#171311]">
                        {formatINR(deliveryFee)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-dashed border-[#E2D4C0] pt-2 text-sm font-extrabold text-[#171311]">
                    <span>Grand Total</span>
                    <span className="font-mono text-base font-bold tabular-nums text-[#171311]">
                      {deliveryEstimate.available ? formatINR(grandTotal) : '—'}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer CTA */}
        {items.length > 0 && (
          <div className="border-t-[1.5px] border-[#171311] bg-white px-5 py-3.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#E2D4C0] px-3.5 text-xs font-bold text-[#5C5148] transition-colors hover:border-[#171311] hover:text-[#171311]"
              >
                Clear
              </button>

              <button
                type="button"
                disabled={!deliveryEstimate.available}
                onClick={handleProceedToTrack}
                className={cn(
                  'diner-btn flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-4 text-xs font-extrabold sm:text-sm',
                  deliveryEstimate.available
                    ? 'bg-[#D92D20] text-white'
                    : 'cursor-not-allowed bg-[#E2D4C0] text-[#5C5148] opacity-70 shadow-none'
                )}
              >
                <span>Proceed to Place Order</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
