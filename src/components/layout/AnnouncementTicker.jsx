import { siteConfig } from '@/data/siteConfig';

const TICKER_ITEMS = [
  'OPEN DAILY 2 PM – 2 AM',
  'FREE DELIVERY WITHIN 2 KM',
  `ORDER & CALL TO CONFIRM: ${siteConfig.phoneDisplay}`,
  'FRESHLY CRISPED TO ORDER',
];

function TickerGroup() {
  return (
    <div className="flex shrink-0 items-center gap-6 px-3">
      {TICKER_ITEMS.map((text, idx) => (
        <span key={idx} className="inline-flex items-center gap-6 whitespace-nowrap">
          <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#F5A623]">
            {text}
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#D92D20]" aria-hidden="true" />
        </span>
      ))}
    </div>
  );
}

export default function AnnouncementTicker() {
  return (
    <div className="marquee-wrap relative z-50 overflow-hidden border-b border-[#2B231E] bg-[#120F0D] py-2 select-none">
      <div className="animate-marquee">
        <TickerGroup />
        <TickerGroup />
        <TickerGroup />
        <TickerGroup />
      </div>
    </div>
  );
}
