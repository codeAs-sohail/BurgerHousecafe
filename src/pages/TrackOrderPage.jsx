import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Loader2,
  LocateFixed,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import DietaryBadge from '@/components/shared/DietaryBadge';
import MapLocationPicker from '@/components/shared/MapLocationPicker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCart } from '@/context/CartContext';
import { useOrders } from '@/context/OrdersContext';
import { siteConfig } from '@/data/siteConfig';
import { api } from '@/lib/api';
import { formatINR, formatPhone } from '@/lib/format';
import { animateOrderConfirmed } from '@/lib/motion';
import { cn } from '@/lib/utils';

const normalizePhone = (raw) =>
  String(raw || '')
    .trim()
    .replace(/^\+91/, '')
    .replace(/[\s-]/g, '');

const trackOrderSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name (at least 2 characters).'),
    email: z.string().trim().email('Enter a valid email address.'),
    phone: z
      .string()
      .transform(normalizePhone)
      .refine((v) => /^[6-9]\d{9}$/.test(v), {
        message: 'Enter a valid 10-digit Indian mobile number (starts with 6–9).',
      }),
    orderType: z.enum(['delivery', 'pickup']),
    distanceKm: z.coerce.number().min(0).max(20),
    address: z.string().trim().max(320),
    hasLivePin: z.boolean(),
  })
  .superRefine((val, ctx) => {
    if (val.orderType === 'delivery') {
      if (val.distanceKm > siteConfig.maxOnlineDeliveryKm) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['distanceKm'],
          message: `Online delivery ends at ${siteConfig.maxOnlineDeliveryKm} km. Please call ${siteConfig.phoneDisplay} or switch to Self Pickup.`,
        });
      }
      if (!val.hasLivePin && (!val.address || val.address.trim().length < 4)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['address'],
          message: 'Click "Open Map & Pick Location" or type your street/landmark.',
        });
      }
    }
  });

const DISTANCE_PRESETS = [
  { label: '0–2 km', value: 1.5 },
  { label: '2–5 km', value: 4 },
  { label: '5–8 km', value: 7 },
  { label: '8+ km', value: 10 },
];

