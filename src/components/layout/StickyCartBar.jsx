import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatINR } from '@/lib/format';
import { bounceCartBadge } from '@/lib/motion';

export default function StickyCartBar() {
  const { pathname } = useLocation();
  const { itemCount, subtotal, isCartOpen, isCheckoutOpen, setIsCartOpen } = useCart();
  const barRef = useRef(null);
  const prevCountRef = useRef(itemCount);

  useEffect(() => {
    if (itemCount > prevCountRef.current) {
      bounceCartBadge(barRef.current);
    }
    prevCountRef.current = itemCount;
  }, [itemCount]);

  if (itemCount === 0 || isCartOpen || isCheckoutOpen || pathname === '/track') {
    return null;
  }

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 px-4 pt-2 md:hidden"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <button
        ref={barRef}
        type="button"
        onClick={() => setIsCartOpen(true)}
        className="diner-btn flex min-h-[48px] w-full items-center justify-between rounded-xl bg-[#D92D20] px-4 py-2.5 text-white"
      >
        <div className="flex items-center gap-2 font-mono text-xs font-bold tabular-nums">
          <ShoppingBag className="h-4 w-4" />
          <span>
            {itemCount} {itemCount === 1 ? 'item' : 'items'} · {formatINR(subtotal)}
          </span>
        </div>
        <span className="rounded bg-[#F5A623] px-2.5 py-1.5 text-xs font-extrabold text-[#171311]">
          View Cart →
        </span>
      </button>
    </div>
  );
}
