import { lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Header } from './components/layout/Header';
import { SmoothScroll } from './components/layout/SmoothScroll';
import { PageShell } from './components/layout/PageTransition';
import { Cursor, FlyToCart, Grain, ScrollProgress } from './components/layout/Effects';
import { CartDrawer, MobileMenu, NotifyDialog, SearchOverlay, Toasts } from './components/layout/Overlays';
import { scrollToTop } from './lib/scroll';
import { routes } from './routes';

const Home = lazy(routes.home);
const Shop = lazy(routes.shop);
const Product = lazy(routes.product);
const Checkout = lazy(routes.checkout);
const Shipping = lazy(routes.shipping);
const ConditionPricing = lazy(routes.conditionPricing);
const Styleguide = lazy(routes.styleguide);
const NotFound = lazy(routes.notFound);

/** Shop filter / category changes stay on the same “page”; everything else gets the record transition. */
const pageKey = (pathname: string) => (pathname.startsWith('/shop') ? '/shop' : pathname);

function PageFallback() {
  return <div className="min-h-[70vh]" aria-busy="true" />;
}

function AnimatedRoutes() {
  const location = useLocation();
  const key = pageKey(location.pathname);
  const firstKey = useRef(key);
  const navigated = useRef(false);
  if (key !== firstKey.current) navigated.current = true;
  const skipEnter = !navigated.current;

  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={() => scrollToTop(true)}>
      <PageShell key={key} skipEnter={skipEnter}>
        <Suspense fallback={<PageFallback />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/:category" element={<Shop />} />
            <Route path="/product/:slug" element={<Product />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/shipping" element={<Shipping />} />
            <Route path="/condition-pricing" element={<ConditionPricing />} />
            <Route path="/styleguide" element={<Styleguide />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </PageShell>
    </AnimatePresence>
  );
}

function PrefetchRoutes() {
  useEffect(() => {
    const idle = (cb: () => void) =>
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(cb, { timeout: 4000 })
        : setTimeout(cb, 2500);
    idle(() => {
      void routes.shop();
      void routes.product();
      void routes.checkout();
    });
  }, []);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <SmoothScroll />
      <PrefetchRoutes />
      <div className="relative min-h-screen overflow-x-clip">
        <Header />
        <AnimatedRoutes />
      </div>
      <CartDrawer />
      <MobileMenu />
      <SearchOverlay />
      <NotifyDialog />
      <Toasts />
      <FlyToCart />
      <ScrollProgress />
      <Cursor />
      <Grain />
    </BrowserRouter>
  );
}
