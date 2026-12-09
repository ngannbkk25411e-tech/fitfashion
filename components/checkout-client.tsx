'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Check, TicketPercent, Truck } from 'lucide-react';
import type { Product } from '@/lib/products';
import { useStore } from '@/components/store-provider';
import { formatVnd, vouchers } from '@/lib/vouchers';

type ShippingMethod = 'standard' | 'express';

export default function CheckoutClient({ products }: { products: Product[] }) {
  const { cart, collectedVouchers } = useStore();
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('standard');
  const [selectedVoucherId, setSelectedVoucherId] = useState('');
  const [done, setDone] = useState(false);

  const cartLines = useMemo(() => cart.map((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    const customDescription = item.customization
      ? [
          item.customization.pattern === 'none' ? 'No pattern' : item.customization.pattern,
          item.customization.text ? 'Text: ' + item.customization.text : ''
        ].filter(Boolean).join(' · ')
      : '';
    const price = item.unitPrice ?? Number(product?.price ?? 0);
    return {
      ...item,
      name: item.displayName ?? product?.name ?? item.productId,
      price,
      customDescription,
      missingPrice: item.unitPrice == null && product?.price == null
    };
  }), [cart, products]);

  const subtotal = cartLines.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = shippingMethod === 'standard' ? 35000 : 50000;
  const selectedVoucher = vouchers.find((voucher) => voucher.id === selectedVoucherId && collectedVouchers.includes(voucher.id));

  const voucherStatus = (voucherId: string) => {
    const voucher = vouchers.find((item) => item.id === voucherId);
    if (!voucher) return { eligible: false, discount: 0, message: 'Voucher not found.' };
    if (!collectedVouchers.includes(voucher.id)) return { eligible: false, discount: 0, message: 'Collect this voucher on Home first.' };
    if (subtotal < voucher.minSubtotal) return { eligible: false, discount: 0, message: 'Minimum order: ' + formatVnd(voucher.minSubtotal) };
    if (voucher.type === 'free_shipping') {
      if (shippingMethod !== 'standard') return { eligible: false, discount: 0, message: 'Only valid with Standard delivery.' };
      return { eligible: true, discount: shippingFee, message: 'Free Standard delivery applied.' };
    }
    if (voucher.type === 'percentage') {
      return { eligible: true, discount: Math.min(Math.round(subtotal * voucher.value / 100), voucher.maxDiscount ?? subtotal), message: 'Voucher applied.' };
    }
    return { eligible: true, discount: Math.min(voucher.value, subtotal), message: 'Voucher applied.' };
  };

  const appliedVoucherStatus = selectedVoucher ? voucherStatus(selectedVoucher.id) : null;
  const voucherDiscount = appliedVoucherStatus?.eligible ? appliedVoucherStatus.discount : 0;
  const total = Math.max(0, subtotal + shippingFee - voucherDiscount);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const availableVouchers = vouchers.filter((voucher) => collectedVouchers.includes(voucher.id));

  if (done) {
    return (
      <div className="page-shell narrow">
        <div className="empty-state">
          <div className="success-mark">✓</div>
          <h2>Thank you for your order.</h2>
          <p>This is a demo checkout. No payment has been collected and no order has been sent.</p>
          <p className="checkout-confirm-total">Demo total: {formatVnd(total)}</p>
          <Link href="/shop" className="button button-dark">Continue shopping</Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="page-shell">
        <div className="page-intro"><span className="eyebrow">ALMOST YOURS</span><h1>Secure <i>checkout.</i></h1></div>
        <div className="empty-state">
          <h2>Your bag is empty.</h2>
          <p>Add something you love before heading to checkout.</p>
          <Link href="/shop" className="button button-dark">Explore the shop</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="page-intro"><span className="eyebrow">ALMOST YOURS</span><h1>Secure <i>checkout.</i></h1></div>
      <form className="checkout-layout checkout-layout-enhanced" onSubmit={(event) => { event.preventDefault(); setDone(true); }}>
        <div className="form-card checkout-form-card">
          <h2>Shipping information</h2>
          <div className="form-grid">
            <label>Full name<input required placeholder="Full name"/></label>
            <label>Email address<input required type="email" placeholder="Email address"/></label>
            <label>Phone number<input required placeholder="Phone number"/></label>
            <label>City / Province<input required placeholder="City or province"/></label>
            <label className="span-two">Street address<input required placeholder="House number, street name"/></label>
            <label className="span-two">Order notes <textarea placeholder="Optional delivery notes"/></label>
          </div>

          <h2 className="subheading">Shipping method</h2>
          <div className="shipping-method-list">
            <label className={shippingMethod === 'standard' ? 'shipping-method-option selected' : 'shipping-method-option'}>
              <input type="radio" name="shipping" value="standard" checked={shippingMethod === 'standard'} onChange={() => setShippingMethod('standard')}/>
              <span className="shipping-method-icon"><Truck size={18}/></span>
              <span className="shipping-method-copy"><b>Standard delivery</b><small>3–5 business days</small></span>
              <strong>{formatVnd(35000)}</strong>
            </label>
            <label className={shippingMethod === 'express' ? 'shipping-method-option selected' : 'shipping-method-option'}>
              <input type="radio" name="shipping" value="express" checked={shippingMethod === 'express'} onChange={() => setShippingMethod('express')}/>
              <span className="shipping-method-icon"><Truck size={18}/></span>
              <span className="shipping-method-copy"><b>Express delivery</b><small>1–2 business days</small></span>
              <strong>{formatVnd(50000)}</strong>
            </label>
          </div>

          <h2 className="subheading">Your vouchers</h2>
          {availableVouchers.length === 0 ? (
            <div className="checkout-no-voucher">
              <TicketPercent size={18}/>
              <div><b>No vouchers collected yet</b><p>Visit Home to collect an offer and use it here.</p></div>
              <Link href="/#voucher-home">Collect vouchers</Link>
            </div>
          ) : (
            <div className="checkout-voucher-list">
              {availableVouchers.map((voucher) => {
                const status = voucherStatus(voucher.id);
                const applied = selectedVoucherId === voucher.id && status.eligible;
                return (
                  <div className={applied ? 'checkout-voucher-option applied' : 'checkout-voucher-option'} key={voucher.id}>
                    <span className="checkout-voucher-icon"><TicketPercent size={17}/></span>
                    <div className="checkout-voucher-copy">
                      <b>{voucher.code}</b>
                      <span>{voucher.title}</span>
                      <small>{status.message}</small>
                    </div>
                    <button
                      type="button"
                      className={applied ? 'voucher-apply-button applied' : 'voucher-apply-button'}
                      disabled={!status.eligible}
                      onClick={() => setSelectedVoucherId(applied ? '' : voucher.id)}
                    >
                      {applied ? <><Check size={13}/> Applied</> : 'Apply'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <h2 className="subheading">Payment method</h2>
          <label className="radio-line"><input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')}/> Cash on delivery</label>
          <label className="radio-line"><input type="radio" name="payment" checked={paymentMethod === 'bank'} onChange={() => setPaymentMethod('bank')}/> Bank transfer</label>
          <button className="button button-pink" type="submit" disabled={cartLines.some((item) => item.missingPrice)}>Place demo order</button>
          <p className="checkout-demo-note">Demo mode · No real payment processing</p>
        </div>

        <aside className="summary-card checkout-summary-card">
          <h3>Order summary <span>{itemCount} items</span></h3>
          <div className="checkout-line-items">
            {cartLines.map((item) => (
              <div className="checkout-line-item" key={item.productId + item.size}>
                <div>
                  <b>{item.name}</b>
                  <small>Size: {item.size} · Qty: {item.quantity}</small>
                  {item.customDescription && <small>{item.customDescription}</small>}
                </div>
                <strong>{item.missingPrice ? 'Price unavailable' : formatVnd(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>
          {cartLines.some((item) => item.missingPrice) && <p className="checkout-price-warning">A product price is missing. Please contact the shop before placing this demo order.</p>}
          <div className="checkout-totals">
            <div><span>Subtotal</span><strong>{formatVnd(subtotal)}</strong></div>
            <div><span>Shipping ({shippingMethod === 'standard' ? 'Standard' : 'Express'})</span><strong>{formatVnd(shippingFee)}</strong></div>
            {selectedVoucher && (
              <div className="checkout-discount-row">
                <span>{selectedVoucher.code}</span>
                <strong>{voucherDiscount > 0 ? '−' + formatVnd(voucherDiscount) : formatVnd(0)}</strong>
              </div>
            )}
            <div className="checkout-grand-total"><span>Total</span><strong>{formatVnd(total)}</strong></div>
          </div>
          <p className="checkout-secure-note">Your discount and delivery fee are reflected in the total above.</p>
        </aside>
      </form>
    </div>
  );
}
