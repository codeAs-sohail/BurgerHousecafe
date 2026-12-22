import { siteConfig } from './data/siteConfig.js';
import { menuCategories, menuItems } from './data/menuData.js';
import { dealsData } from './data/dealsData.js';
import { galleryCategories, galleryData } from './data/galleryData.js';
import { initialReviews, initialOrders } from './data/reviewsData.js';

const reviews = [...initialReviews];
const orders = [...initialOrders];
const contactReceipts = [];
let orderSequence = 1003;

const orderedCategories = [...menuCategories].sort((a, b) => a.order - b.order);

// Lookup map across both individual menu items and curated combo deals
const catalogById = new Map([
  ...menuItems.map((item) => [item.id, { ...item, kind: 'menu' }]),
  ...dealsData.map((deal) => [deal.id, { id: deal.id, name: deal.title, price: deal.price, available: true, kind: 'deal' }]),
]);

export function getMenu({ category, dietary, search } = {}) {
  const normalizedCategory = category?.trim().toLowerCase();
  const normalizedDietary = dietary?.trim().toLowerCase();
  const normalizedSearch = search?.trim().toLowerCase();

  const items = menuItems.filter((item) => {
    if (normalizedCategory && normalizedCategory !== 'all' && item.category !== normalizedCategory) {
      return false;
    }
    if (normalizedDietary && normalizedDietary !== 'all' && item.dietary !== normalizedDietary) {
      return false;
    }
    if (normalizedSearch) {
      const haystack = `${item.name} ${item.description} ${item.category}`.toLowerCase();
      if (!haystack.includes(normalizedSearch)) {
        return false;
      }
    }
    return true;
  });

  return {
    categories: orderedCategories,
    items,
    meta: {
      totalItems: menuItems.length,
      filteredCount: items.length,
      vegCount: menuItems.filter((i) => i.dietary === 'veg').length,
      nonVegCount: menuItems.filter((i) => i.dietary === 'non-veg').length,
      hours: `${siteConfig.hoursDisplay} IST`,
      phone: siteConfig.phoneDisplay,
      freeDeliveryKm: siteConfig.freeDeliveryKm,
      deliveryEstimateNote: siteConfig.deliveryEstimateNote,
    },
  };
}

export function getDeals() {
  return dealsData;
}

export function getGallery(category) {
  const normalized = category?.trim();
  const items =
    !normalized || normalized.toLowerCase() === 'all'
      ? galleryData
      : galleryData.filter((item) => item.category.toLowerCase() === normalized.toLowerCase());

  return {
    categories: galleryCategories,
    items,
  };
}

export function getReviewsWithStats() {
  const sorted = [...reviews].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const totalReviews = sorted.length;
  const sumRatings = sorted.reduce((sum, r) => sum + Number(r.rating || 0), 0);
  const averageRating = totalReviews > 0 ? Number((sumRatings / totalReviews).toFixed(1)) : 0;

  return {
    reviews: sorted,
    aggregate: {
      averageRating,
      totalReviews,
    },
  };
}

export function addReview({ rating, name, phone = '', email = '', orderType = '', tags, comment }) {
  const entry = {
    id: `rev-${Date.now()}`,
    name: name.trim(),
    phone,
    email: email.trim(),
    rating: Number(rating),
    orderType: orderType?.trim() || '',
    tags: Array.isArray(tags) ? tags : [],
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  };
  reviews.unshift(entry);

  // Strip private contact fields when returning public review highlight
  const { phone: _p, email: _e, ...publicReview } = entry;
  return {
    review: publicReview,
    aggregate: getReviewsWithStats().aggregate,
  };
}

export function calculateDeliveryDetails(orderType, distanceKm) {
  if (orderType === 'pickup') {
    return {
      allowed: true,
      deliveryFee: 0,
      extraNote: 'Counter pickup — zero delivery fee.',
    };
  }

  const km = Number(distanceKm ?? 0);
  if (km <= siteConfig.freeDeliveryKm) {
    return {
      allowed: true,
      deliveryFee: 0,
      extraNote: `Free delivery applied (within ${siteConfig.freeDeliveryKm} km).`,
    };
  }
  if (km <= 5) {
    return {
      allowed: true,
      deliveryFee: 30,
      extraNote: 'Estimated demo delivery tier (2.1–5 km: ₹30). Confirm exact fee on call.',
    };
  }
  if (km <= 8) {
    return {
      allowed: true,
      deliveryFee: 50,
      extraNote: 'Estimated demo delivery tier (5.1–8 km: ₹50). Confirm exact fee on call.',
    };
  }

  return {
    allowed: false,
    deliveryFee: null,
    extraNote: `Delivery beyond ${siteConfig.maxOnlineDeliveryKm} km is unavailable online. Please call ${siteConfig.phoneDisplay}.`,
  };
}

