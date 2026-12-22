export interface StoryChapter {
  id: string;
  label: string;
  eyebrow: string;
  titlePrefix: string;
  titleAccent: string;
  body: string;
  startFrame: number;
  endFrame: number;
  jumpFrame: number;
  align: 'left' | 'right' | 'center';
}

export type PurchaseMode = 'onetime' | 'subscribe';

export interface ProductPack {
  id: string;
  name: string;
  weightLabel: string;
  servings: number;
  basePriceInr: number;
  compareAtInr?: number;
  tag?: string;
  description: string;
  frameNum: number;
}

export interface BagItem {
  key: string;
  packId: string;
  name: string;
  weightLabel: string;
  mode: PurchaseMode;
  unitPriceInr: number;
  basePriceInr: number;
  qty: number;
}

export interface CheckoutFormValues {
  fullName: string;
  phone: string;
  address: string;
  postalCode: string;
}

export interface CheckoutErrors {
  fullName?: string;
  phone?: string;
  address?: string;
  postalCode?: string;
}

export interface OrderReceipt {
  orderId: string;
  placedAt: string;
  customerName: string;
  phone: string;
  address: string;
  postalCode: string;
  items: BagItem[];
  subtotalInr: number;
  savingsInr: number;
  shippingInr: number;
  totalInr: number;
}

export type NutritionViewMode = 'per100g' | 'perServing';

export interface NutritionRow {
  nutrient: string;
  per100g: number;
  unit: string;
  dailyValuePct100g?: number;
}

export const RAW_START_FRAME = 28;
export const MISSING_FRAME_NUMBER = 80;
export const RAW_MAX_FRAME = 234;
export const SUBSCRIBE_DISCOUNT_RATE = 0.15;
export const FREE_SHIPPING_THRESHOLD_INR = 499;
export const STANDARD_SHIPPING_INR = 49;
export const PER_SERVING_GRAMS = 25;
export const PER_SERVING_RATIO = PER_SERVING_GRAMS / 100;

/**
 * Ordered list of actual active frame numbers available in /public/frames/.
 * Starts at frame 28 (skipping blank leading frames) and excludes missing
 * frame 080 so the app never fires a 404 or opens on an empty pink canvas.
 */
export function buildFrameManifest(): number[] {
  const manifest: number[] = [];
  for (let i = RAW_START_FRAME; i <= RAW_MAX_FRAME; i += 1) {
    if (i !== MISSING_FRAME_NUMBER) {
      manifest.push(i);
    }
  }
  return manifest;
}

export const FRAME_MANIFEST: number[] = buildFrameManifest();
export const FRAME_TOTAL = FRAME_MANIFEST.length; // 206

export function getFrameUrl(
  frameNumber: number,
  baseUrl?: string
): string {
  // Reference import.meta.env.BASE_URL directly so Vite statically replaces it
  // during build (e.g. "/AmulSpray/" on GitHub Pages, "/" locally).
  const viteBase = import.meta.env?.BASE_URL;
  const rawBase = baseUrl ?? viteBase ?? '/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const padded = String(frameNumber).padStart(3, '0');
  return `${normalizedBase}frames/ezgif-frame-${padded}.jpg`;
}

/**
 * Clamp a 0-based manifest index to valid bounds [0, total - 1].
 */
export function clampFrameIndex(index: number, total: number = FRAME_TOTAL): number {
  if (total <= 0 || Number.isNaN(index)) return 0;
  return Math.max(0, Math.min(total - 1, Math.round(index)));
}

/**
 * Compute normalized scroll progress [0, 1] from an element's viewport rect.
 */
export function computeScrollProgress(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number
): number {
  const scrollable = rectHeight - viewportHeight;
  if (scrollable <= 0) return 0;
  const raw = -rectTop / scrollable;
  return Math.max(0, Math.min(1, raw));
}

/**
 * Map normalized progress [0, 1] to a 0-based manifest index.
 */
export function progressToFrameIndex(
  progress: number,
  total: number = FRAME_TOTAL
): number {
  if (total <= 1) return 0;
  const clamped = Math.max(0, Math.min(1, progress));
  return Math.round(clamped * (total - 1));
}

/**
 * Find the nearest loaded frame index to avoid blank canvas flashes
 * while remaining frames stream in during progressive preload.
 */
export function findNearestLoadedFrame(
  targetIndex: number,
  loadedFlags: boolean[]
): number {
  const total = loadedFlags.length;
  if (total === 0) return -1;
  const clamped = clampFrameIndex(targetIndex, total);
  if (loadedFlags[clamped]) return clamped;

  for (let offset = 1; offset < total; offset += 1) {
    const prev = clamped - offset;
    if (prev >= 0 && loadedFlags[prev]) return prev;
    const next = clamped + offset;
    if (next < total && loadedFlags[next]) return next;
  }
  return -1;
}

/**
 * Generate a progressive loading order so keyframes load immediately first
 * (allowing instant smooth scrubbing), followed by intermediate fills.
 */
