import { Link } from 'react-router-dom';
import {
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
} from 'lucide-react';
import { NAV_LINKS } from '@/components/layout/Header';
import { siteConfig } from '@/data/siteConfig';

function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="border-t-[2px] border-[#171311] bg-[#120F0D] text-[#FAF5EE]">
      <div className="mx-auto max-w-7xl px-4 py-12 pb-24 sm:px-6 md:pb-14 lg:py-14">
        {/* Top Wordmark Banner */}
        <div className="border-b border-[#2D2520] pb-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#F5A623]">
                Hyderabad · Late-Night Street Diner
              </p>
              <h2 className="mt-1 font-poster text-5xl leading-none tracking-wide text-[#FAF5EE] sm:text-6xl lg:text-7xl">
                BURGER HOUSE CAFÉ
              </h2>
            </div>
            <p className="max-w-sm font-editorial text-base text-[#E2D4C0]">
              Crispy zingers, loaded fries, wraps &amp; wings fired fresh to order till 2:00 AM daily.
            </p>
          </div>
        </div>

        {/* Multi-column grid */}
        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Quick Links */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#F5A623]">
              Explore
            </h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-block text-[#E2D4C0] transition-all duration-150 hover:translate-x-1 hover:text-[#F5A623]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Hours & Location */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#F5A623]">
              Hours &amp; Kitchen
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E2D4C0]">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A623]" />
                <div>
                  <span className="block font-semibold text-[#FAF5EE]">Open Daily</span>
                  <span className="font-mono text-xs tabular-nums">{siteConfig.hoursDisplay}</span>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A623]" />
                <div>
                  <span className="block font-semibold text-[#FAF5EE]">{siteConfig.city}, Telangana</span>
                  <span className="text-xs text-[#E2D4C0]/75">{siteConfig.streetAddressPlaceholder}</span>
                </div>
              </li>
            </ul>
          </div>

          {/* Delivery Rule */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#F5A623]">
              Delivery Promise
            </h3>
            <div className="rounded-lg border border-[#2D2520] bg-[#1A1512] p-3.5 text-sm">
              <p className="flex items-center gap-2 font-semibold text-[#FAF5EE]">
                <Truck className="h-4 w-4 text-[#15803D]" />
                <span>Free within 2 km</span>
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#E2D4C0]/80">
                Zero delivery charge inside 2 km. Beyond 2 km uses estimated demo rates up to 8 km.
              </p>
            </div>
          </div>

          {/* Call & Socials */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#F5A623]">
              Order by Phone
            </h3>
            <a
              href={siteConfig.telHref}
              className="group inline-flex min-h-[44px] items-center gap-2.5 rounded-lg border-[1.5px] border-[#F5A623] bg-[#D92D20] px-4 py-2.5 font-mono text-sm font-bold tabular-nums text-white transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#F5A623]"
            >
              <Phone className="h-4 w-4 transition-transform duration-150 group-hover:rotate-12" />
              <span>{siteConfig.phoneDisplay}</span>
            </a>

            <div className="flex items-center gap-2.5 pt-2">
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#2D2520] bg-[#1A1512] text-[#E2D4C0] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#F5A623] hover:text-[#F5A623] hover:shadow-[2px_2px_0px_#F5A623]"
              >
                <InstagramIcon />
              </a>
              <a
                href={siteConfig.social.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#2D2520] bg-[#1A1512] text-[#E2D4C0] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#F5A623] hover:text-[#F5A623] hover:shadow-[2px_2px_0px_#F5A623]"
              >
                <FacebookIcon />
              </a>
              <a
                href={siteConfig.social.whatsapp}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#2D2520] bg-[#1A1512] text-[#E2D4C0] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#F5A623] hover:text-[#F5A623] hover:shadow-[2px_2px_0px_#F5A623]"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={siteConfig.social.maps}
                target="_blank"
                rel="noreferrer"
                aria-label="Google Maps"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#2D2520] bg-[#1A1512] text-[#E2D4C0] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#F5A623] hover:text-[#F5A623] hover:shadow-[2px_2px_0px_#F5A623]"
              >
                <MapPin className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-col items-start justify-between gap-2 border-t border-[#2D2520] pt-6 text-xs text-[#E2D4C0]/70 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {siteConfig.name} · {siteConfig.city}. All rights reserved.</p>
          <p className="font-mono text-[11px]">Interactive Demo Experience · Call {siteConfig.phoneDisplay} for live orders</p>
        </div>
      </div>
    </footer>
  );
}