export function createOrder({ customer, orderType, distanceKm, address, location = null, notes, items }) {
  const deliveryCheck = calculateDeliveryDetails(orderType, distanceKm);
  if (!deliveryCheck.allowed) {
    return { error: deliveryCheck.extraNote, statusCode: 400 };
  }

  const resolvedItems = [];
  for (const reqItem of items) {
    const catalogItem = catalogById.get(reqItem.id);
    if (!catalogItem || !catalogItem.available) {
      return {
        error: `Item "${reqItem.id}" is invalid or currently unavailable.`,
        statusCode: 400,
      };
    }
    resolvedItems.push({
      id: catalogItem.id,
      name: catalogItem.name,
      price: catalogItem.price,
      qty: reqItem.qty,
      kind: catalogItem.kind,
    });
  }

  const subtotal = resolvedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = deliveryCheck.deliveryFee;
  const total = subtotal + deliveryFee;

  const orderId = `BHC-2026-${String(orderSequence).padStart(4, '0')}`;
  orderSequence += 1;

  const nowTimeLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: siteConfig.timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());

  const newOrder = {
    id: orderId,
    customer,
    orderType,
    distanceKm: orderType === 'pickup' ? 0 : Number(distanceKm ?? 0),
    address:
      orderType === 'pickup'
        ? 'Self-Pickup at Burger House Café Counter'
        : address?.trim() || 'Hyderabad local delivery (confirm exact landmark on call)',
    location: location || null,
    notes: notes?.trim() || '',
    items: resolvedItems,
    subtotal,
    deliveryFee,
    extraNote: deliveryCheck.extraNote,
    total,
    status: 'awaiting_call',
    callPhone: siteConfig.phoneRaw,
    timeline: [
      {
        step: 'Order Logged',
        status: 'completed',
        time: nowTimeLabel,
        detail: 'Demo order ticket created online.',
      },
      {
        step: 'Call Confirmation',
        status: 'current',
        time: 'Pending',
        detail: `Call ${siteConfig.phoneDisplay} to confirm kitchen firing & ETA.`,
      },
      {
        step: 'Crisping in Kitchen',
        status: 'upcoming',
        time: 'Next',
        detail: 'Freshly crisped to order once confirmed.',
      },
      {
        step: orderType === 'pickup' ? 'Ready for Pickup' : 'Out for Delivery',
        status: 'upcoming',
        time: orderType === 'pickup' ? 'Est. 12–15 mins' : 'Est. 20–30 mins',
        detail:
          orderType === 'pickup'
            ? 'Collect piping hot at Burger House Café.'
            : deliveryCheck.extraNote,
      },
    ],
    createdAt: new Date().toISOString(),
  };

  orders.unshift(newOrder);
  return { order: newOrder, statusCode: 201 };
}

export function getOrderById(orderId) {
  const normalized = String(orderId || '').trim().toUpperCase();
  return orders.find((o) => o.id.toUpperCase() === normalized) || null;
}

export function confirmOrderById(orderId) {
  const order = getOrderById(orderId);
  if (!order) return null;

  const nowTimeLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: siteConfig.timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());

  order.status = 'confirmed';
  order.confirmedAt = new Date().toISOString();
  order.timeline = [
    {
      step: 'Order Logged',
      status: 'completed',
      time: order.timeline?.[0]?.time || nowTimeLabel,
      detail: 'Order submitted by customer.',
    },
    {
      step: 'Call Confirmation',
      status: 'completed',
      time: nowTimeLabel,
      detail: 'Confirmed by Burger House Café admin.',
    },
    {
      step: 'Order Placed & Preparing',
      status: 'current',
      time: 'Now',
      detail: 'Freshly crisped to order in the kitchen.',
    },
    {
      step: order.orderType === 'pickup' ? 'Ready for Pickup' : 'Out for Delivery',
      status: 'upcoming',
      time: order.orderType === 'pickup' ? 'Est. 12–15 mins' : 'Est. 20–30 mins',
      detail:
        order.orderType === 'pickup'
          ? 'Collect piping hot at Burger House Café.'
          : order.extraNote,
    },
  ];
  return order;
}

export function addContactReceipt({ name, phone, email, topic, message }) {
  const receipt = {
    id: `MSG-${Date.now()}`,
    name: name.trim(),
    phone,
    email: email.trim(),
    topic: topic.trim(),
    message: message.trim(),
    receivedAt: new Date().toISOString(),
  };
  contactReceipts.unshift(receipt);
  return receipt;
}
