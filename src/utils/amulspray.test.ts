import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MISSING_FRAME_NUMBER,
  FRAME_MANIFEST,
  FRAME_TOTAL,
  FREE_SHIPPING_THRESHOLD_INR,
  STANDARD_SHIPPING_INR,
  buildFrameManifest,
  buildProgressiveLoadOrder,
  findNearestLoadedFrame,
  getFrameUrl,
  computeScrollProgress,
  progressToFrameIndex,
  getActiveChapterIndex,
  calculateUnitPrice,
  upsertBagItem,
  updateBagItemQty,
  calculateCartSummary,
  scaleNutritionValue,
  validateCheckoutForm,
  validateEmail,
  type ProductPack,
} from './amulspray';

const SAMPLE_PACK: ProductPack = {
  id: 'tin-500g',
  name: 'Amulspray Rose Tin',
  weightLabel: '500 g',
  servings: 20,
  basePriceInr: 320,
  description: 'Family tin',
  frameNum: 234,
};

const SECOND_PACK: ProductPack = {
  id: 'jar-250g',
  name: 'Amulspray Rose Glass Jar',
  weightLabel: '250 g',
  servings: 10,
  basePriceInr: 220,
  description: 'Glass jar',
  frameNum: 234,
};

test('frame manifest starts at active splash frame 28, omits missing 080, and contains 206 unique frames', () => {
  const manifest = buildFrameManifest();
  assert.equal(manifest.length, 206);
  assert.equal(FRAME_TOTAL, 206);
  assert.equal(manifest.includes(MISSING_FRAME_NUMBER), false);
  assert.equal(manifest[0], 28);
  assert.equal(manifest[manifest.length - 1], 234);
  assert.equal(new Set(manifest).size, 206);
});

test('progressive load order starts with endpoints and includes every frame exactly once', () => {
  const order = buildProgressiveLoadOrder(FRAME_MANIFEST.length);
  assert.equal(order.length, FRAME_TOTAL);
  assert.equal(order[0], 0);
  assert.equal(order[1], FRAME_TOTAL - 1);
  assert.equal(new Set(order).size, FRAME_TOTAL);
});

test('findNearestLoadedFrame falls back to closest loaded image instead of blank frame', () => {
  const flags = [true, false, false, false, true, false];
  assert.equal(findNearestLoadedFrame(0, flags), 0);
  assert.equal(findNearestLoadedFrame(2, flags), 0);
  assert.equal(findNearestLoadedFrame(3, flags), 4);
  assert.equal(findNearestLoadedFrame(5, flags), 4);
  assert.equal(findNearestLoadedFrame(2, [false, false, false]), -1);
});

test('scroll progress and frame mapping clamp cleanly to [0, 1] and valid indices', () => {
  assert.equal(computeScrollProgress(200, 3000, 1000), 0);
  assert.equal(computeScrollProgress(-1000, 3000, 1000), 0.5);
  assert.equal(computeScrollProgress(-2500, 3000, 1000), 1);
  assert.equal(computeScrollProgress(0, 800, 1000), 0);
  assert.equal(progressToFrameIndex(-0.5, 206), 0);
  assert.equal(progressToFrameIndex(0.5, 206), 103);
  assert.equal(progressToFrameIndex(1.5, 206), 205);
});

test('getActiveChapterIndex returns matching chapter without dead gap flicker', () => {
  const chapters = [
    { startFrame: 1, endFrame: 60 },
    { startFrame: 61, endFrame: 125 },
    { startFrame: 126, endFrame: 185 },
    { startFrame: 186, endFrame: 234 },
  ];
  assert.equal(getActiveChapterIndex(1, chapters), 0);
  assert.equal(getActiveChapterIndex(80, chapters), 1);
  assert.equal(getActiveChapterIndex(150, chapters), 2);
  assert.equal(getActiveChapterIndex(234, chapters), 3);
});

test('pricing applies 15% discount only on subscribe mode', () => {
  assert.equal(calculateUnitPrice(320, 'onetime'), 320);
  assert.equal(calculateUnitPrice(320, 'subscribe'), 272);
});

test('bag upsert, quantity update, and shipping threshold math work accurately', () => {
  let bag = upsertBagItem([], SAMPLE_PACK, 'onetime', 1);
  assert.equal(bag.length, 1);
  let summary = calculateCartSummary(bag);
  assert.equal(summary.subtotalInr, 320);
  assert.equal(summary.shippingInr, STANDARD_SHIPPING_INR);
  assert.equal(
    summary.remainingForFreeShippingInr,
    FREE_SHIPPING_THRESHOLD_INR - 320
  );

  // Adding same pack with subscribe creates distinct line item
  bag = upsertBagItem(bag, SAMPLE_PACK, 'subscribe', 1);
  assert.equal(bag.length, 2);
  summary = calculateCartSummary(bag);
  assert.equal(summary.subtotalInr, 320 + 272);
  assert.equal(summary.savingsInr, 48);
  assert.equal(summary.shippingInr, 0);
  assert.equal(summary.remainingForFreeShippingInr, 0);

  // Incrementing existing item updates qty
  bag = upsertBagItem(bag, SECOND_PACK, 'onetime', 2);
  bag = updateBagItemQty(bag, 'tin-500g:onetime', -1);
  assert.equal(bag.length, 2);
  assert.equal(bag.find((item) => item.packId === 'jar-250g')?.qty, 2);
});

test('nutrition scaling converts per-100g to 25g serving accurately', () => {
  assert.equal(scaleNutritionValue(22, 'per100g'), 22);
  assert.equal(scaleNutritionValue(22, 'perServing'), 5.5);
  assert.equal(scaleNutritionValue(0, 'perServing'), 0);
  assert.equal(scaleNutritionValue(950, 'perServing'), 237.5);
});

test('checkout form and email validation reject invalid input and accept valid data', () => {
  const invalid = validateCheckoutForm({
    fullName: 'A',
    phone: '123',
    address: 'Home',
    postalCode: 'abc',
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.phone);
  assert.ok(invalid.address);
  assert.ok(invalid.postalCode);

  const valid = validateCheckoutForm({
    fullName: 'Priya Sharma',
    phone: '9876543210',
    address: '14 Lotus Residency, Anand, Gujarat',
    postalCode: '388001',
  });
  assert.deepEqual(valid, {});
  assert.equal(validateEmail('priya@example.com'), true);
  assert.equal(validateEmail('not-an-email'), false);
});

test('getFrameUrl handles both root and GitHub Pages subpath base URLs', () => {
  assert.equal(getFrameUrl(28, '/'), '/frames/ezgif-frame-028.jpg');
  assert.equal(getFrameUrl(234, '/AmulSpray/'), '/AmulSpray/frames/ezgif-frame-234.jpg');
  assert.equal(getFrameUrl(96, '/AmulSpray'), '/AmulSpray/frames/ezgif-frame-096.jpg');
});
