import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { AlertTriangle, CheckCircle2, ChevronRight, Loader2, MessageSquareHeart, RotateCcw, Star } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import RatingStars from '@/components/shared/RatingStars';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

const STAR_OPTIONS = [
  { value: 1, label: 'Bad' },
  { value: 2, label: 'Meh' },
  { value: 3, label: 'Good' },
  { value: 4, label: 'Awesome' },
  { value: 5, label: 'Loved it' },
];

const STANDOUT_TAGS = [
  'Food Quality',
  'Crispy Texture',
  'Value for Money',
  'Delivery Speed',
  'Packaging',
  'Late-Night Vibe',
  'Service',
];

const normalizePhone = (raw) =>
  String(raw || '')
    .trim()
    .replace(/^\+91/, '')
    .replace(/[\s-]/g, '');

const feedbackFormSchema = z.object({
  rating: z.number().int().min(1, 'Please select a star rating.').max(5),
  name: z.string().trim().min(2, 'Enter your full name (at least 2 characters).'),
  phone: z
    .string()
    .optional()
    .default('')
    .transform(normalizePhone)
    .refine((val) => val === '' || /^[6-9]\d{9}$/.test(val), {
      message: 'Enter a valid 10-digit Indian mobile number (starts with 6–9).',
    }),
  email: z
    .string()
    .optional()
    .default('')
    .transform((val) => String(val || '').trim())
    .refine((val) => val === '' || z.string().email().safeParse(val).success, {
      message: 'Enter a valid email address.',
    }),
  tags: z.array(z.string()).default([]),
  comment: z.string().trim().max(600).optional().default(''),
});