export function buildProgressiveLoadOrder(total: number = FRAME_TOTAL): number[] {
  if (total <= 0) return [];
  const seen = new Set<number>();
  const order: number[] = [];
  const push = (idx: number) => {
    if (idx >= 0 && idx < total && !seen.has(idx)) {
      seen.add(idx);
      order.push(idx);
    }
  };

  push(0);
  push(total - 1);

  const strides = [16, 8, 4, 2, 1];
  for (const stride of strides) {
    for (let i = 0; i < total; i += stride) {
      push(i);
    }
  }
  return order;
}

/**
 * Determine which story chapter index is active for the current frame number.
 */
export function getActiveChapterIndex(
  frameNumber: number,
  chapters: Pick<StoryChapter, 'startFrame' | 'endFrame'>[]
): number {
  if (chapters.length === 0) return -1;
  for (let i = 0; i < chapters.length; i += 1) {
    if (frameNumber >= chapters[i].startFrame && frameNumber <= chapters[i].endFrame) {
      return i;
    }
  }
  // Keep nearest boundary chapter visible instead of leaving a dead gap.
  if (frameNumber < chapters[0].startFrame) return 0;
  for (let i = chapters.length - 1; i >= 0; i -= 1) {
    if (frameNumber > chapters[i].endFrame) {
      return i;
    }
  }
  return 0;
}

/**
 * Compute per-unit price with optional subscribe-and-save discount.
 */
export function calculateUnitPrice(
  basePriceInr: number,
  mode: PurchaseMode
): number {
  const safeBase = Math.max(0, basePriceInr);
  if (mode === 'subscribe') {
    return Math.round(safeBase * (1 - SUBSCRIBE_DISCOUNT_RATE));
  }
  return safeBase;
}

export function buildBagItemKey(packId: string, mode: PurchaseMode): string {
  return `${packId}:${mode}`;
}

export function upsertBagItem(
  items: BagItem[],
  pack: ProductPack,
  mode: PurchaseMode,
  qtyToAdd: number
): BagItem[] {
  const safeQty = Math.max(1, Math.min(20, Math.round(qtyToAdd)));
  const key = buildBagItemKey(pack.id, mode);
  const unitPriceInr = calculateUnitPrice(pack.basePriceInr, mode);
  const existingIdx = items.findIndex((item) => item.key === key);

  if (existingIdx >= 0) {
    return items.map((item, idx) =>
      idx === existingIdx
        ? { ...item, qty: Math.min(20, item.qty + safeQty) }
        : item
    );
  }

  return [
    ...items,
    {
      key,
      packId: pack.id,
      name: pack.name,
      weightLabel: pack.weightLabel,
      mode,
      unitPriceInr,
      basePriceInr: pack.basePriceInr,
      qty: safeQty,
    },
  ];
}

export function updateBagItemQty(
  items: BagItem[],
  key: string,
  delta: number
): BagItem[] {
  return items
    .map((item) => {
      if (item.key !== key) return item;
      return { ...item, qty: Math.min(20, item.qty + delta) };
    })
    .filter((item) => item.qty > 0);
}

export interface CartSummary {
  itemCount: number;
  subtotalInr: number;
  savingsInr: number;
  shippingInr: number;
  totalInr: number;
  remainingForFreeShippingInr: number;
}

export function calculateCartSummary(items: BagItem[]): CartSummary {
  let itemCount = 0;
  let subtotalInr = 0;
  let rawBaseTotal = 0;

  for (const item of items) {
    const qty = Math.max(0, item.qty);
    itemCount += qty;
    subtotalInr += item.unitPriceInr * qty;
    rawBaseTotal += item.basePriceInr * qty;
  }

  const savingsInr = Math.max(0, rawBaseTotal - subtotalInr);
  const shippingInr =
    subtotalInr === 0 || subtotalInr >= FREE_SHIPPING_THRESHOLD_INR
      ? 0
      : STANDARD_SHIPPING_INR;
  const remainingForFreeShippingInr =
    subtotalInr === 0
      ? FREE_SHIPPING_THRESHOLD_INR
      : Math.max(0, FREE_SHIPPING_THRESHOLD_INR - subtotalInr);

  return {
    itemCount,
    subtotalInr,
    savingsInr,
    shippingInr,
    totalInr: subtotalInr + shippingInr,
    remainingForFreeShippingInr,
  };
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function scaleNutritionValue(
  per100g: number,
  mode: NutritionViewMode
): number {
  const val = mode === 'per100g' ? per100g : per100g * PER_SERVING_RATIO;
  return val >= 10 ? Math.round(val * 10) / 10 : Math.round(val * 100) / 100;
}

export function validateCheckoutForm(values: CheckoutFormValues): CheckoutErrors {
  const errors: CheckoutErrors = {};

  const name = values.fullName.trim();
  if (name.length < 2) {
    errors.fullName = 'Enter your full name.';
  }

  const digits = values.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) {
    errors.phone = 'Enter a valid 10-digit phone number.';
  }

  if (values.address.trim().length < 8) {
    errors.address = 'Enter a complete delivery address.';
  }

  const pin = values.postalCode.trim();
  if (!/^\d{5,6}$/.test(pin)) {
    errors.postalCode = 'Enter a valid 5 or 6 digit postal code.';
  }

  return errors;
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function generateOrderId(timestampMs: number = Date.now()): string {
  const suffix = String(timestampMs).slice(-5);
  return `AR-${suffix}`;
}
