import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { calculateDeliveryEstimate } from '@/lib/delivery';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'bhc_cart_v1';

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return { items: [], orderType: 'delivery', distanceKm: 1.5 };
    const parsed = JSON.parse(raw);
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      orderType: parsed.orderType === 'pickup' ? 'pickup' : 'delivery',
      distanceKm:
        typeof parsed.distanceKm === 'number' && !Number.isNaN(parsed.distanceKm)
          ? Math.min(12, Math.max(0, parsed.distanceKm))
          : 1.5,
    };
  } catch {
    return { items: [], orderType: 'delivery', distanceKm: 1.5 };
  }
}

export function CartProvider({ children }) {
  const [initial] = useState(loadInitialCart);
  const [items, setItems] = useState(initial.items);
  const [orderType, setOrderType] = useState(initial.orderType);
  const [distanceKm, setDistanceKm] = useState(initial.distanceKm);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify({ items, orderType, distanceKm })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [items, orderType, distanceKm]);

  const addItem = (item) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          price: Number(item.price),
          dietary: item.dietary || 'veg',
          category: item.category || 'burgers',
          image: item.image || '',
          qty: 1,
        },
      ];
    });
  };

  const updateQty = (id, qty) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => i.id !== id)
        : prev.map((i) => (i.id === id ? { ...i, qty } : i))
    );
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => setItems([]);

  const getItemQty = (id) => items.find((i) => i.id === id)?.qty || 0;

  const openCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const value = useMemo(() => {
    const itemCount = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const deliveryEstimate = calculateDeliveryEstimate(orderType, distanceKm);
    const deliveryFee = deliveryEstimate.available ? deliveryEstimate.fee : 0;
    const grandTotal = subtotal + deliveryFee;

    return {
      items,
      itemCount,
      subtotal,
      orderType,
      setOrderType,
      distanceKm,
      setDistanceKm,
      deliveryEstimate,
      deliveryFee,
      grandTotal,
      isCartOpen,
      setIsCartOpen,
      isCheckoutOpen,
      setIsCheckoutOpen,
      openCheckout,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      getItemQty,
    };
  }, [items, orderType, distanceKm, isCartOpen, isCheckoutOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