export default function TrackOrderPage() {
  const {
    items,
    subtotal,
    orderType,
    setOrderType,
    distanceKm,
    setDistanceKm,
    deliveryEstimate,
    deliveryFee,
    grandTotal,
    updateQty,
    removeItem,
    clearCart,
  } = useCart();

  const {
    activeTrackOrder,
    saveOrder,
    confirmActiveOrder,
    clearActiveTrackOrder,
  } = useOrders();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [liveLocation, setLiveLocation] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmingAdmin, setConfirmingAdmin] = useState(false);
  const stageCardRef = useRef(null);

  useEffect(() => {
    if (items.length > 0 && activeTrackOrder?.status === 'confirmed') {
      clearActiveTrackOrder();
    }
  }, [items.length, activeTrackOrder?.status, clearActiveTrackOrder]);

  useEffect(() => {
    if (activeTrackOrder) {
      return animateOrderConfirmed(stageCardRef.current);
    }
  }, [activeTrackOrder?.status, activeTrackOrder?.id]);

  const handleMapConfirm = (pin) => {
    setLiveLocation(pin);
    setForm((prev) => ({
      ...prev,
      address: pin.label || prev.address,
    }));
    setErrors((prev) => ({ ...prev, address: undefined }));
    toast.success('Drop location pinned!');
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    const parsed = trackOrderSchema.safeParse({
      ...form,
      orderType,
      distanceKm,
      hasLivePin: Boolean(liveLocation),
    });

    if (!parsed.success) {
      const next = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || 'form';
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const combinedAddress =
      orderType === 'pickup'
        ? 'Self-Pickup at Burger House Café Counter'
        : [
            parsed.data.address.trim(),
            liveLocation ? `Pin: ${liveLocation.lat}, ${liveLocation.lng}` : '',
          ]
            .filter(Boolean)
            .join(' · ');

    try {
      const res = await api.createOrder({
        customer: {
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone,
        },
        orderType: parsed.data.orderType,
        distanceKm: parsed.data.orderType === 'pickup' ? 0 : parsed.data.distanceKm,
        address: combinedAddress,
        location: orderType === 'delivery' ? liveLocation : null,
        items: items.map((item) => ({ id: item.id, qty: item.qty })),
      });

      saveOrder(res.order);
      clearCart();
      toast.success(`Call ${siteConfig.phoneDisplay} to confirm your order.`);
    } catch (err) {
      toast.error(err.message || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminConfirm = async () => {
    if (!activeTrackOrder) return;
    setConfirmingAdmin(true);
    try {
      const res = await api.confirmOrder(activeTrackOrder.id);
      confirmActiveOrder(res.order);
      toast.success('Order confirmed by admin — Order Placed!');
    } catch {
      confirmActiveOrder({ ...activeTrackOrder, status: 'confirmed' });
      toast.success('Order confirmed — Order Placed!');
    } finally {
      setConfirmingAdmin(false);
    }
  };

  const activeOrderDisplay = items.length === 0 ? activeTrackOrder : null;

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-[#5C5148]">
        <Link to="/" className="hover:text-[#171311] hover:underline">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#171311]">Track &amp; Place Order</span>
      </nav>

      {/* Clean Header */}
      <div className="space-y-1">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#D92D20]">
          Checkout &amp; Confirmation
        </p>
        <h1 className="font-poster text-4xl tracking-wide text-[#171311] sm:text-5xl">
          COMPLETE YOUR ORDER
        </h1>
      </div>

      {/* STEP 3: ORDER PLACED (After Admin Confirms) */}
      {activeOrderDisplay?.status === 'confirmed' ? (
        <section ref={stageCardRef} className="diner-card space-y-6 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div
              data-confirm-badge
              className="flex h-16 w-16 items-center justify-center rounded-full border-[2px] border-[#171311] bg-[#15803D] text-white shadow-[3px_3px_0px_#171311]"
            >
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <p data-confirm-item className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-[#15803D]">
              Admin Confirmed
            </p>
            <h2 data-confirm-item className="mt-1 font-poster text-4xl tracking-wide text-[#171311]">
              ORDER PLACED!
            </h2>
            <p data-confirm-item className="mt-2 max-w-md text-sm text-[#5C5148]">
              Your food is now firing fresh in the Burger House Café kitchen.
            </p>
          </div>

          <div data-confirm-item className="space-y-3 rounded-xl border border-[#E2D4C0] bg-[#F1E8DA] p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2D4C0] pb-2.5">
              <span className="font-display font-bold text-[#171311]">
                {activeOrderDisplay.customer?.name} · +91 {formatPhone(activeOrderDisplay.customer?.phone)}
              </span>
              <span className="font-mono text-base font-extrabold tabular-nums text-[#171311]">
                Total: {formatINR(activeOrderDisplay.total)}
              </span>
            </div>

            <ul className="space-y-1.5 text-xs text-[#171311]">
              {activeOrderDisplay.items?.map((item) => (
                <li key={item.id} className="flex justify-between font-mono tabular-nums">
                  <span className="font-sans font-medium">
                    {item.name} × {item.qty}
                  </span>
                  <span className="font-bold">{formatINR(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2D4C0] pt-2.5 text-xs text-[#5C5148]">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D92D20]" />
                <span>{activeOrderDisplay.address}</span>
              </span>
              {activeOrderDisplay.location?.mapsUrl && (
                <a
                  href={activeOrderDisplay.location.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono font-bold text-[#15803D] underline"
                >
                  Open Pin <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          <div data-confirm-item className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              onClick={clearActiveTrackOrder}
              className="diner-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F5A623] px-5 py-2.5 text-sm font-extrabold text-[#171311]"
            >
              <span>Order More Items</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      ) : activeOrderDisplay?.status === 'awaiting_call' ? (
        /* STEP 2: CALL TO CONFIRM BOX -> ADMIN CONFIRMS */
        <section ref={stageCardRef} className="diner-card space-y-6 rounded-2xl p-6 sm:p-8">
          <div className="space-y-2 text-center">
            <span
              data-confirm-badge
              className="inline-flex items-center gap-1.5 rounded-md border-[1.5px] border-[#171311] bg-[#F5A623] px-3 py-1 font-mono text-xs font-extrabold uppercase tracking-wider text-[#171311]"
            >
              <Phone className="h-3.5 w-3.5 text-[#D92D20]" />
              Step 2 · Confirmation Required
            </span>
            <h2 data-confirm-item className="font-poster text-4xl tracking-wide text-[#171311]">
              CALL TO CONFIRM YOUR ORDER
            </h2>
            <p data-confirm-item className="mx-auto max-w-md text-sm text-[#5C5148]">
              Tap the button below to call Burger House Café. Once our kitchen confirms your order on the call, it will be marked as placed.
            </p>
          </div>

          {/* Summary Box */}
          <div data-confirm-item className="space-y-2.5 rounded-xl border-[1.5px] border-[#171311] bg-[#FAF5EE] p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2D4C0] pb-2">
              <span className="font-display text-sm font-bold text-[#171311]">
                {activeOrderDisplay.customer?.name} (+91 {formatPhone(activeOrderDisplay.customer?.phone)})
              </span>
              <span className="font-mono text-base font-extrabold tabular-nums text-[#D92D20]">
                Total: {formatINR(activeOrderDisplay.total)}
              </span>
            </div>

            <div className="space-y-1">
              {activeOrderDisplay.items?.map((item) => (
                <div key={item.id} className="flex justify-between font-mono tabular-nums text-[#5C5148]">
                  <span className="font-sans text-[#171311]">
                    {item.name} × {item.qty}
                  </span>
                  <span>{formatINR(item.price * item.qty)}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#E2D4C0] pt-2 text-[#5C5148]">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#D92D20]" />
                {activeOrderDisplay.address}
              </span>
              {activeOrderDisplay.location?.mapsUrl && (
                <a
                  href={activeOrderDisplay.location.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono font-bold text-[#15803D] underline"
                >
                  Open Pin <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          {/* Primary Call to Confirm Button */}
          <a
            data-confirm-item
            href={siteConfig.telHref}
            className="diner-btn flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#D92D20] px-5 py-3.5 text-center text-base font-extrabold text-white"
          >
            <Phone className="h-5 w-5" />
            <span>Call {siteConfig.phoneDisplay} to Confirm</span>
          </a>

          {/* Demo Admin Confirm Trigger */}
          <div
            data-confirm-item
            className="flex flex-col items-center justify-between gap-3 rounded-xl border border-dashed border-[#171311]/40 bg-[#F1E8DA] p-4 sm:flex-row"
          >
            <div className="text-center sm:text-left">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#171311]">
                Admin Confirmation (Demo Preview)
              </p>
              <p className="text-xs text-[#5C5148]">
                No admin panel yet — tap to simulate the admin confirming this order after the call.
              </p>
            </div>
            <button
              type="button"
              disabled={confirmingAdmin}
              onClick={handleAdminConfirm}
              className="diner-btn inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-[#15803D] px-4 py-2 text-xs font-extrabold text-white disabled:opacity-60"
            >
              {confirmingAdmin ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              <span>Admin Confirm Order</span>
            </button>
          </div>
        </section>
      ) : items.length === 0 ? (
        /* EMPTY BAG STATE */
        <section className="diner-card flex flex-col items-center rounded-2xl p-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl border-[1.5px] border-[#171311] bg-[#F5A623] shadow-[3px_3px_0px_#171311]">
            <ShoppingBag className="h-7 w-7 text-[#171311]" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-extrabold text-[#171311]">
            No items selected yet
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#5C5148]">
            Add burgers, wraps, or fries to your bag from the Menu first — then come right back here to see your total, pick your drop location on the map, and place your order.
          </p>
          <Link
            to="/"
            className="diner-btn mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D92D20] px-5 py-2.5 text-sm font-extrabold text-white"
          >
            <span>Browse Menu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      ) : (
        /* STEP 1: CART TOTAL + CUSTOMER FORM + INTERACTIVE MAP PICKER + PLACE ORDER */
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Selected Items & Total Amount */}
          <section className="diner-card space-y-4 rounded-2xl p-5 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[#E2D4C0] pb-3">
              <h2 className="font-display text-lg font-extrabold text-[#171311]">
                Your Bag
              </h2>
              <Link to="/" className="font-mono text-xs font-bold text-[#D92D20] hover:underline">
                + Add More
              </Link>
            </div>

            <div className="space-y-2.5">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#E2D4C0] bg-[#FAF5EE] p-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <DietaryBadge dietary={item.dietary} />
                      <p className="truncate font-display text-sm font-bold text-[#171311]">
                        {item.name}
                      </p>
                    </div>
                    <p className="mt-0.5 font-mono text-xs tabular-nums text-[#5C5148]">
                      {formatINR(item.price)} × {item.qty} ={' '}
                      <span className="font-bold text-[#171311]">
                        {formatINR(item.price * item.qty)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <div className="inline-flex items-center overflow-hidden rounded border border-[#171311] bg-white">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.qty - 1)}
                        className="inline-flex h-9 w-9 items-center justify-center hover:bg-[#F5A623]"
                        aria-label={`Decrease ${item.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center font-mono text-xs font-bold tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.qty + 1)}
                        className="inline-flex h-9 w-9 items-center justify-center hover:bg-[#F5A623]"
                        aria-label={`Increase ${item.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded text-[#5C5148] hover:text-[#D92D20]"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Delivery vs Self Pickup */}
            <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#E2D4C0] bg-[#F1E8DA] p-1">
              <button
                type="button"
                onClick={() => setOrderType('delivery')}
                className={cn(
                  'inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md text-xs font-bold transition-colors',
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
                  'inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md text-xs font-bold transition-colors',
                  orderType === 'pickup'
                    ? 'bg-[#171311] text-[#FAF5EE]'
                    : 'text-[#5C5148] hover:text-[#171311]'
                )}
              >
                <Store className="h-3.5 w-3.5" />
                Self Pickup
              </button>
            </div>

            {orderType === 'delivery' && (
              <div className="space-y-2 rounded-xl border border-[#E2D4C0] bg-[#FAF5EE] p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#171311]">Approx. Distance</span>
                  <span className="font-mono font-bold tabular-nums text-[#171311]">
                    {distanceKm} km
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="12"
                  step="0.5"
                  value={Math.min(12, distanceKm)}
                  onChange={(e) => setDistanceKm(Number(e.target.value))}
                  aria-label="Delivery distance in km"
                  className="w-full accent-[#D92D20]"
                />
                <div className="grid grid-cols-4 gap-1">
                  {DISTANCE_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setDistanceKm(p.value)}
                      className={cn(
                        'min-h-[34px] rounded border font-mono text-[10px] font-bold tabular-nums',
                        (p.value <= 2 && distanceKm <= 2) ||
                          (p.value > 2 && p.value <= 5 && distanceKm > 2 && distanceKm <= 5) ||
                          (p.value > 5 && p.value <= 8 && distanceKm > 5 && distanceKm <= 8) ||
                          (p.value > 8 && distanceKm > 8)
                          ? 'border-[#171311] bg-[#F5A623] text-[#171311]'
                          : 'border-[#E2D4C0] bg-white text-[#5C5148]'
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                {!deliveryEstimate.available && (
                  <p className="flex items-start gap-1.5 text-[11px] font-semibold text-[#D92D20]">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Online delivery stops at 8 km. Call {siteConfig.phoneDisplay}.
                  </p>
                )}
              </div>
            )}

            {/* Total Amount Box */}
            <div className="space-y-1.5 rounded-xl border-[1.5px] border-[#171311] bg-[#F1E8DA] p-3.5 font-mono text-xs tabular-nums">
              <div className="flex justify-between text-[#5C5148]">
                <span>Food Subtotal</span>
                <span className="font-bold text-[#171311]">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5C5148]">
                <span>Delivery Fee</span>
                <span className={deliveryFee === 0 ? 'font-bold text-[#15803D]' : 'font-bold text-[#171311]'}>
                  {!deliveryEstimate.available
                    ? 'Call Only'
                    : deliveryFee === 0
                    ? 'FREE (₹0)'
                    : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-dashed border-[#171311]/25 pt-2 text-base font-extrabold text-[#171311]">
                <span>Total Amount</span>
                <span>{deliveryEstimate.available ? formatINR(grandTotal) : '—'}</span>
              </div>
            </div>
          </section>

          {/* Right: Customer Form + Open Map Picker + Place Order */}
          <section className="diner-card rounded-2xl p-5 sm:p-6 lg:col-span-7">
            <form onSubmit={handlePlaceOrder} noValidate className="space-y-4">
              <div className="border-b border-[#E2D4C0] pb-3">
                <h2 className="font-display text-xl font-extrabold text-[#171311]">
                  Delivery &amp; Contact Details
                </h2>
                <p className="mt-0.5 text-xs text-[#5C5148]">
                  Fill in your details and pick your drop location on the interactive map.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="track-name" className="text-xs font-bold text-[#171311]">
                    Full Name <span className="text-[#D92D20]">*</span>
                  </Label>
                  <Input
                    id="track-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Aarav Reddy"
                    className="min-h-[44px] border-[1.5px] border-[#171311] bg-white text-sm"
                  />
                  {errors.name && (
                    <p className="text-[11px] font-medium text-[#D92D20]">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="track-email" className="text-xs font-bold text-[#171311]">
                    Email Address <span className="text-[#D92D20]">*</span>
                  </Label>
                  <Input
                    id="track-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="min-h-[44px] border-[1.5px] border-[#171311] bg-white text-sm"
                  />
                  {errors.email && (
                    <p className="text-[11px] font-medium text-[#D92D20]">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="track-phone" className="text-xs font-bold text-[#171311]">
                    Phone Number <span className="text-[#D92D20]">*</span>
                  </Label>
                  <div className="flex">
                    <span className="inline-flex items-center rounded-l-md border-[1.5px] border-r-0 border-[#171311] bg-[#F1E8DA] px-2.5 font-mono text-xs font-bold text-[#171311]">
                      +91
                    </span>
                    <Input
                      id="track-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={14}
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="98490 12345"
                      className="min-h-[44px] rounded-l-none border-[1.5px] border-[#171311] bg-white font-mono text-sm tabular-nums"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-[11px] font-medium text-[#D92D20]">{errors.phone}</p>
                  )}
                </div>
              </div>

              {/* Interactive Map Location Section */}
              {orderType === 'delivery' && (
                <div className="space-y-3 rounded-xl border border-[#E2D4C0] bg-[#FAF5EE] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label className="text-xs font-bold text-[#171311]">
                      Drop Location <span className="text-[#D92D20]">*</span>
                    </Label>
                    <button
                      type="button"
                      onClick={() => setMapOpen(true)}
                      className="diner-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F5A623] px-3.5 py-2 text-xs font-extrabold text-[#171311]"
                    >
                      <LocateFixed className="h-4 w-4 text-[#D92D20]" />
                      <span>
                        {liveLocation ? 'Change Pin on Map' : 'Open Map & Drop Location'}
                      </span>
                    </button>
                  </div>

                  {liveLocation ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#15803D]/40 bg-[#E9F3EC] p-3 text-xs">
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="flex items-center gap-1.5 font-bold text-[#15803D]">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{liveLocation.label}</span>
                        </p>
                        <p className="font-mono text-[11px] text-[#171311]">
                          {liveLocation.lat}, {liveLocation.lng}
                          {liveLocation.accuracy ? ` (±${liveLocation.accuracy}m)` : ' (Custom Pin)'}
                        </p>
                      </div>
                      <a
                        href={liveLocation.mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded border border-[#15803D] bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-[#15803D] hover:bg-[#15803D] hover:text-white"
                      >
                        <span>View Pin</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setMapOpen(true)}
                      className="flex w-full items-center justify-between rounded-lg border border-dashed border-[#171311]/35 bg-white px-3.5 py-3 text-left text-xs text-[#5C5148] transition-colors hover:border-[#171311] hover:bg-[#F5A623]/10"
                    >
                      <span className="flex items-center gap-2 font-medium text-[#171311]">
                        <MapPin className="h-4 w-4 text-[#D92D20]" />
                        Tap to open interactive map (auto-detect GPS or drag pin anywhere)
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#5C5148]" />
                    </button>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor="track-address" className="text-xs font-semibold text-[#5C5148]">
                      Flat / Gate / Landmark Details
                    </Label>
                    <Input
                      id="track-address"
                      type="text"
                      value={form.address}
                      onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                      placeholder="Flat no., building name, gate, or street landmark..."
                      className="min-h-[44px] border-[1.5px] border-[#171311] bg-white text-sm"
                    />
                    {errors.address && (
                      <p className="text-[11px] font-medium text-[#D92D20]">{errors.address}</p>
                    )}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !deliveryEstimate.available}
                className={cn(
                  'diner-btn flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold',
                  submitting || !deliveryEstimate.available
                    ? 'cursor-not-allowed bg-[#E2D4C0] text-[#5C5148] shadow-none'
                    : 'bg-[#D92D20] text-white'
                )}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <>
                    <span>Place Order · {deliveryEstimate.available ? formatINR(grandTotal) : 'Call Only'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </section>
        </div>
      )}

      <MapLocationPicker
        open={mapOpen}
        onOpenChange={setMapOpen}
        initialLocation={liveLocation}
        onConfirm={handleMapConfirm}
      />
    </div>
  );
}
