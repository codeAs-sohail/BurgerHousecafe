import { NavLink } from 'react-router-dom';
import { Phone, Clock, MapPin } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import StatusPill from '@/components/shared/StatusPill';
import { siteConfig } from '@/data/siteConfig';
import { useOpenStatus } from '@/hooks/useOpenStatus';
import { cn } from '@/lib/utils';

export default function MobileNav({ open, onOpenChange, navLinks }) {
  const openStatus = useOpenStatus();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-[300px] flex-col justify-between border-l-[1.5px] border-[#171311] bg-[#FAF5EE] p-5 text-[#171311]"
      >
        <div className="space-y-5">
          <SheetHeader className="border-b border-[#E2D4C0] pb-4 text-left">
            <SheetTitle className="font-display text-xl font-extrabold tracking-tight text-[#171311]">
              {siteConfig.name}
            </SheetTitle>
            <SheetDescription className="font-editorial text-xs text-[#5C5148]">
              {siteConfig.tagline} · {siteConfig.city}
            </SheetDescription>
            <div className="pt-1.5">
              <StatusPill
                isOpen={openStatus.isOpen}
                label={openStatus.label}
                hours={openStatus.hours}
              />
            </div>
          </SheetHeader>

          <nav className="flex flex-col gap-1.5" aria-label="Mobile Navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => onOpenChange(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-all',
                    isActive
                      ? 'border-[1.5px] border-[#171311] bg-[#F5A623] text-[#171311] shadow-[2px_2px_0px_#171311]'
                      : 'border border-transparent text-[#171311] hover:border-[#E2D4C0] hover:bg-[#F1E8DA]'
                  )
                }
              >
                <span>{link.label}</span>
                <span className="font-mono text-[10px] uppercase text-[#5C5148]">→</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#E2D4C0] pt-4">
          <div className="space-y-1.5 rounded-lg border border-[#E2D4C0] bg-[#F1E8DA] p-3 text-xs text-[#5C5148]">
            <p className="flex items-center gap-2 font-medium text-[#171311]">
              <Clock className="h-3.5 w-3.5 text-[#D92D20]" />
              Daily {siteConfig.hoursDisplay}
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#15803D]" />
              Free delivery within <span className="font-mono font-semibold text-[#171311]">2 km</span>
            </p>
          </div>

          <a
            href={siteConfig.telHref}
            className="diner-btn flex w-full items-center justify-center gap-2 rounded-lg bg-[#D92D20] px-4 py-2.5 text-sm font-bold text-white"
          >
            <Phone className="h-4 w-4" />
            <span>Call {siteConfig.phoneDisplay}</span>
          </a>
        </div>
      </SheetContent>
    </Sheet>
  );
}
