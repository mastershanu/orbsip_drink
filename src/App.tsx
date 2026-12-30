import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { PACK_OPTIONS, PRODUCTS, type JuiceProduct } from './data/products';
import { fetchFeedback } from './lib/api';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { OverviewPage } from './pages/OverviewPage';
import { PreBookPage } from './pages/PreBookPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { CompanyPage } from './pages/CompanyPage';
import type { CartItem, FeedbackEntry, PageRoute } from './types';

const CART_STORAGE_KEY = 'orbsip_prebook_cart_v1';
const VALID_PAGES: PageRoute[] = ['home', 'overview', 'prebook', 'feedback', 'company'];

function getInitialRoute(): PageRoute {
  const hash = window.location.hash.replace('#', '').trim().toLowerCase() as PageRoute;
  if (VALID_PAGES.includes(hash)) return hash;
  const pathSegment = window.location.pathname.replace(/^\/+|\/+$/g, '').trim().toLowerCase() as PageRoute;
  return VALID_PAGES.includes(pathSegment) ? pathSegment : 'home';
}

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item.key === 'string' &&
        typeof item.productId === 'string' &&
        typeof item.packId === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>(getInitialRoute);
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [feedback, setFeedback] = useState<FeedbackEntry[]>([]);
  const [feedbackLoading, setFeedbackLoading] = useState<boolean>(true);
  const [pendingProduct, setPendingProduct] = useState<JuiceProduct | null>(null);
  const [toastMessage, setToastMessage] = useState<{ id: number; text: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getInitialRoute());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    fetchFeedback()
      .then((entries) => {
        if (active) setFeedback(entries);
      })
      .catch(() => {
        // Keep empty state cleanly if server unreachable momentarily
      })
      .finally(() => {
        if (active) setFeedbackLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (text: string) => {
    setToastMessage({ id: Date.now(), text });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const totalCartCans = useMemo(() => {
    return cart.reduce((sum, item) => {
      const pack = PACK_OPTIONS.find((p) => p.id === item.packId);
      return sum + (pack ? pack.cans * item.quantity : item.quantity);
    }, 0);
  }, [cart]);

  const navigate = (page: PageRoute) => {
    setActivePage(page);
    if (window.location.hash !== `#${page}`) {
      window.history.pushState(null, '', page === 'home' ? '#' : `#${page}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (productId: string, packId = 'single', quantity = 1, announce = false) => {
    const key = `${productId}__${packId}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: Math.min(50, item.quantity + quantity) } : item
        );
      }
      return [...prev, { key, productId, packId, quantity }];
    });

    if (announce) {
      const product = PRODUCTS.find((p) => p.id === productId);
      if (product) {
        showToast(`Added ${quantity} × ${product.name}`);
      }
    }
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setCart([]);

  const handleOpenProductFromHome = (product: JuiceProduct) => {
    setPendingProduct(product);
    navigate('overview');
  };

  const handleFeedbackCreated = (entry: FeedbackEntry) => {
    setFeedback((prev) => [entry, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col nature-surface-gradient text-[#0F2920]">
      <Navbar activePage={activePage} onNavigate={navigate} totalCartCans={totalCartCans} />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            onNavigate={navigate}
            onQuickAdd={(productId, qty = 1) => {
              addToCart(productId, 'single', qty, true);
              navigate('prebook');
            }}
            onOpenProduct={handleOpenProductFromHome}
          />
        )}

        {activePage === 'overview' && (
          <OverviewPage
            feedback={feedback}
            onAddToCart={(productId, packId, qty) => {
              addToCart(productId, packId, qty, true);
              navigate('prebook');
            }}
            onNavigate={navigate}
            initialProduct={pendingProduct}
            onClearInitialProduct={() => setPendingProduct(null)}
          />
        )}

        {activePage === 'prebook' && (
          <PreBookPage
            cart={cart}
            onUpdateQty={updateCartQty}
            onRemoveItem={removeCartItem}
            onAddItem={(productId, packId, qty) => addToCart(productId, packId, qty, false)}
            onClearCart={clearCart}
            onNavigate={navigate}
          />
        )}

        {activePage === 'feedback' && (
          <FeedbackPage
            feedback={feedback}
            loading={feedbackLoading}
            onFeedbackCreated={handleFeedbackCreated}
            onNavigate={navigate}
          />
        )}

        {activePage === 'company' && <CompanyPage feedback={feedback} onNavigate={navigate} />}
      </main>

      <Footer onNavigate={navigate} />

      {/* Animated Floating Toast Popup when adding flavors */}
      {toastMessage && activePage !== 'prebook' && (
        <div
          key={toastMessage.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 left-5 sm:left-auto z-50 flex items-center gap-3 bg-[#0F2920] text-white px-4 py-3 rounded-2xl shadow-xl animate-toast-in max-w-sm ml-auto"
        >
          <CheckCircle2 className="w-5 h-5 text-[#7AE03B] shrink-0" />
          <span className="text-sm font-medium flex-1">{toastMessage.text}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              navigate('prebook');
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8EE78] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Order
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="p-0.5 text-white/60 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
