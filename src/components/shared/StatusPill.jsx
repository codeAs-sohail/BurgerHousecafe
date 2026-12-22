import { cn } from '@/lib/utils';

export default function StatusPill({ isOpen, label, hours, className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-[#171311]/20 bg-[#F1E8DA] px-2.5 py-0.5 text-[11px] font-medium text-[#171311]',
        className
      )}
    >
      <span
        className={cn(
          'h-2 w-2 shrink-0 rounded-full',
          isOpen
            ? 'bg-[#15803D] shadow-[0_0_0_2px_rgba(21,128,61,0.2)]'
            : 'bg-[#F5A623] shadow-[0_0_0_2px_rgba(245,166,35,0.25)]'
        )}
      />
      <span className="font-semibold">{label}</span>
      {hours ? (
        <span className="hidden font-mono text-[10px] text-[#5C5148] sm:inline">
          · {hours}
        </span>
      ) : null}
    </span>
  );
}
