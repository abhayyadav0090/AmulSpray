import { useState } from 'react';
import { PRODUCT_PACKS } from '../data/catalog';
import {
  FREE_SHIPPING_THRESHOLD_INR,
  SUBSCRIBE_DISCOUNT_RATE,
  calculateUnitPrice,
  formatInr,
  getFrameUrl,
  type ProductPack,
  type PurchaseMode,
} from '../utils/amulspray';

interface ShopConfiguratorProps {
  onAddToBag: (pack: ProductPack, mode: PurchaseMode, qty: number) => void;
}

export function ShopConfigurator({ onAddToBag }: ShopConfiguratorProps) {
  const [selectedPackId, setSelectedPackId] = useState<string>(PRODUCT_PACKS[1].id);
  const [mode, setMode] = useState<PurchaseMode>('onetime');
  const [qty, setQty] = useState<number>(1);
  const [previewErr, setPreviewErr] = useState<boolean>(false);

  const selectedPack =
    PRODUCT_PACKS.find((p) => p.id === selectedPackId) ?? PRODUCT_PACKS[1];

  const unitPrice = calculateUnitPrice(selectedPack.basePriceInr, mode);
  const lineTotal = unitPrice * qty;
  const lineSavings = Math.max(0, (selectedPack.basePriceInr - unitPrice) * qty);
  const freeShippingReached = lineTotal >= FREE_SHIPPING_THRESHOLD_INR;

  const handleAdd = () => {
    onAddToBag(selectedPack, mode, qty);
  };

  return (
    <section id="shop" className="section-blush">
      <div className="container">
        <div className="section-head">
          <p className="section-kicker">Direct From Anand</p>
          <h2 className="section-title">
            Choose your <em>Amulspray Rose</em> pack.
          </h2>
          <p className="section-lead">
            Free standard delivery on orders over{' '}
            <span className="mono-num">{formatInr(FREE_SHIPPING_THRESHOLD_INR)}</span>.
            Save {Math.round(SUBSCRIBE_DISCOUNT_RATE * 100)}% with monthly
            refills.
          </p>
        </div>

        <div className="shop-grid">
          <div className="shop-visual" data-cursor-parallax="-20">
            {!previewErr ? (
              <img
                src={getFrameUrl(selectedPack.frameNum)}
                alt={`${selectedPack.name} studio photograph surrounded by fresh milk splash`}
                className="shop-hero-img"
                onError={() => setPreviewErr(true)}
              />
            ) : (
              <div className="media-fallback">
                <span>{selectedPack.name}</span>
              </div>
            )}
            <div className="shop-visual-meta">
              <span>{selectedPack.weightLabel}</span>
              <span aria-hidden="true">·</span>
              <span>Approx. {selectedPack.servings} servings</span>
              <span aria-hidden="true">·</span>
              <span>Sealed fresh</span>
            </div>
          </div>

          <div className="shop-panel" data-cursor-parallax="10">
            <div className="shop-panel-top">
              <div>
                <h3 className="shop-product-name">{selectedPack.name}</h3>
                <p className="shop-product-desc">{selectedPack.description}</p>
              </div>
              <div className="shop-price-block">
                <span className="shop-price mono-num" data-testid="selected-unit-price">
                  {formatInr(unitPrice)}
                </span>
                {(mode === 'subscribe' || selectedPack.compareAtInr) && (
                  <span className="shop-compare mono-num">
                    {formatInr(
                      mode === 'subscribe'
                        ? selectedPack.basePriceInr
                        : selectedPack.compareAtInr ?? selectedPack.basePriceInr
                    )}
                  </span>
                )}
              </div>
            </div>

            <div className="shop-group">
              <p className="shop-group-label">Select pack size</p>
              <div className="pack-grid" role="radiogroup" aria-label="Pack size">
                {PRODUCT_PACKS.map((pack) => {
                  const isActive = pack.id === selectedPackId;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      className={`pack-option ${isActive ? 'is-active' : ''}`}
                      onClick={() => setSelectedPackId(pack.id)}
                    >
                      <span className="pack-option-top">
                        <span className="pack-weight">{pack.weightLabel}</span>
                        {pack.tag && (
                          <span className="pack-tag-text">{pack.tag}</span>
                        )}
                      </span>
                      <span className="pack-option-bottom">
                        <span>{pack.servings} servings</span>
                        <span className="mono-num">
                          {formatInr(calculateUnitPrice(pack.basePriceInr, mode))}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shop-group">
              <p className="shop-group-label">Purchase frequency</p>
              <div
                className="freq-toggle"
                role="radiogroup"
                aria-label="Purchase frequency"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === 'onetime'}
                  className={`freq-btn ${mode === 'onetime' ? 'is-active' : ''}`}
                  onClick={() => setMode('onetime')}
                >
                  One-time order
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === 'subscribe'}
                  className={`freq-btn ${mode === 'subscribe' ? 'is-active' : ''}`}
                  onClick={() => setMode('subscribe')}
                >
                  Monthly refill · Save 15%
                </button>
              </div>
            </div>

            <div className="shop-buy-row">
              <div className="qty-stepper" aria-label="Quantity selector">
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Decrease quantity"
                  disabled={qty <= 1}
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                >
                  −
                </button>
                <span className="qty-val mono-num" data-testid="config-qty">
                  {qty}
                </span>
                <button
                  type="button"
                  className="qty-btn"
                  aria-label="Increase quantity"
                  disabled={qty >= 10}
                  onClick={() => setQty((prev) => Math.min(10, prev + 1))}
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn-primary shop-add-btn"
                onClick={handleAdd}
              >
                Add to Bag · {formatInr(lineTotal)}
              </button>
            </div>

            <p className="shop-footnote">
              {lineSavings > 0
                ? `You save ${formatInr(lineSavings)} on this selection · `
                : ''}
              {freeShippingReached
                ? 'Qualifies for free delivery'
                : `Add ${formatInr(FREE_SHIPPING_THRESHOLD_INR - lineTotal)} more for free delivery`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
