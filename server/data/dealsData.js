import { menuItems } from './menuData.js';

const priceOf = (id) => {
  const found = menuItems.find((item) => item.id === id);
  return found ? found.price : 0;
};

const computeOriginalPrice = (includedItems) =>
  includedItems.reduce((sum, entry) => sum + priceOf(entry.id) * entry.qty, 0);

const rawDeals = [
  {
    id: 'solo-late-night-fix',
    title: 'Solo Late-Night Fix',
    badge: 'Most Ordered',
    tag: '2 PM – 2 AM',
    dietary: 'non-veg',
    price: 249,
    description: 'Crunchy Zinger Burger paired with fiery Peri-Peri Fries and an extra cup of creamy mayo.',
    includedItems: [
      { id: 'zinger-burger', name: 'Zinger Burger', qty: 1 },
      { id: 'peri-peri-fries', name: 'Peri-Peri Fries', qty: 1 },
      { id: 'extra-mayonnaise', name: 'Extra Mayonnaise', qty: 1 },
    ],
    image: '/images/menu/zinger-burger.jpg',
  },
  {
    id: 'crispy-duo-combo',
    title: 'Crispy Duo Combo',
    badge: 'Two-Person Box',
    tag: 'Save ₹51',
    dietary: 'non-veg',
    price: 429,
    description: 'Zinger Wrap + Tandoori Burger split alongside a full basket of cheese-drenched Loaded Fries.',
    includedItems: [
      { id: 'zinger-wrap', name: 'Zinger Wrap', qty: 1 },
      { id: 'tandoori-burger', name: 'Tandoori Burger', qty: 1 },
      { id: 'loaded-fries', name: 'Loaded Fries', qty: 1 },
    ],
    image: '/images/menu/loaded-fries.jpg',
  },
  {
    id: 'wingman-share-box',
    title: 'Wingman Share Box',
    badge: 'Squad Feast',
    tag: 'New Additions',
    dietary: 'non-veg',
    price: 749,
    description: 'Wings (5 Pcs), Strips (6 Pcs), Popcorn (18 Pcs), Salted Fries, and two dips for the midnight crew.',
    includedItems: [
      { id: 'chicken-wings-5', name: 'Chicken Wings (5 Pcs)', qty: 1 },
      { id: 'chicken-strips-6', name: 'Chicken Strips (6 Pcs)', qty: 1 },
      { id: 'chicken-popcorn-18', name: 'Chicken Popcorn (18 Pcs)', qty: 1 },
      { id: 'salted-fries', name: 'Salted Fries', qty: 1 },
      { id: 'extra-mayonnaise', name: 'Extra Mayonnaise', qty: 2 },
    ],
    image: '/images/menu/chicken-wings.jpg',
  },
  {
    id: 'veg-crunch-saver',
    title: 'Veg Crunch Saver',
    badge: '100% Veg',
    tag: 'Budget Pick',
    dietary: 'veg',
    price: 319,
    description: 'Veg Burger, Veg Wrap, and street-spiced Masala Fries — crispy, hearty, and under budget.',
    includedItems: [
      { id: 'veg-burger', name: 'Veg Burger', qty: 1 },
      { id: 'veg-wrap', name: 'Veg Wrap', qty: 1 },
      { id: 'masala-fries', name: 'Masala Fries', qty: 1 },
    ],
    image: '/images/menu/veg-burger.jpg',
  },
];

export const dealsData = rawDeals.map((deal) => {
  const originalPrice = computeOriginalPrice(deal.includedItems);
  return {
    ...deal,
    originalPrice,
    savings: Math.max(0, originalPrice - deal.price),
  };
});
