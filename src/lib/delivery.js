import { siteConfig } from '@/data/siteConfig';

// Estimated demo delivery fee calculator matching server/store.js rules.
// 0–2 km is verified FREE. Beyond 2 km uses configurable demo tiers up to 8 km.
export function calculateDeliveryEstimate(orderType, distanceKm) {
  if (orderType === 'pickup') {
    return {
      available: true,
      fee: 0,
      label: 'Pickup (FREE)',
      note: 'Zero delivery fee for counter pickup.',
    };
  }

  const km = Number(distanceKm ?? 0);
  if (km <= siteConfig.freeDeliveryKm) {
    return {
      available: true,
      fee: 0,
      label: 'FREE (0–2 km)',
      note: `Free delivery within ${siteConfig.freeDeliveryKm} km.`,
    };
  }
  if (km <= 5) {
    return {
      available: true,
      fee: 30,
      label: '₹30 (Est. 2.1–5 km)',
      note: 'Estimated demo rate for 2.1–5 km.',
    };
  }
  if (km <= siteConfig.maxOnlineDeliveryKm) {
    return {
      available: true,
      fee: 50,
      label: '₹50 (Est. 5.1–8 km)',
      note: 'Estimated demo rate for 5.1–8 km.',
    };
  }

  return {
    available: false,
    fee: null,
    label: 'Call Required (> 8 km)',
    note: `Online delivery ends at ${siteConfig.maxOnlineDeliveryKm} km. Call ${siteConfig.phoneDisplay}.`,
  };
}
