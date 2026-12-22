import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import ImageFrame from '@/components/shared/ImageFrame';
import { api } from '@/lib/api';
import { animateScrollReveals } from '@/lib/motion';
import { cn } from '@/lib/utils';

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const gridRef = useRef(null);

  const fetchGallery = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api
      .getGallery()
      .then((res) => {
        setItems(res.items || []);
      })
      .catch((err) => setLoadError(err.message || 'Could not load gallery.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  useEffect(() => {
    if (loading || loadError || items.length === 0) return;
    return animateScrollReveals(gridRef.current, '[data-reveal]', 0.05);
  }, [loading, loadError, items.length]);

  const currentSlot =
    lightboxIndex !== null && items[lightboxIndex] ? items[lightboxIndex] : null;

  const goPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev - 1 + items.length) % items.length;
    });
  }, [items.length]);

  const goNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || items.length === 0) return null;
      return (prev + 1) % items.length;
    });
  }, [items.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, goPrev, goNext]);

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-[#5C5148]">
        <Link to="/" className="hover:text-[#171311] hover:underline">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#171311]">Gallery</span>
      </nav>

      {/* Header */}
      <div className="space-y-1">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#D92D20]">
          Visual Showcase
        </p>
        <h1 className="font-poster text-4xl tracking-wide text-[#171311] sm:text-5xl">
          INSIDE BURGER HOUSE CAFÉ
        </h1>
        <p className="max-w-xl font-editorial text-base text-[#5C5148]">
          Freshly crisped burgers, wraps, loaded fries, wings, and late-night bites. Click any photo to view full screen.
        </p>
      </div>

      {/* Pure Image Bento Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-60 w-full rounded-2xl border border-[#E2D4C0] bg-[#E2D4C0]/60" />
          ))}
        </div>
      ) : loadError ? (
        <div className="diner-card flex flex-col items-center rounded-2xl p-8 text-center">
          <AlertTriangle className="h-8 w-8 text-[#D92D20]" />
          <p className="mt-3 font-display text-lg font-extrabold text-[#171311]">Could not load gallery</p>
          <p className="mt-1 text-xs text-[#5C5148]">{loadError}</p>
          <button
            type="button"
            onClick={fetchGallery}
            className="diner-btn mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#F5A623] px-4 py-2 text-xs font-extrabold text-[#171311]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      ) : (
        <div ref={gridRef} className="grid auto-rows-[240px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((slot, idx) => (
            <figure
              key={slot.id}
              data-reveal
              className={cn(
                'group diner-card diner-card-hover relative overflow-hidden rounded-2xl p-2',
                slot.span || ''
              )}
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="relative block h-full w-full overflow-hidden rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F5A623]"
                aria-label={`View ${slot.title}`}
              >
                <ImageFrame
                  src={slot.image}
                  alt={slot.title}
                  label={slot.title}
                  category={slot.category}
                  aspectClass="h-full w-full"
                  className="h-full w-full border-0"
                  imgClassName="group-hover:scale-[1.04]"
                />
              </button>
            </figure>
          ))}
        </div>
      )}

      {/* Lightbox Dialog */}
      <Dialog
        open={lightboxIndex !== null}
        onOpenChange={(open) => {
          if (!open) setLightboxIndex(null);
        }}
      >
        <DialogContent className="max-w-3xl border-[2px] border-[#171311] bg-[#120F0D] p-4 text-[#FAF5EE] shadow-[6px_6px_0px_#F5A623] sm:p-6">
          {currentSlot && (
            <div className="space-y-4">
              <DialogHeader className="pr-8 text-left">
                <span className="font-mono text-xs tabular-nums text-[#E2D4C0]">
                  {lightboxIndex + 1} / {items.length}
                </span>
                <DialogTitle className="font-display text-xl font-extrabold text-[#FAF5EE]">
                  {currentSlot.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-[#E2D4C0]">
                  {currentSlot.caption}
                </DialogDescription>
              </DialogHeader>

              <div className="relative">
                <ImageFrame
                  src={currentSlot.image}
                  alt={currentSlot.title}
                  label={currentSlot.title}
                  category={currentSlot.category}
                  aspectClass="aspect-[16/10]"
                  className="border border-[#2D2520]"
                />

                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#171311] bg-[#FAF5EE]/95 text-[#171311] shadow-[2px_2px_0px_#171311] hover:bg-[#F5A623]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#171311] bg-[#FAF5EE]/95 text-[#171311] shadow-[2px_2px_0px_#171311] hover:bg-[#F5A623]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
