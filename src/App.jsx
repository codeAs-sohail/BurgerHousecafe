import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';
import { CartProvider } from '@/context/CartContext';
import { OrdersProvider } from '@/context/OrdersContext';
import AnnouncementTicker from '@/components/layout/AnnouncementTicker';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import StickyCartBar from '@/components/layout/StickyCartBar';
import CartDrawer from '@/components/menu/CartDrawer';
import CheckoutModal from '@/components/menu/CheckoutModal';
import MenuPage from '@/pages/MenuPage';

const DealsPage = lazy(() => import('@/pages/DealsPage'));
const GalleryPage = lazy(() => import('@/pages/GalleryPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const TrackOrderPage = lazy(() => import('@/pages/TrackOrderPage'));
const FeedbackPage = lazy(() => import('@/pages/FeedbackPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function PageFallback() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-12 w-64 rounded-lg bg-[#E2D4C0]/60" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-64 rounded-2xl bg-[#E2D4C0]/50" />
        <Skeleton className="h-64 rounded-2xl bg-[#E2D4C0]/50" />
        <Skeleton className="h-64 rounded-2xl bg-[#E2D4C0]/50" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <TooltipProvider delayDuration={150}>
      <CartProvider>
        <OrdersProvider>
          <BrowserRouter>
            <div className="flex min-h-screen flex-col bg-[#FAF5EE] text-[#171311]">
              <AnnouncementTicker />
              <Header />

              <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 pb-24 sm:px-6 md:pb-12">
                <Suspense fallback={<PageFallback />}>
                  <Routes>
                    <Route path="/" element={<MenuPage />} />
                    <Route path="/deals" element={<DealsPage />} />
                    <Route path="/gallery" element={<GalleryPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/track" element={<TrackOrderPage />} />
                    <Route path="/feedback" element={<FeedbackPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Suspense>
              </main>

              <Footer />
              <StickyCartBar />
              <CartDrawer />
              <CheckoutModal />
            </div>

            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: '#120F0D',
                  color: '#FAF5EE',
                  border: '1.5px solid #F5A623',
                },
              }}
            />
          </BrowserRouter>
        </OrdersProvider>
      </CartProvider>
    </TooltipProvider>
  );
}
