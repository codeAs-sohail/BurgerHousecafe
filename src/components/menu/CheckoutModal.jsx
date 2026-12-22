import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  Navigation,
  Phone,
  Store,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useCart } from '@/context/CartContext';
import { useOrders } from '@/context/OrdersContext';
import { siteConfig } from '@/data/siteConfig';
import { api } from '@/lib/api';
import { calculateDeliveryEstimate } from '@/lib/delivery';
import { formatINR, formatPhone } from '@/lib/format';
import { animateOrderConfirmed } from '@/lib/motion';
import { cn } from '@/lib/utils';

const normalizePhone = (raw) =>
  String(raw || '')
    .trim()
    .replace(/^\+91/, '')
    .replace(/[\s-]/g, '');

const checkoutSchema = z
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
    address: z.string().trim().max(240),
    notes: z.string().trim().max(240).optional().default(''),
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
      if (!val.address || val.address.trim().length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['address'],
          message: 'Enter your area, landmark, or flat number (at least 5 characters).',
        });
      }
    }
  });

function buildOrderSummaryText(order) {
  const itemLines = order.items
    .map((item) => `- ${item.name} x${item.qty} - ${formatINR(item.price * item.qty)}`)
    .join('\n');

  return [
    `*Burger House Cafe - Order ${order.id}*`,
    `Customer: ${order.customer.name} (+91 ${formatPhone(order.customer.phone)})`,
    `Mode: ${order.orderType === 'pickup' ? 'Self Pickup' : `Delivery (${order.distanceKm} km)`}`,
    order.orderType === 'delivery' ? `Address: ${order.address}` : null,
    order.notes ? `Notes: ${order.notes}` : null,
    '',
    '*Items:*',
    itemLines,
    '',
    `Food Subtotal: ${formatINR(order.subtotal)}`,
    `Delivery Fee: ${order.deliveryFee === 0 ? 'FREE (₹0)' : formatINR(order.deliveryFee)}`,
    `Grand Total: ${formatINR(order.total)}`,
  ]
    .filter((line) => line !== null)
    .join('\n');
}

