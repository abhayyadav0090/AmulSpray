import { useEffect, useState } from 'react';
import {
  FREE_SHIPPING_THRESHOLD_INR,
  calculateCartSummary,
  formatInr,
  generateOrderId,
  validateCheckoutForm,
  type BagItem,
  type CheckoutErrors,
  type CheckoutFormValues,
  type OrderReceipt,
} from '../utils/amulspray';

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  lastReceipt: OrderReceipt | null;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onClearBag: () => void;
  onPlaceOrder: (receipt: OrderReceipt) => void;
}

const INITIAL_FORM: CheckoutFormValues = {
  fullName: '',
  phone: '',
  address: '',
  postalCode: '',
};

export function BagDrawer({
  open,
  items,
  lastReceipt,
  onClose,
  onUpdateQty,
  onClearBag,
  onPlaceOrder,
}: BagDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'receipt'>('bag');
  const [form, setForm] = useState<CheckoutFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutErrors>({});

  const summary = calculateCartSummary(items);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open && step === 'receipt' && items.length > 0) {
      setStep('bag');
    }
  }, [open, items.length, step]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const receipt: OrderReceipt = {
      orderId: generateOrderId(),
      placedAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      customerName: form.fullName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      postalCode: form.postalCode.trim(),
      items: [...items],
      subtotalInr: summary.subtotalInr,
      savingsInr: summary.savingsInr,
      shippingInr: summary.shippingInr,
      totalInr: summary.totalInr,
    };

    onPlaceOrder(receipt);
    setForm(INITIAL_FORM);
    setErrors({});
    setStep('receipt');
  };

  const renderFieldError = (field: keyof CheckoutErrors) =>
    errors[field] ? (
      <span className="field-error" role="alert">
        {errors[field]}
      </span>
    ) : null;

  const progressPct = Math.min(
    100,
    (summary.subtotalInr / FREE_SHIPPING_THRESHOLD_INR) * 100
  );

  return (
    <div
      className="drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
      >
        <div className="drawer-head">
          <div>
            <h2 className="drawer-title">
              {step === 'checkout'
                ? 'Delivery Details'
                : step === 'receipt'
                  ? 'Order Confirmed'
                  : `Your Bag (${summary.itemCount})`}
            </h2>
          </div>
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close shopping bag"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M4.5 4.5L15.5 15.5M15.5 4.5L4.5 15.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {step === 'receipt' && lastReceipt ? (
          <div className="drawer-body receipt-view">
            <p className="receipt-kicker">Receipt · {lastReceipt.orderId}</p>
            <h3 className="receipt-heading">
              Thank you, {lastReceipt.customerName}.
            </h3>
            <p className="receipt-sub">
              Your Cash-on-Delivery request has been recorded on{' '}
              {lastReceipt.placedAt}. We will confirm dispatch to{' '}
              {lastReceipt.phone}.
            </p>

            <div className="receipt-box">
              <div className="receipt-address">
                <span>Delivering to</span>
                <strong>
                  {lastReceipt.address}, {lastReceipt.postalCode}
                </strong>
              </div>
              <ul className="receipt-items">
                {lastReceipt.items.map((item) => (
                  <li key={item.key}>
                    <span>
                      {item.qty}× {item.name} ({item.weightLabel})
                    </span>
                    <span className="mono-num">
                      {formatInr(item.unitPriceInr * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="summary-row total-row">
                <span>Total Due on Delivery</span>
                <span className="mono-num">
                  {formatInr(lastReceipt.totalInr)}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn-primary drawer-full-btn"
              onClick={() => {
                setStep('bag');
                onClose();
              }}
            >
              Continue Browsing
            </button>
          </div>
        ) : step === 'checkout' ? (
          <form className="drawer-form" onSubmit={handleSubmit} noValidate>
            <div className="drawer-body">
              <p className="checkout-mode-note">
                Cash on Delivery · Free delivery over{' '}
                {formatInr(FREE_SHIPPING_THRESHOLD_INR)}
              </p>

              <label className="form-field">
                <span>Full name</span>
                <input
                  type="text"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, fullName: e.target.value }));
                    if (errors.fullName) setErrors((er) => ({ ...er, fullName: undefined }));
                  }}
                  placeholder="Priya Sharma"
                />
                {renderFieldError('fullName')}
              </label>

              <label className="form-field">
                <span>Phone number</span>
                <input
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, phone: e.target.value }));
                    if (errors.phone) setErrors((er) => ({ ...er, phone: undefined }));
                  }}
                  placeholder="9876543210"
                />
                {renderFieldError('phone')}
              </label>

              <label className="form-field">
                <span>Delivery address</span>
                <textarea
                  rows={3}
                  autoComplete="street-address"
                  value={form.address}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, address: e.target.value }));
                    if (errors.address) setErrors((er) => ({ ...er, address: undefined }));
                  }}
                  placeholder="Flat, building, street, city"
                />
                {renderFieldError('address')}
              </label>

              <label className="form-field">
                <span>Postal code</span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  value={form.postalCode}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, postalCode: e.target.value }));
                    if (errors.postalCode) setErrors((er) => ({ ...er, postalCode: undefined }));
                  }}
                  placeholder="388001"
                />
                {renderFieldError('postalCode')}
              </label>
            </div>

            <div className="drawer-foot">
              <div className="summary-row total-row">
                <span>Total (COD)</span>
                <span className="mono-num">{formatInr(summary.totalInr)}</span>
              </div>
              <div className="checkout-actions">
                <button
                  type="button"
                  className="btn-secondary-dark"
                  onClick={() => setStep('bag')}
                >
                  Back
                </button>
                <button type="submit" className="btn-primary checkout-submit">
                  Place Order
                </button>
              </div>
            </div>
          </form>
        ) : (
          <>
            <div className="drawer-body">
              {items.length === 0 ? (
                <div className="drawer-empty">
                  <p className="empty-title">Your bag is empty.</p>
                  <p className="empty-sub">
                    Add a glass jar, family tin, or refill pouch to get started.
                  </p>
                  {lastReceipt && (
                    <button
                      type="button"
                      className="btn-secondary-dark"
                      onClick={() => setStep('receipt')}
                    >
                      View Last Order ({lastReceipt.orderId})
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="shipping-bar-wrap">
                    <p className="shipping-bar-text">
                      {summary.remainingForFreeShippingInr === 0
                        ? 'You unlocked free delivery.'
                        : `Add ${formatInr(summary.remainingForFreeShippingInr)} more for free delivery.`}
                    </p>
                    <div className="shipping-track" aria-hidden="true">
                      <div
                        className="shipping-fill"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  <ul className="bag-list">
                    {items.map((item) => (
                      <li key={item.key} className="bag-item">
                        <div className="bag-item-info">
                          <h3 className="bag-item-name">{item.name}</h3>
                          <p className="bag-item-meta">
                            <span>{item.weightLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {item.mode === 'subscribe'
                                ? 'Monthly refill (15% off)'
                                : 'One-time'}
                            </span>
                          </p>
                          <div className="bag-item-controls">
                            <div className="mini-stepper">
                              <button
                                type="button"
                                aria-label={`Decrease quantity of ${item.name} (${item.weightLabel})`}
                                onClick={() => onUpdateQty(item.key, -1)}
                              >
                                −
                              </button>
                              <span className="mono-num">{item.qty}</span>
                              <button
                                type="button"
                                aria-label={`Increase quantity of ${item.name} (${item.weightLabel})`}
                                onClick={() => onUpdateQty(item.key, 1)}
                              >
                                +
                              </button>
                            </div>
                            <button
                              type="button"
                              className="bag-remove-btn"
                              aria-label={`Remove ${item.name} (${item.weightLabel})`}
                              onClick={() => onUpdateQty(item.key, -item.qty)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                        <div className="bag-item-price mono-num">
                          {formatInr(item.unitPriceInr * item.qty)}
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {items.length > 0 && (
              <div className="drawer-foot">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span className="mono-num">{formatInr(summary.subtotalInr)}</span>
                </div>
                {summary.savingsInr > 0 && (
                  <div className="summary-row savings-row">
                    <span>Refill savings</span>
                    <span className="mono-num">
                      −{formatInr(summary.savingsInr)}
                    </span>
                  </div>
                )}
                <div className="summary-row">
                  <span>Delivery</span>
                  <span className="mono-num">
                    {summary.shippingInr === 0
                      ? 'Free'
                      : formatInr(summary.shippingInr)}
                  </span>
                </div>
                <div className="summary-row total-row">
                  <span>Total</span>
                  <span className="mono-num">{formatInr(summary.totalInr)}</span>
                </div>

                <button
                  type="button"
                  className="btn-primary drawer-full-btn"
                  onClick={() => setStep('checkout')}
                >
                  Proceed to Checkout
                </button>
                <button
                  type="button"
                  className="drawer-clear-btn"
                  onClick={onClearBag}
                >
                  Clear bag
                </button>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
