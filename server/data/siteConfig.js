export const siteConfig = {
  name: 'Burger House Café',
  tagline: 'Late-Night Burgers, Wraps & Fries',
  city: 'Hyderabad',
  region: 'Telangana, India',
  timezone: 'Asia/Kolkata',
  phoneRaw: '+916302445881',
  phoneDisplay: '63024 45881',
  telHref: 'tel:+916302445881',
  hoursDisplay: '2:00 PM – 2:00 AM',
  hoursShort: '2 PM – 2 AM',
  openHour: 14, // 2:00 PM IST
  closeHour: 2, // 2:00 AM IST
  freeDeliveryKm: 2,
  maxOnlineDeliveryKm: 8,
  // Estimated demo delivery tiers beyond the verified 2 km free-delivery zone.
  // Confirm exact rider fees with Burger House Café before production launch.
  deliveryTiers: [
    { minKm: 0, maxKm: 2, fee: 0, label: '0–2 km · FREE' },
    { minKm: 2.01, maxKm: 5, fee: 30, label: '2.1–5 km · ₹30 (est. demo rate)' },
    { minKm: 5.01, maxKm: 8, fee: 50, label: '5.1–8 km · ₹50 (est. demo rate)' },
  ],
  deliveryEstimateNote:
    'Free delivery within 2 km. Tiers from 2.1–8 km are estimated demo rates; beyond 8 km, please call 63024 45881.',
  social: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    whatsapp: 'https://wa.me/916302445881',
    maps: 'https://maps.google.com/?q=Burger+House+Cafe+Hyderabad',
  },
};
