import { createContext, useContext, useEffect, useState } from 'react';

const OrdersContext = createContext(null);
const ORDERS_STORAGE_KEY = 'bhc_orders_v1';
const ACTIVE_TRACK_STORAGE_KEY = 'bhc_active_track_v1';

function loadSavedOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadActiveTrackOrder() {
  try {
    const raw = localStorage.getItem(ACTIVE_TRACK_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function OrdersProvider({ children }) {
  const [recentOrders, setRecentOrders] = useState(loadSavedOrders);
  const [activeTrackOrder, setActiveTrackOrder] = useState(loadActiveTrackOrder);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(recentOrders.slice(0, 15)));
    } catch {
      // Ignore storage errors
    }
  }, [recentOrders]);

  useEffect(() => {
    try {
      if (activeTrackOrder) {
        localStorage.setItem(ACTIVE_TRACK_STORAGE_KEY, JSON.stringify(activeTrackOrder));
      } else {
        localStorage.removeItem(ACTIVE_TRACK_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [activeTrackOrder]);

  const saveOrder = (order) => {
    if (!order?.id) return;
    setRecentOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
    setActiveTrackOrder(order);
  };

  const confirmActiveOrder = (updatedOrder) => {
    setActiveTrackOrder((prev) => {
      const next = updatedOrder || (prev ? { ...prev, status: 'confirmed' } : null);
      if (next?.id) {
        setRecentOrders((list) => list.map((o) => (o.id === next.id ? next : o)));
      }
      return next;
    });
  };

  const clearActiveTrackOrder = () => {
    setActiveTrackOrder(null);
  };

  const findLocalOrder = (orderId) => {
    const normalized = String(orderId || '').trim().toUpperCase();
    return recentOrders.find((o) => o.id.toUpperCase() === normalized) || null;
  };

  return (
    <OrdersContext.Provider
      value={{
        recentOrders,
        activeTrackOrder,
        setActiveTrackOrder,
        saveOrder,
        confirmActiveOrder,
        clearActiveTrackOrder,
        findLocalOrder,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders must be used within OrdersProvider');
  return ctx;
}
