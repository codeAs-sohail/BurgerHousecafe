import { Link } from 'react-router-dom';
import { ArrowLeft, Phone, UtensilsCrossed } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center py-12 text-center">
      <div className="diner-card w-full space-y-5 rounded-2xl p-8 sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border-[1.5px] border-[#171311] bg-[#F5A623] text-[#171311] shadow-[3px_3px_0px_#171311]">
          <UtensilsCrossed className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <span className="inline-block rounded bg-[#120F0D] px-2.5 py-0.5 font-mono text-xs font-bold tracking-widest text-[#F5A623]">
            404 · OFF THE GRILL
          </span>
          <h1 className="font-poster text-4xl tracking-wide text-[#171311] sm:text-5xl">
            THIS BUN GOT LOST
          </h1>
          <p className="font-editorial text-base text-[#5C5148]">
            Looks like this table number doesn&apos;t exist on our late-night menu. Head back to the hot stuff or ring the kitchen directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="diner-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F5A623] px-5 py-2.5 text-sm font-extrabold text-[#171311]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Menu</span>
          </Link>

          <a
            href={siteConfig.telHref}
            className="diner-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D92D20] px-5 py-2.5 text-sm font-bold text-white"
          >
            <Phone className="h-4 w-4" />
            <span className="font-mono tabular-nums">{siteConfig.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
