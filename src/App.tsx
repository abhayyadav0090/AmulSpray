import { useEffect, useState } from 'react';
import { BagDrawer } from './components/BagDrawer';
import { Footer } from './components/Footer';
import { MotionEffects } from './components/MotionEffects';
import { Navbar } from './components/Navbar';
import { NutritionSection } from './components/NutritionSection';
import { RecipesSection } from './components/RecipesSection';
import { ScienceSection } from './components/ScienceSection';
import { ScrollShowcase } from './components/ScrollShowcase';
import { ShopConfigurator } from './components/ShopConfigurator';
import {
  calculateCartSummary,
  updateBagItemQty,
  upsertBagItem,
  type BagItem,
  type OrderReceipt,
  type ProductPack,
  type PurchaseMode,
} from './utils/amulspray';

const BAG_STORAGE_KEY = 'amulspray_rose_bag_v1';
const RECEIPT_STORAGE_KEY = 'amulspray_rose_receipt_v1';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [bag, setBag] = useState<BagItem[]>(() =>
    readStoredJson<BagItem[]>(BAG_STORAGE_KEY, [])
  );
  const [lastReceipt, setLastReceipt] = useState<OrderReceipt | null>(() =>
    readStoredJson<OrderReceipt | null>(RECEIPT_STORAGE_KEY, null)
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }, [bag]);

  useEffect(() => {
    if (!lastReceipt) return;
    try {
      window.localStorage.setItem(
        RECEIPT_STORAGE_KEY,
        JSON.stringify(lastReceipt)
      );
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }, [lastReceipt]);

  const summary = calculateCartSummary(bag);

  const handleScrollToShop = () => {
    const shopEl = document.getElementById('shop');
    if (!shopEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    shopEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  const handleAddToBag = (pack: ProductPack, mode: PurchaseMode, qty: number) => {
    setBag((prev) => upsertBagItem(prev, pack, mode, qty));
    setDrawerOpen(true);
  };

  const handleQuickAddPack = (pack: ProductPack) => {
    setBag((prev) => upsertBagItem(prev, pack, 'onetime', 1));
    setDrawerOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBag((prev) => updateBagItemQty(prev, key, delta));
  };

  const handleClearBag = () => {
    setBag([]);
  };

  const handlePlaceOrder = (receipt: OrderReceipt) => {
    setLastReceipt(receipt);
    setBag([]);
  };

  return (
    <div className="app-shell">
      <MotionEffects />
      <Navbar bagCount={summary.itemCount} onOpenBag={() => setDrawerOpen(true)} />

      <main>
        <ScrollShowcase onSkipToShop={handleScrollToShop} />
        <ScienceSection />
        <NutritionSection onShopClick={handleScrollToShop} />
        <ShopConfigurator onAddToBag={handleAddToBag} />
        <RecipesSection onQuickAddPack={handleQuickAddPack} />
      </main>

      <Footer />

      <BagDrawer
        open={drawerOpen}
        items={bag}
        lastReceipt={lastReceipt}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onClearBag={handleClearBag}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