export default function CheckoutModal() {
  const {
    items,
    subtotal,
    orderType,
    setOrderType,
    distanceKm,
    setDistanceKm,
    isCheckoutOpen,
    setIsCheckoutOpen,
    setIsCartOpen,
    clearCart,
  } = useCart();

  const { saveOrder } = useOrders();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const confirmRef = useRef(null);

  useEffect(() => {
    if (!confirmedOrder) return;
    return animateOrderConfirmed(confirmRef.current);
  }, [confirmedOrder]);

  // Reset confirmation screen whenever modal opens with active items
  useEffect(() => {
    if (isCheckoutOpen && items.length > 0 && confirmedOrder) {
      setConfirmedOrder(null);
      setErrors({});
      setServerError('');
    }
  }, [isCheckoutOpen, items.length]);

  const deliveryCalc = calculateDeliveryEstimate(orderType, distanceKm);
  const feeAmount = deliveryCalc.available ? deliveryCalc.fee : 0;
  const grandTotal = subtotal + feeAmount;

  const handleBackToCart = () => {
    setIsCheckoutOpen(false);
    setIsCartOpen(true);
  };

  const handleCloseModal = (nextOpen) => {
    setIsCheckoutOpen(nextOpen);
    if (!nextOpen) {
      setErrors({});
      setServerError('');
      setCopiedId(false);
      setCopiedSummary(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const parsed = checkoutSchema.safeParse({
      ...form,
      orderType,
      distanceKm,
    });

    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || 'form';
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await api.createOrder({
        customer: {
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone,
        },
        orderType: parsed.data.orderType,
        distanceKm: parsed.data.orderType === 'pickup' ? 0 : parsed.data.distanceKm,
        address: parsed.data.address,
        notes: parsed.data.notes,
        items: items.map((i) => ({ id: i.id, qty: i.qty })),
      });

      const orderReceipt = response.order;
      saveOrder(orderReceipt);
      clearCart();
      setConfirmedOrder(orderReceipt);
      toast.success(`Order ${orderReceipt.id} logged! Call ${siteConfig.phoneDisplay} to confirm.`);
    } catch (err) {
      setServerError(err.message || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyOrderId = async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(confirmedOrder.id);
      setCopiedId(true);
      toast.success(`Copied ${confirmedOrder.id}`);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      toast.error('Clipboard copy unavailable');
    }
  };

  const handleCopySummary = async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(buildOrderSummaryText(confirmedOrder));
      setCopiedSummary(true);
      toast.success('Order summary copied');
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      toast.error('Clipboard copy unavailable');
    }
  };

  const whatsappHref = confirmedOrder
    ? `${siteConfig.social.whatsapp}?text=${encodeURIComponent(
        buildOrderSummaryText(confirmedOrder)
      )}`
    : siteConfig.social.whatsapp;

  return (
    <Dialog open={isCheckoutOpen} onOpenChange={handleCloseModal}>
      <DialogContent className="max-h-[92vh] overflow-y-auto border-[2px] border-[#171311] bg-[#FAF5EE] p-0 text-[#171311] shadow-[5px_5px_0px_#171311] sm:max-w-lg">
        {!confirmedOrder ? (
          /* STEP 2: CUSTOMER ORDER DETAILS FORM */
          <form onSubmit={handleSubmit} noValidate>
            <DialogHeader className="border-b-[1.5px] border-[#171311] bg-white px-5 py-4 text-left">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBackToCart}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#171311] bg-[#F1E8DA] text-[#171311] transition-colors hover:bg-[#F5A623]"
                  aria-label="Back to cart"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <div>
                  <DialogTitle className="font-display text-lg font-extrabold text-[#171311]">
                    Order Details
                  </DialogTitle>
                  <DialogDescription className="text-xs text-[#5C5148]">
                    Step 2 of 3 · Enter your contact details to get your Order ID
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-4 px-5 py-4">
              {serverError && (
                <div className="flex items-start gap-2 rounded-lg border border-[#D92D20] bg-[#D92D20]/10 p-3 text-xs font-medium text-[#D92D20]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* Order Mode Switch */}
              <div className="grid grid-cols-2 gap-2 rounded-lg border-[1.5px] border-[#171311] bg-[#F1E8DA] p-1">
                <button
                  type="button"
                  onClick={() => setOrderType('delivery')}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-bold transition-colors',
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
                    'inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-bold transition-colors',
                    orderType === 'pickup'
                      ? 'bg-[#171311] text-[#FAF5EE]'
                      : 'text-[#5C5148] hover:text-[#171311]'
                  )}
                >
                  <Store className="h-3.5 w-3.5" />
                  Self Pickup
                </button>
              </div>

              {/* Customer Details */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="checkout-name" className="text-xs font-bold text-[#171311]">
                    Full Name <span className="text-[#D92D20]">*</span>
                  </Label>
                  <Input
                    id="checkout-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Aarav Reddy"
                    className="border-[1.5px] border-[#171311] bg-white text-sm"
                  />
                  {errors.name && (
                    <p className="text-[11px] font-medium text-[#D92D20]">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="checkout-phone" className="text-xs font-bold text-[#171311]">
                    Phone Number <span className="text-[#D92D20]">*</span>
                  </Label>
                  <div className="flex">
                    <span className="inline-flex items-center rounded-l-md border-[1.5px] border-r-0 border-[#171311] bg-[#F1E8DA] px-2.5 font-mono text-xs font-bold text-[#171311]">
                      +91
                    </span>
                    <Input
                      id="checkout-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={14}
                      value={form.phone}
                      onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder="98490 12345"
                      className="rounded-l-none border-[1.5px] border-[#171311] bg-white font-mono text-sm tabular-nums"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-[11px] font-medium text-[#D92D20]">{errors.phone}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="checkout-email" className="text-xs font-bold text-[#171311]">
                    Email Address <span className="text-[#D92D20]">*</span>
                  </Label>
                  <Input
                    id="checkout-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="border-[1.5px] border-[#171311] bg-white text-sm"
                  />
                  {errors.email && (
                    <p className="text-[11px] font-medium text-[#D92D20]">{errors.email}</p>
                  )}
                </div>
              </div>

              {/* Conditional Delivery Fields */}
              {orderType === 'delivery' && (
                <div className="space-y-3 rounded-xl border border-[#E2D4C0] bg-[#F1E8DA]/70 p-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="checkout-distance" className="text-xs font-bold text-[#171311]">
                      Delivery Distance (km)
                    </Label>
                    <div className="flex items-center gap-1.5">
                      <Input
                        id="checkout-distance"
                        type="number"
                        min="0"
                        max="15"
                        step="0.5"
                        value={distanceKm}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (!Number.isNaN(v)) setDistanceKm(Math.min(15, Math.max(0, v)));
                        }}
                        className="h-8 w-20 border-[1.5px] border-[#171311] bg-white text-right font-mono text-xs font-bold tabular-nums"
                      />
                      <span className="font-mono text-xs text-[#5C5148]">km</span>
                    </div>
                  </div>
                  {errors.distanceKm && (
                    <div className="space-y-1.5 rounded-md bg-[#D92D20]/10 p-2 text-[11px] font-medium text-[#D92D20]">
                      <p>{errors.distanceKm}</p>
                      <a
                        href={siteConfig.telHref}
                        className="inline-flex items-center gap-1 font-mono font-bold underline"
                      >
                        <Phone className="h-3 w-3" /> Call {siteConfig.phoneDisplay}
                      </a>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor="checkout-address" className="text-xs font-bold text-[#171311]">
                      Area / Landmark / Flat No. <span className="text-[#D92D20]">*</span>
                    </Label>
                    <Input
                      id="checkout-address"
                      type="text"
                      value={form.address}
                      onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                      placeholder="e.g. Flat 204, near Masab Tank Flyover"
                      className="border-[1.5px] border-[#171311] bg-white text-sm"
                    />
                    {errors.address && (
                      <p className="text-[11px] font-medium text-[#D92D20]">{errors.address}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Special Instructions */}
              <div className="space-y-1.5">
                <Label htmlFor="checkout-notes" className="text-xs font-bold text-[#171311]">
                  Special Instructions <span className="font-normal text-[#5C5148]">(optional)</span>
                </Label>
                <Textarea
                  id="checkout-notes"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Less spicy, extra tissues, ring bell once..."
                  className="resize-none border-[1.5px] border-[#171311] bg-white text-sm"
                />
              </div>

              {/* Compact Read-Only Order Summary */}
              <div className="space-y-2 rounded-xl border-[1.5px] border-[#171311] bg-white p-3.5 text-xs">
                <div className="flex items-center justify-between font-bold text-[#171311]">
                  <span>Order Summary ({items.reduce((s, i) => s + i.qty, 0)} items)</span>
                  <button
                    type="button"
                    onClick={handleBackToCart}
                    className="font-mono text-[11px] text-[#D92D20] underline"
                  >
                    Edit Bag
                  </button>
                </div>

                <div className="max-h-24 space-y-1 overflow-y-auto border-y border-[#E2D4C0] py-2 text-[11px] text-[#5C5148]">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between font-mono tabular-nums">
                      <span className="truncate pr-2 font-sans text-[#171311]">
                        {item.name} × {item.qty}
                      </span>
                      <span>{formatINR(item.price * item.qty)}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1 font-mono tabular-nums">
                  <div className="flex justify-between text-[#5C5148]">
                    <span>Food Subtotal</span>
                    <span className="text-[#171311]">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#5C5148]">
                    <span>Delivery Fee</span>
                    <span className={feeAmount === 0 ? 'font-bold text-[#15803D]' : 'text-[#171311]'}>
                      {!deliveryCalc.available
                        ? 'Call Required'
                        : feeAmount === 0
                        ? 'FREE (₹0)'
                        : formatINR(feeAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-[#E2D4C0] pt-1.5 text-sm font-extrabold text-[#171311]">
                    <span>Grand Total</span>
                    <span>{deliveryCalc.available ? formatINR(grandTotal) : '—'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t-[1.5px] border-[#171311] bg-white px-5 py-3.5">
              <button
                type="submit"
                disabled={submitting || items.length === 0 || !deliveryCalc.available}
                className={cn(
                  'diner-btn flex h-11 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-extrabold',
                  submitting || !deliveryCalc.available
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
                  <span>Place Order · {deliveryCalc.available ? formatINR(grandTotal) : 'Call Only'}</span>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* STEP 3: ORDER PLACED / CALL TO CONFIRM SCREEN */
          <div ref={confirmRef} className="space-y-5 p-5 sm:p-6">
            <div className="flex flex-col items-center text-center">
              <div
                data-confirm-badge
                className="flex h-14 w-14 items-center justify-center rounded-full border-[2px] border-[#171311] bg-[#15803D] text-white shadow-[3px_3px_0px_#171311]"
              >
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <p data-confirm-item className="mt-3 font-mono text-[11px] font-bold uppercase tracking-widest text-[#15803D]">
                Order Logged Successfully
              </p>
              <h2 data-confirm-item className="mt-1 font-poster text-3xl tracking-wide text-[#171311]">
                CALL TO CONFIRM YOUR ORDER
              </h2>

              {/* Memorable Order ID + Copy button */}
              <div
                data-confirm-item
                className="mt-3 inline-flex items-center gap-2 rounded-lg border-[1.5px] border-[#171311] bg-white px-3.5 py-2 shadow-[2px_2px_0px_#171311]"
              >
                <span className="text-xs font-semibold text-[#5C5148]">Order ID:</span>
                <span className="font-mono text-base font-extrabold tabular-nums text-[#171311]">
                  {confirmedOrder.id}
                </span>
                <button
                  type="button"
                  onClick={handleCopyOrderId}
                  className="inline-flex items-center gap-1 rounded border border-[#E2D4C0] bg-[#F1E8DA] px-2 py-0.5 font-mono text-[11px] font-bold text-[#171311] hover:bg-[#F5A623]"
                >
                  {copiedId ? <Check className="h-3 w-3 text-[#15803D]" /> : <Copy className="h-3 w-3" />}
                  {copiedId ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            {/* 3-Step Visual Strip */}
            <div data-confirm-item className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-lg border border-[#15803D]/30 bg-[#E9F3EC] px-2 py-2 font-bold text-[#15803D]">
                1. Order Saved
              </div>
              <div className="rounded-lg border-[1.5px] border-[#171311] bg-[#F5A623] px-2 py-2 font-extrabold text-[#171311] shadow-[2px_2px_0px_#171311]">
                2. Call Now to Confirm
              </div>
              <div className="rounded-lg border border-[#E2D4C0] bg-[#F1E8DA] px-2 py-2 font-semibold text-[#5C5148]">
                3. Freshly Prepared
              </div>
            </div>

            {/* Receipt Summary Box */}
            <div className="space-y-2 rounded-xl border-[1.5px] border-[#171311] bg-white p-3.5 text-xs">
              <div className="flex justify-between font-mono tabular-nums text-[#5C5148]">
                <span>Food Subtotal ({confirmedOrder.items.length} items)</span>
                <span className="font-bold text-[#171311]">{formatINR(confirmedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between font-mono tabular-nums text-[#5C5148]">
                <span>
                  {confirmedOrder.orderType === 'pickup'
                    ? 'Self Pickup'
                    : `Delivery (${confirmedOrder.distanceKm} km)`}
                </span>
                <span className="font-bold text-[#15803D]">
                  {confirmedOrder.deliveryFee === 0
                    ? 'FREE (₹0)'
                    : formatINR(confirmedOrder.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-dashed border-[#E2D4C0] pt-2 font-mono text-sm font-extrabold tabular-nums text-[#171311]">
                <span>Grand Total</span>
                <span>{formatINR(confirmedOrder.total)}</span>
              </div>
            </div>

            {/* Oversized Primary Call CTA */}
            <a
              href={siteConfig.telHref}
              className="diner-btn flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#D92D20] px-5 py-3.5 text-center text-base font-extrabold text-white"
            >
              <Phone className="h-5 w-5" />
              <span>Call {siteConfig.phoneDisplay} to Confirm Order</span>
            </a>

            {/* Secondary Actions */}
            <div className="grid gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-[#171311] bg-white px-3 py-2 text-xs font-bold text-[#171311] hover:bg-[#F1E8DA]"
              >
                {copiedSummary ? <Check className="h-3.5 w-3.5 text-[#15803D]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedSummary ? 'Copied!' : 'Copy Summary'}</span>
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-[#171311] bg-[#E9F3EC] px-3 py-2 text-xs font-bold text-[#15803D] hover:bg-[#d8ecdf]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp Summary</span>
              </a>

              <Link
                to={`/track?id=${encodeURIComponent(confirmedOrder.id)}`}
                onClick={() => handleCloseModal(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-[#171311] bg-[#F5A623] px-3 py-2 text-xs font-bold text-[#171311]"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>Track Order</span>
              </Link>
            </div>

            <p className="text-center font-editorial text-xs text-[#5C5148]">
              This is a live ordering demo. Calling confirms your order directly with the kitchen.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
