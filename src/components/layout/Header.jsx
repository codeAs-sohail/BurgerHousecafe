import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Phone, ShoppingBag } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import StatusPill from '@/components/shared/StatusPill';
import MobileNav from '@/components/layout/MobileNav';
import { useOpenStatus } from '@/hooks/useOpenStatus';
import { useCart } from '@/context/CartContext';
import { imageManifest } from '@/data/imageManifest';
import { siteConfig } from '@/data/siteConfig';
import { formatINR } from '@/lib/format';
import { bounceCartBadge } from '@/lib/motion';
import { cn } from '@/lib/utils';

export const NAV_LINKS = [
  { to: '/', label: 'Menu' },
  { to: '/deals', label: 'Deals' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About' },
  { to: '/track', label: 'Track' },
  { to: '/feedback', label: 'Feedback' },
  { to: '/contact', label: 'Contact' },
];

function BurgerMonogram() {
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <div className="relative h-9 w-9 shrink-0 transition-transform duration-200 group-hover:-rotate-3">
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={cn(
          'h-9 w-9 transition-opacity duration-200',
          logoLoaded && !logoFailed ? 'opacity-0' : 'opacity-100'
        )}
      >
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="8"
          fill="#F5A623"
          stroke="#171311"
          strokeWidth="2"
        />
        <path
          d="M9 15.5C9 11.3579 13.0294 8 18 8C22.9706 8 27 11.3579 27 15.5H9Z"
          fill="#FAF5EE"
          stroke="#171311"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <rect
          x="8"
          y="17.5"
          width="20"
          height="4"
          rx="2"
          fill="#D92D20"
          stroke="#171311"
          strokeWidth="1.5"
        />
        <path
          d="M9.5 23.5H26.5C26.5 25.9853 24.4853 28 22 28H14C11.5147 28 9.5 25.9853 9.5 23.5Z"
          fill="#FAF5EE"
          stroke="#171311"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      </svg>

      {!logoFailed && (
        <img
          src={imageManifest.brand.logoMark}
          alt=""
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth > 0) setLogoLoaded(true);
            else setLogoFailed(true);
          }}
          onError={() => setLogoFailed(true)}
          className={cn(
            'absolute inset-0 h-9 w-9 rounded-lg border-[1.5px] border-[#171311] object-cover transition-opacity duration-200',
            logoLoaded ? 'opacity-100' : 'pointer-events-none opacity-0'
          )}
        />
      )}
    </div>
  );
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const openStatus = useOpenStatus();
  const { itemCount, subtotal, setIsCartOpen } = useCart();
  const bagBtnRef = useRef(null);
  const prevCountRef = useRef(itemCount);

  useEffect(() => {
    if (itemCount > prevCountRef.current) {
      bounceCartBadge(bagBtnRef.current);
    }
    prevCountRef.current = itemCount;
  }, [itemCount]);

  return (
    <header className="sticky top-0 z-40 border-b-[1.5px] border-[#171311] bg-[#FAF5EE]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[62px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Monogram + Wordmark + Live IST Pill */}
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" className="group flex min-w-0 items-center gap-2.5">
            <BurgerMonogram />
            <div className="min-w-0 leading-none">
              <span className="block truncate font-display text-base font-extrabold tracking-tight text-[#171311] transition-colors group-hover:text-[#D92D20] sm:text-lg">
                {siteConfig.name}
              </span>
              <span className="block font-editorial text-[11px] text-[#5C5148]">
                {siteConfig.city} · {siteConfig.hoursShort}
              </span>
            </div>
          </Link>

          <StatusPill
            isOpen={openStatus.isOpen}
            label={openStatus.label}
            className="hidden md:inline-flex lg:hidden xl:inline-flex"
          />
        </div>

        {/* Center/Right: Desktop Nav Links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main Navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-md px-3 py-1.5 text-sm font-semibold transition-all duration-150 active:scale-[0.97]',
                  isActive
                    ? 'border-[1.5px] border-[#171311] bg-[#F5A623] text-[#171311] shadow-[2px_2px_0px_#171311]'
                    : 'border-[1.5px] border-transparent text-[#5C5148] hover:border-[#E2D4C0] hover:bg-[#F1E8DA] hover:text-[#171311]'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions: Call Now + Cart + Mobile Drawer Trigger */}
        <div className="flex items-center gap-2">
          <a
            href={siteConfig.telHref}
            className="group diner-btn hidden min-h-[44px] items-center gap-1.5 rounded-md bg-[#F1E8DA] px-3 py-1.5 text-xs font-bold text-[#171311] sm:inline-flex"
            title={`Call ${siteConfig.phoneDisplay} to order or confirm`}
          >
            <Phone className="h-3.5 w-3.5 text-[#D92D20] transition-transform duration-150 group-hover:rotate-12" />
            <span className="font-mono tabular-nums">{siteConfig.phoneDisplay}</span>
          </a>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                ref={bagBtnRef}
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="diner-btn relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-md bg-[#D92D20] px-3 py-1.5 text-xs font-bold text-white"
                aria-label="Open order bag"
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">Bag</span>
                <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded bg-[#171311] px-1 font-mono text-[11px] font-bold tabular-nums text-[#F5A623]">
                  {itemCount}
                </span>
              </button>
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              className="border border-[#171311] bg-[#120F0D] text-[#FAF5EE]"
            >
              {itemCount > 0 ? (
                <span className="font-mono text-xs tabular-nums">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'} · {formatINR(subtotal)}
                </span>
              ) : (
                <span className="text-xs">Your order bag is empty</span>
              )}
            </TooltipContent>
          </Tooltip>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border-[1.5px] border-[#171311] bg-[#FFFFFF] text-[#171311] shadow-[2px_2px_0px_#171311] transition-transform active:translate-x-[1px] active:translate-y-[1px] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <MobileNav open={mobileOpen} onOpenChange={setMobileOpen} navLinks={NAV_LINKS} />
    </header>
  );
}
