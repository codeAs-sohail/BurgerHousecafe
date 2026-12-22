import { useState } from 'react';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import StatusPill from '@/components/shared/StatusPill';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { siteConfig } from '@/data/siteConfig';
import { useOpenStatus } from '@/hooks/useOpenStatus';
import { api } from '@/lib/api';

const TOPICS = [
  'General Question',
  'Bulk / Party Order',
  'Delivery Query',
  'Catering / Events',
];

const normalizePhone = (raw) =>
  String(raw || '')
    .trim()
    .replace(/^\+91/, '')
    .replace(/[\s-]/g, '');

const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name (at least 2 characters).'),
  phone: z
    .string()
    .transform(normalizePhone)
    .refine((v) => /^[6-9]\d{9}$/.test(v), {
      message: 'Enter a valid 10-digit Indian mobile number (starts with 6–9).',
    }),
  email: z.string().trim().email('Enter a valid email address.'),
  topic: z.string().min(2, 'Please choose a topic.'),
  message: z.string().trim().min(5, 'Please write at least 5 characters.').max(800),
});

function InstagramSvg() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookSvg() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export default function ContactPage() {
  const openStatus = useOpenStatus();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    topic: 'General Question',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = contactFormSchema.safeParse(form);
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
    try {
      const res = await api.sendContact(parsed.data);
      setReceipt(res.receipt);
      toast.success('Inquiry sent! Our team will reach back shortly.');
    } catch (err) {
      toast.error(err.message || 'Could not send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-[#5C5148]">
        <Link to="/" className="hover:text-[#171311] hover:underline">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#171311]">Contact</span>
      </nav>

      {/* Header */}
      <div className="space-y-1">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#D92D20]">
          Reach the Counter
        </p>
        <h1 className="font-poster text-4xl tracking-wide text-[#171311] sm:text-5xl">
          ORDER LINE, DELIVERY ZONE &amp; INQUIRIES
        </h1>
      </div>

      {/* Split Layout */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Direct Order & Hours Hub (lg:col-span-5) */}
        <div className="space-y-5 lg:col-span-5">
          {/* Oversized Clickable Phone Card */}
          <a
            href={siteConfig.telHref}
            className="diner-btn block rounded-2xl bg-[#D92D20] p-6 text-white"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#F5A623]">
                Order &amp; Confirm Phone
              </span>
              <Phone className="h-5 w-5 text-[#F5A623]" />
            </div>
            <p className="mt-2 font-mono text-3xl font-extrabold tabular-nums tracking-tight sm:text-4xl">
              {siteConfig.phoneDisplay}
            </p>
            <p className="mt-2 text-xs text-white/90">
              Tap to call directly · Daily {siteConfig.hoursDisplay} IST
            </p>
          </a>

          {/* Live IST Status & Hours Card */}
          <div className="diner-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-display text-base font-extrabold text-[#171311]">
                <Clock className="h-4 w-4 text-[#D92D20]" />
                {siteConfig.hoursShort} Daily
              </span>
              <StatusPill isOpen={openStatus.isOpen} label={openStatus.label} />
            </div>
            <p className="font-mono text-xs text-[#5C5148]">
              {openStatus.countdownText} · {siteConfig.city}, {siteConfig.region}
            </p>
            <p className="flex items-center gap-1.5 border-t border-[#E2D4C0] pt-2.5 text-xs text-[#5C5148]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D92D20]" />
              <span>{siteConfig.streetAddressPlaceholder}</span>
            </p>
          </div>

          {/* Free Delivery Zone Visualizer Card (Concentric Radius SVG) */}
          <div className="diner-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-[#171311]">
                <Truck className="h-4 w-4 text-[#15803D]" />
                Hyderabad Delivery Radius
              </h2>
              <span className="rounded bg-[#E9F3EC] px-2 py-0.5 font-mono text-[10px] font-bold text-[#15803D]">
                0–2 KM FREE
              </span>
            </div>

            <div className="flex flex-col items-center gap-4 rounded-xl border border-[#E2D4C0] bg-[#FAF5EE] p-3.5 min-[400px]:flex-row">
              {/* Clean SVG Concentric Radius Graphic */}
              <svg
                width="108"
                height="108"
                viewBox="0 0 124 124"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Concentric delivery zones: 0 to 2 km free, 2 to 5 km 30 rupees, 5 to 8 km 50 rupees"
                className="shrink-0 sm:h-[124px] sm:w-[124px]"
              >
                {/* 5-8 km ring */}
                <circle cx="62" cy="62" r="56" fill="#F1E8DA" stroke="#171311" strokeWidth="1.5" strokeDasharray="4 3" />
                {/* 2-5 km ring */}
                <circle cx="62" cy="62" r="39" fill="#FDF1D6" stroke="#F5A623" strokeWidth="1.75" />
                {/* 0-2 km FREE ring */}
                <circle cx="62" cy="62" r="22" fill="#E9F3EC" stroke="#15803D" strokeWidth="2" />
                {/* Café pin center */}
                <circle cx="62" cy="62" r="5" fill="#D92D20" stroke="#171311" strokeWidth="1.5" />
              </svg>

              <ul className="space-y-2 text-xs">
                <li className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#15803D]" />
                  <span className="font-mono font-bold tabular-nums text-[#171311]">
                    0–2 km: FREE (₹0)
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F5A623]" />
                  <span className="font-mono font-semibold tabular-nums text-[#5C5148]">
                    2–5 km: ₹30 (est.)
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#171311] bg-[#F1E8DA]" />
                  <span className="font-mono font-semibold tabular-nums text-[#5C5148]">
                    5–8 km: ₹50 (est.)
                  </span>
                </li>
              </ul>
            </div>

            <p className="text-[11px] leading-relaxed text-[#5C5148]">
              {siteConfig.deliveryEstimateNote}
            </p>
          </div>

          {/* Styled Social Media Card Grid */}
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
            <a
              href={siteConfig.social.instagram}
              target="_blank"
              rel="noreferrer"
              className="diner-card diner-card-hover flex min-w-0 items-center justify-between gap-2 rounded-xl p-3.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="shrink-0 rounded-lg bg-[#FCECE8] p-2 text-[#D92D20]">
                  <InstagramSvg />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-xs font-extrabold text-[#171311]">Instagram</p>
                  <p className="truncate font-mono text-[10px] text-[#5C5148]">{siteConfig.social.instagramHandle}</p>
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5C5148]" />
            </a>

            <a
              href={siteConfig.social.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="diner-card diner-card-hover flex min-w-0 items-center justify-between gap-2 rounded-xl p-3.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="shrink-0 rounded-lg bg-[#E9F3EC] p-2 text-[#15803D]">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-xs font-extrabold text-[#171311]">WhatsApp</p>
                  <p className="truncate font-mono text-[10px] text-[#5C5148]">Quick Ping</p>
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5C5148]" />
            </a>

            <a
              href={siteConfig.social.facebook}
              target="_blank"
              rel="noreferrer"
              className="diner-card diner-card-hover flex min-w-0 items-center justify-between gap-2 rounded-xl p-3.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="shrink-0 rounded-lg bg-[#F1E8DA] p-2 text-[#171311]">
                  <FacebookSvg />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-xs font-extrabold text-[#171311]">Facebook</p>
                  <p className="truncate font-mono text-[10px] text-[#5C5148]">Updates</p>
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5C5148]" />
            </a>

            <a
              href={siteConfig.social.maps}
              target="_blank"
              rel="noreferrer"
              className="diner-card diner-card-hover flex min-w-0 items-center justify-between gap-2 rounded-xl p-3.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="shrink-0 rounded-lg bg-[#FDF1D6] p-2 text-[#9A5B04]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-xs font-extrabold text-[#171311]">Directions</p>
                  <p className="truncate font-mono text-[10px] text-[#5C5148]">Google Maps</p>
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5C5148]" />
            </a>
          </div>
        </div>

        {/* Right: Quick Message / Bulk Order / Party Inquiry Form (lg:col-span-7) */}
        <div className="diner-card rounded-2xl p-6 sm:p-8 lg:col-span-7">
          {receipt ? (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-[1.5px] border-[#171311] bg-[#15803D] text-white shadow-[3px_3px_0px_#171311]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-[#15803D]">
                Inquiry Logged · {receipt.id}
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#171311]">
                We received your message, {receipt.name}!
              </h2>
              <p className="mt-2 max-w-md text-sm text-[#5C5148]">
                Topic: <span className="font-semibold text-[#171311]">{receipt.topic}</span>. For same-night bulk or party orders, call{' '}
                <a href={siteConfig.telHref} className="font-mono font-bold text-[#D92D20] underline">
                  {siteConfig.phoneDisplay}
                </a>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setForm({
                    name: '',
                    phone: '',
                    email: '',
                    topic: 'General Question',
                    message: '',
                  });
                }}
                className="diner-btn mt-6 rounded-lg bg-[#F5A623] px-5 py-2.5 text-sm font-extrabold text-[#171311]"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="border-b border-[#E2D4C0] pb-3">
                <h2 className="font-display text-2xl font-extrabold text-[#171311]">
                  Send a message or party inquiry
                </h2>
                <p className="mt-1 text-xs text-[#5C5148]">
                  Planning a midnight office drop, hostel feast, or group combo? Let us know below.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ct-name" className="text-xs font-bold text-[#171311]">
                    Full Name <span className="text-[#D92D20]">*</span>
                  </Label>
                  <Input
                    id="ct-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Rohan Kulkarni"
                    className="border-[1.5px] border-[#171311] bg-[#FAF5EE]/50"
                  />
                  {errors.name && (
                    <p className="text-[11px] font-medium text-[#D92D20]">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ct-phone" className="text-xs font-bold text-[#171311]">
                    Phone Number <span className="text-[#D92D20]">*</span>
                  </Label>
                  <div className="flex">
                    <span className="inline-flex items-center rounded-l-md border-[1.5px] border-r-0 border-[#171311] bg-[#F1E8DA] px-2.5 font-mono text-xs font-bold text-[#171311]">
                      +91
                    </span>
                    <Input
                      id="ct-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={14}
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="98490 12345"
                      className="rounded-l-none border-[1.5px] border-[#171311] bg-[#FAF5EE]/50 font-mono tabular-nums"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-[11px] font-medium text-[#D92D20]">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ct-email" className="text-xs font-bold text-[#171311]">
                    Email Address <span className="text-[#D92D20]">*</span>
                  </Label>
                  <Input
                    id="ct-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="border-[1.5px] border-[#171311] bg-[#FAF5EE]/50"
                  />
                  {errors.email && (
                    <p className="text-[11px] font-medium text-[#D92D20]">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-[#171311]">
                    Inquiry Topic <span className="text-[#D92D20]">*</span>
                  </Label>
                  <Select
                    value={form.topic}
                    onValueChange={(value) => setForm((p) => ({ ...p, topic: value }))}
                  >
                    <SelectTrigger className="border-[1.5px] border-[#171311] bg-[#FAF5EE]/50 text-sm">
                      <SelectValue placeholder="Choose topic" />
                    </SelectTrigger>
                    <SelectContent className="border-[1.5px] border-[#171311] bg-white">
                      {TOPICS.map((topic) => (
                        <SelectItem key={topic} value={topic}>
                          {topic}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.topic && (
                    <p className="text-[11px] font-medium text-[#D92D20]">{errors.topic}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ct-message" className="text-xs font-bold text-[#171311]">
                  Message / Order Details <span className="text-[#D92D20]">*</span>
                </Label>
                <Textarea
                  id="ct-message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Share guest count, preferred items, or delivery question..."
                  className="border-[1.5px] border-[#171311] bg-[#FAF5EE]/50"
                />
                {errors.message && (
                  <p className="text-[11px] font-medium text-[#D92D20]">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="diner-btn inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#D92D20] px-5 text-sm font-extrabold text-white disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending Message...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
