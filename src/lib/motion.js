import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Menu Hero entrance choreography + subtle floating badge motion.
 */
export function animateHeroEntrance(containerEl) {
  if (!containerEl || prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.from('[data-hero-eyebrow]', {
      y: 12,
      opacity: 0,
      duration: 0.36,
      clearProps: 'transform,opacity',
    })
      .from(
        '[data-hero-line]',
        {
          y: 26,
          opacity: 0,
          duration: 0.46,
          stagger: 0.08,
          clearProps: 'transform,opacity',
        },
        '-=0.16'
      )
      .from(
        '[data-hero-body]',
        {
          y: 14,
          opacity: 0,
          duration: 0.38,
          stagger: 0.06,
          clearProps: 'transform,opacity',
        },
        '-=0.22'
      )
      .from(
        '[data-hero-frame]',
        {
          scale: 1.05,
          opacity: 0,
          duration: 0.5,
          clearProps: 'transform,opacity',
        },
        '-=0.34'
      )
      .from(
        '[data-hero-float]',
        {
          scale: 0.86,
          opacity: 0,
          duration: 0.35,
          stagger: 0.08,
          ease: 'back.out(1.7)',
          clearProps: 'scale,opacity',
        },
        '-=0.2'
      );

    // Subtle idle float on tilted micro-badges (transform-only, zero layout shift)
    gsap.to('[data-hero-float]', {
      y: -4,
      duration: 2.3,
      stagger: 0.35,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      delay: 0.7,
    });
  }, containerEl);

  return () => ctx.revert();
}

/**
 * ScrollTrigger.batch staggered upward reveal for section headings & card grids.
 * Elements are only hidden right before animation or revealed immediately if already visible.
 */
export function animateScrollReveals(containerEl, selector = '[data-reveal]', stagger = 0.06) {
  if (!containerEl || prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    const targets = gsap.utils.toArray(selector);
    if (!targets.length) return;

    gsap.set(targets, { y: 18, opacity: 0 });

    ScrollTrigger.batch(targets, {
      interval: 0.08,
      batchMax: 6,
      start: 'top 98%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          y: 0,
          opacity: 1,
          duration: 0.46,
          stagger,
          ease: 'power3.out',
          overwrite: 'auto',
          clearProps: 'transform,opacity',
        });
      },
      onEnterBack: (batch) => {
        gsap.to(batch, {
          y: 0,
          opacity: 1,
          duration: 0.3,
          stagger,
          ease: 'power2.out',
          overwrite: 'auto',
          clearProps: 'transform,opacity',
        });
      },
    });

    ScrollTrigger.refresh();
  }, containerEl);

  return () => ctx.revert();
}

/**
 * Fast, safe stagger when users change Menu / Gallery filters (never hides cards at opacity 0).
 */
export function animateFilterTransition(containerEl, selector = '[data-filter-item]') {
  if (!containerEl || prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    const targets = gsap.utils.toArray(selector);
    if (!targets.length) return;

    gsap.fromTo(
      targets,
      { y: 10, opacity: 0.45 },
      {
        y: 0,
        opacity: 1,
        duration: 0.28,
        stagger: 0.025,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    );
  }, containerEl);

  return () => ctx.revert();
}

/**
 * Count-up numeric badges on scroll (`data-count-to`, `data-count-prefix`, `data-count-suffix`).
 */
export function animateStatCounters(containerEl, selector = '[data-count-to]') {
  if (!containerEl || prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    const nodes = gsap.utils.toArray(selector);
    nodes.forEach((node) => {
      const targetVal = Number(node.getAttribute('data-count-to'));
      if (Number.isNaN(targetVal)) return;
      const prefix = node.getAttribute('data-count-prefix') || '';
      const suffix = node.getAttribute('data-count-suffix') || '';
      const counter = { value: 0 };

      gsap.to(counter, {
        value: targetVal,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: node,
          start: 'top 92%',
          once: true,
        },
        onUpdate: () => {
          node.textContent = `${prefix}${Math.round(counter.value)}${suffix}`;
        },
      });
    });

    ScrollTrigger.refresh();
  }, containerEl);

  return () => ctx.revert();
}

/**
 * Celebratory entrance for CheckoutModal Step 3 ("Call to Confirm Order").
 */
export function animateOrderConfirmed(containerEl) {
  if (!containerEl || prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('[data-confirm-badge]', {
      scale: 0.6,
      opacity: 0,
      duration: 0.42,
      ease: 'back.out(1.8)',
      clearProps: 'transform,opacity',
    }).from(
      '[data-confirm-item]',
      {
        y: 12,
        opacity: 0,
        duration: 0.34,
        stagger: 0.06,
        clearProps: 'transform,opacity',
      },
      '-=0.18'
    );
  }, containerEl);

  return () => ctx.revert();
}

/**
 * Micro-bounce feedback on Cart buttons when items are added.
 */
export function bounceCartBadge(el) {
  if (!el || prefersReducedMotion()) return;
  gsap.fromTo(
    el,
    { scale: 1 },
    {
      scale: 1.12,
      duration: 0.14,
      yoyo: true,
      repeat: 1,
      ease: 'power2.out',
      clearProps: 'transform',
    }
  );
}
