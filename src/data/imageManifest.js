export const imageManifest = {
  brand: {
    logoMark: '/images/brand/logo-mark.png',
    heroBurger: '/images/brand/hero-burger.jpg',
    aboutKitchen: '/images/brand/about-kitchen.jpg',
  },
  gallery: Array.from({ length: 12 }, (_, idx) => `/images/gallery/gallery-${String(idx + 1).padStart(2, '0')}.jpg`),
};