export default function FeedbackPage() {
  const [reviews, setReviews] = useState([]);
  const [aggregate, setAggregate] = useState({ averageRating: 4.7, totalReviews: 6 });
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewsError, setReviewsError] = useState('');

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [comment, setComment] = useState('');

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedReview, setSubmittedReview] = useState(null);

  const fetchReviews = useCallback(() => {
    setLoadingReviews(true);
    setReviewsError('');
    api
      .getReviews()
      .then((res) => {
        setReviews(res.reviews || []);
        if (res.aggregate) setAggregate(res.aggregate);
      })
      .catch((err) => setReviewsError(err.message || 'Could not load reviews.'))
      .finally(() => setLoadingReviews(false));
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const resetForm = () => {
    setRating(5);
    setHoverRating(0);
    setName('');
    setPhone('');
    setEmail('');
    setSelectedTags([]);
    setComment('');
    setErrors({});
    setSubmittedReview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = feedbackFormSchema.safeParse({
      rating,
      name,
      phone,
      email,
      tags: selectedTags,
      comment,
    });

    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || 'form';
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await api.postFeedback(parsed.data);
      if (res.review) {
        setReviews((prev) => [res.review, ...prev]);
        setSubmittedReview(res.review);
      }
      if (res.aggregate) {
        setAggregate(res.aggregate);
      }
      toast.success('Thank you! Your feedback has been sent to our kitchen team.');
    } catch (err) {
      toast.error(err.message || 'Could not submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeStar = hoverRating || rating;

  return (
    <div className="space-y-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-[#5C5148]">
        <Link to="/" className="transition-colors hover:text-[#171311] hover:underline">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#171311]">Feedback</span>
      </nav>

      {/* Clean 2-Column Editorial Layout */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column (lg:col-span-5) */}
        <div className="space-y-5 lg:col-span-5">
          <div className="space-y-2">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#D92D20]">
              GUEST RELATIONS
            </p>
            <h1 className="font-editorial text-5xl font-medium not-italic tracking-tight text-[#171311] sm:text-6xl">
              Feedback
            </h1>
          </div>

          <div className="rounded-2xl border border-[#E2D4C0] bg-white p-6 shadow-sm">
            <p className="text-sm leading-relaxed text-[#5C5148] sm:text-base">
              Whether you grabbed a midnight Zinger Burger at 1:30 AM, shared Loaded Fries with friends, or ordered delivery within 2 km — tell us how the crunch, warmth, and service held up.
            </p>
            <hr className="my-4 border-[#E2D4C0]" />
            <p className="font-editorial text-sm text-[#171311]">
              &ldquo;Every note goes straight to the Burger House Café kitchen team.&rdquo;
            </p>
          </div>

          {/* Guest Love Snapshot Card */}
          <div className="diner-card rounded-2xl p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5C5148]">
                  Guest Love Snapshot
                </p>
                <div className="mt-1.5 flex items-baseline gap-2.5">
                  <span className="font-mono text-4xl font-extrabold tabular-nums text-[#171311]">
                    {aggregate.averageRating || '4.7'}
                  </span>
                  <span className="font-mono text-xs text-[#5C5148]">/ 5.0</span>
                </div>
              </div>

              <div className="space-y-1 text-right">
                <RatingStars rating={aggregate.averageRating || 5} size="md" />
                <p className="font-mono text-xs font-semibold tabular-nums text-[#5C5148]">
                  {aggregate.totalReviews} guest reviews
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (lg:col-span-7) */}
        <div className="rounded-2xl border border-[#E2D4C0] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          {submittedReview ? (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-[1.5px] border-[#171311] bg-[#15803D] text-white shadow-[3px_3px_0px_#171311]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-[#15803D]">
                Thank You, {submittedReview.name}
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#171311]">
                Your review is live below!
              </h2>
              <p className="mt-2 max-w-md text-sm text-[#5C5148]">
                We&apos;ve logged your {submittedReview.rating}-star rating and shared it directly with our kitchen crew.
              </p>

              <button
                type="button"
                onClick={resetForm}
                className="diner-btn mt-6 inline-flex items-center gap-2 rounded-lg bg-[#F5A623] px-5 py-2.5 text-sm font-extrabold text-[#171311]"
              >
                <MessageSquareHeart className="h-4 w-4" />
                Leave Another Review
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="border-b border-[#E2D4C0] pb-3">
                <h2 className="font-display text-2xl font-extrabold text-[#171311]">
                  Share your experience with us
                </h2>
              </div>

              {/* 5-Star Rating Selector inside soft sand inset panel */}
              <div className="space-y-2.5 rounded-xl border border-[#E2D4C0] bg-[#F1E8DA]/60 p-3 sm:p-4">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5C5148]">
                  RATE OUR SERVICE
                </p>
                <div className="grid grid-cols-5 gap-1 sm:gap-2">
                  {STAR_OPTIONS.map((opt) => {
                    const isFilled = opt.value <= activeStar;
                    const isSelected = opt.value === rating;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onMouseEnter={() => setHoverRating(opt.value)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(opt.value)}
                        className={cn(
                          'flex min-h-[60px] min-w-0 flex-col items-center justify-center gap-1 rounded-lg border px-0.5 py-2 transition-all sm:gap-1.5 sm:px-1.5',
                          isSelected
                            ? 'border-[#171311] bg-white shadow-[2px_2px_0px_#171311]'
                            : 'border-transparent hover:border-[#E2D4C0] hover:bg-white/70'
                        )}
                      >
                        <Star
                          className={cn(
                            'h-5 w-5 transition-transform duration-150 sm:h-6 sm:w-6',
                            isFilled
                              ? 'scale-110 fill-[#F5A623] text-[#171311]'
                              : 'fill-transparent text-[#5C5148]/50'
                          )}
                          strokeWidth={1.75}
                        />
                        <span
                          className={cn(
                            'truncate font-mono text-[9px] font-bold leading-none sm:text-[11px]',
                            isSelected ? 'text-[#171311]' : 'text-[#5C5148]'
                          )}
                        >
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.rating && (
                  <p className="text-xs font-medium text-[#D92D20]">{errors.rating}</p>
                )}
              </div>

              {/* Full Name */}
              <div className="space-y-1.5">
                <Label htmlFor="fb-name" className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5C5148]">
                  FULL NAME <span className="text-[#D92D20]">*</span>
                </Label>
                <Input
                  id="fb-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Zoya Khan"
                  className="border-[#E2D4C0] bg-[#FAF5EE]/50 focus-visible:border-[#171311]"
                />
                {errors.name && (
                  <p className="text-[11px] font-medium text-[#D92D20]">{errors.name}</p>
                )}
              </div>

              {/* Optional Contact Fields (Phone & Email) */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-1">
                    <Label htmlFor="fb-phone" className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5C5148]">
                      MOBILE NUMBER
                    </Label>
                    <span className="text-[10px] text-[#5C5148]/80">
                      Optional · sharing contact is not necessary
                    </span>
                  </div>
                  <div className="flex">
                    <span className="inline-flex items-center rounded-l-md border border-r-0 border-[#E2D4C0] bg-[#F1E8DA] px-2.5 font-mono text-xs font-bold text-[#5C5148]">
                      +91
                    </span>
                    <Input
                      id="fb-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={14}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="98490 12345"
                      className="rounded-l-none border-[#E2D4C0] bg-[#FAF5EE]/50 font-mono tabular-nums focus-visible:border-[#171311]"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-[11px] font-medium text-[#D92D20]">{errors.phone}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-1">
                    <Label htmlFor="fb-email" className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5C5148]">
                      EMAIL ADDRESS
                    </Label>
                    <span className="text-[10px] text-[#5C5148]/80">
                      Optional · sharing contact is not necessary
                    </span>
                  </div>
                  <Input
                    id="fb-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="border-[#E2D4C0] bg-[#FAF5EE]/50 focus-visible:border-[#171311]"
                  />
                  {errors.email && (
                    <p className="text-[11px] font-medium text-[#D92D20]">{errors.email}</p>
                  )}
                </div>
              </div>

              {/* Multi-select pill chips: WHAT STOOD OUT TO YOU? */}
              <div className="space-y-2">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5C5148]">
                  WHAT STOOD OUT TO YOU?
                </p>
                <div className="flex flex-wrap gap-2">
                  {STANDOUT_TAGS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={cn(
                          'min-h-[44px] rounded-full border px-3.5 py-2 text-xs font-semibold transition-all',
                          active
                            ? 'border-[#171311] bg-[#F5A623] text-[#171311] shadow-[1.5px_1.5px_0px_#171311]'
                            : 'border-[#E2D4C0] bg-[#FAF5EE] text-[#5C5148] hover:border-[#171311] hover:text-[#171311]'
                        )}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Textarea */}
              <div className="space-y-1.5">
                <Label htmlFor="fb-comment" className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5C5148]">
                  ANYTHING ELSE YOU&apos;D LIKE TO SHARE?
                </Label>
                <Textarea
                  id="fb-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us what you ordered and how it tasted..."
                  className="border-[#E2D4C0] bg-[#FAF5EE]/50 focus-visible:border-[#171311]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="diner-btn inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#D92D20] px-5 text-sm font-extrabold text-white disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending Feedback...</span>
                  </>
                ) : (
                  <span>Submit Feedback</span>
                )}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Recent Guest Reviews Wall */}
      <section className="space-y-5 border-t border-[#E2D4C0] pt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#D92D20]">
              Community Highlights
            </p>
            <h2 className="font-poster text-3xl tracking-wide text-[#171311] sm:text-4xl">
              RECENT GUEST REVIEWS
            </h2>
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-[#5C5148]">
            {aggregate.totalReviews} reviews · Avg {aggregate.averageRating} ★
          </span>
        </div>

        {loadingReviews ? (
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="diner-card space-y-3 rounded-xl p-4">
                <Skeleton className="h-4 w-28 bg-[#E2D4C0]/70" />
                <Skeleton className="h-14 w-full bg-[#E2D4C0]/50" />
                <Skeleton className="h-4 w-24 bg-[#E2D4C0]/60" />
              </div>
            ))}
          </div>
        ) : reviewsError ? (
          <div className="diner-card flex flex-col items-center rounded-xl p-6 text-center">
            <AlertTriangle className="h-6 w-6 text-[#D92D20]" />
            <p className="mt-2 font-display text-sm font-bold text-[#171311]">{reviewsError}</p>
            <button
              type="button"
              onClick={fetchReviews}
              className="diner-btn mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#F5A623] px-4 py-2 text-xs font-extrabold text-[#171311]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retry Reviews
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="diner-card diner-card-hover flex flex-col justify-between rounded-xl p-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <RatingStars rating={rev.rating} />
                  </div>

                  {rev.comment ? (
                    <p className="text-sm leading-relaxed text-[#171311]">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  ) : (
                    <p className="font-editorial text-sm text-[#5C5148]">
                      Rated {rev.rating}/5 stars.
                    </p>
                  )}

                  {Array.isArray(rev.tags) && rev.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {rev.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[#E2D4C0] bg-[#FAF5EE] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#5C5148]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E2D4C0] pt-3">
                  <p className="font-display text-sm font-bold text-[#171311]">{rev.name}</p>
                  <span className="font-mono text-[10px] text-[#5C5148]">
                    {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
