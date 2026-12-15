'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, TicketPercent, Truck } from 'lucide-react';
import type { Product } from '@/lib/products';
import { useStore } from '@/components/store-provider';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { formatVnd, vouchers } from '@/lib/vouchers';
import bankTransferQr from '@/lib/qr_code.png';

type SavedAddress = {
  id: string;
  recipient_name: string;
  phone: string;
  address_line: string;
  ward: string | null;
  district: string | null;
  province: string;
  is_default: boolean;
};

type ShippingMethod = 'standard' | 'express';
type PaymentMethod = 'cod' | 'bank_transfer';

type PlacedOrder = {
  orderId: string;
  orderNumber: string;
  status: string;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shippingFee: number;
  discountTotal: number;
  totalAmount: number;
};

export default function CheckoutClient({ products }: { products: Product[] }) {
  const { cart, selectedCartKeys, collectedVouchers, removeCartItems } = useStore();
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const checkoutFormRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setCurrentUser(session?.user ?? null);
      setAuthLoading(false);
    });
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setCurrentUser(data.session?.user ?? null);
      setAuthLoading(false);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !currentUser) {
      setSavedAddresses([]);
      setSelectedAddressId('');
      return;
    }
    let active = true;
    void supabase
      .from('addresses')
      .select('id, recipient_name, phone, address_line, ward, district, province, is_default')
      .eq('user_id', currentUser.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (active) setSavedAddresses((data ?? []) as SavedAddress[]);
      });
    return () => { active = false; };
  }, [currentUser?.id]);

  const applySavedAddress = (addressId: string) => {
    setSelectedAddressId(addressId);
    const address = savedAddresses.find((item) => item.id === addressId);
    const form = checkoutFormRef.current;
    if (!form) return;
    const values: Record<string, string> = {
      fullName: address?.recipient_name ?? '',
      phone: address?.phone ?? '',
      address: address?.address_line ?? '',
      ward: address?.ward ?? '',
      district: address?.district ?? '',
      province: address?.province ?? ''
    };
    Object.entries(values).forEach(([name, value]) => {
      const field = form.elements.namedItem(name);
      if (field instanceof HTMLInputElement) field.value = value;
    });
  };

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('standard');
  const [selectedVoucherId, setSelectedVoucherId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState(false);

  const cartLines = useMemo(() => cart.filter((item) => selectedCartKeys === null || selectedCartKeys.includes(item.productId + '::' + item.size)).map((item) => {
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
      product,
      name: item.displayName ?? product?.name ?? item.productId,
      price,
      color: item.customization?.baseColor ?? product?.colors?.[0] ?? '',
      customDescription,
      missingPrice: !item.customization && item.unitPrice == null && product?.price == null
    };
  }), [cart, products, selectedCartKeys]);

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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Capture the form and its values before the first await.
    // React's event.currentTarget is only valid during the synchronous handler.
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    setOrderError('');
    setSubmitting(true);

    try {
      if (!supabase) {
        throw new Error('Checkout is not connected to the order database. Please try again later.');
      }
      const { data: { session } } = await supabase.auth.getSession();

      const orderItems = cartLines.map((item) => ({
        productId: item.customization ? null : item.productId,
        size: item.size,
        quantity: item.quantity,
        color: item.color,
        isCustom: Boolean(item.customization),
        customType: item.customization?.modelType
      }));

      const { data, error } = await supabase.functions.invoke('order-api', {
        body: {
          action: 'create-order',
          payload: {
            p_recipient_name: String(formData.get('fullName') ?? ''),
            p_recipient_email: String(formData.get('email') ?? ''),
            p_recipient_phone: String(formData.get('phone') ?? ''),
            p_shipping_address: String(formData.get('address') ?? ''),
            p_shipping_ward: String(formData.get('ward') ?? ''),
            p_shipping_district: String(formData.get('district') ?? ''),
            p_shipping_province: String(formData.get('province') ?? ''),
            p_shipping_method: shippingMethod,
            p_payment_method: paymentMethod,
            p_customer_note: String(formData.get('customerNote') ?? ''),
            p_voucher_code: session?.user ? selectedVoucher?.code ?? null : null,
            p_items: orderItems
          }
        }
      });

      if (error) throw error;
      const order = data?.order as PlacedOrder | null;
      if (!order?.orderNumber) {
        throw new Error('The order was not returned by the server. Please contact support before trying again.');
      }

      if (session?.user) {
        const addressValues = {
          user_id: session.user.id,
          recipient_name: String(formData.get('fullName') ?? '').trim(),
          phone: String(formData.get('phone') ?? '').trim(),
          address_line: String(formData.get('address') ?? '').trim(),
          ward: String(formData.get('ward') ?? '').trim() || null,
          district: String(formData.get('district') ?? '').trim() || null,
          province: String(formData.get('province') ?? '').trim()
        };
        try {
          let duplicateQuery = supabase
            .from('addresses')
            .select('id')
            .eq('user_id', session.user.id)
            .eq('recipient_name', addressValues.recipient_name)
            .eq('phone', addressValues.phone)
            .eq('address_line', addressValues.address_line)
            .eq('province', addressValues.province);
          duplicateQuery = addressValues.ward
            ? duplicateQuery.eq('ward', addressValues.ward)
            : duplicateQuery.is('ward', null);
          duplicateQuery = addressValues.district
            ? duplicateQuery.eq('district', addressValues.district)
            : duplicateQuery.is('district', null);
          const { data: duplicate } = await duplicateQuery.limit(1).maybeSingle();
          if (!duplicate) {
            const { data: firstAddress } = await supabase
              .from('addresses')
              .select('id')
              .eq('user_id', session.user.id)
              .limit(1)
              .maybeSingle();
            const { error: addressSaveError } = await supabase.from('addresses').insert({
              ...addressValues,
              is_default: !firstAddress
            });
            if (addressSaveError) console.warn('Could not save this delivery address:', addressSaveError);
          }
        } catch (addressError) {
          console.warn('Order placed, but the delivery address could not be saved:', addressError);
        }
      }

      setPlacedOrder(order);
      removeCartItems(cartLines.map((item) => ({ productId: item.productId, size: item.size })));
    } catch (error) {
      let message = error instanceof Error ? error.message : 'We could not place your order. Please try again.';
      if (error && typeof error === 'object' && 'context' in error) {
        const context = (error as { context?: unknown }).context;
        if (context instanceof Response) {
          const responseBody = await context.clone().json().catch(() => null) as { error?: string } | null;
          if (responseBody?.error) message = responseBody.error;
        }
      }
      if (message.includes('INSUFFICIENT_STOCK')) {
        setOrderError('One or more selected sizes no longer have enough stock. Please return to your bag and adjust the quantity or choose another size.');
      } else if (message.includes('ITEM_NOT_AVAILABLE')) {
        setOrderError('One of the selected sizes is no longer available. Please review your bag and choose another size.');
      } else if (message.includes('VOUCHER_NOT_ELIGIBLE') || message.includes('INVALID_VOUCHER') || message.includes('VOUCHER_NOT_COLLECTED') || message.includes('GUEST_VOUCHER_NOT_ALLOWED')) {
        setOrderError('The selected voucher is no longer eligible for this order. Please remove it and try again.');
      } else if (message.includes('PRICE_UNAVAILABLE')) {
        setOrderError('A product price is currently unavailable. Please contact Fitfashion for assistance.');
      } else {
        setOrderError(message.replace(/^.*\b(error|exception)\b:?\s*/i, '') || 'We could not place your order. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const copyOrderId = async () => {
    if (!placedOrder) return;
    try {
      await navigator.clipboard.writeText(placedOrder.orderNumber);
      setCopiedOrderId(true);
    } catch {
      setCopiedOrderId(false);
    }
  };

  if (authLoading) {
    return <div className="page-shell"><div className="empty-state"><h2>Checking your account…</h2><p>Please wait while we verify your sign-in status.</p></div></div>;
  }

  if (placedOrder) {
    return (
      <div className="page-shell narrow checkout-success-page">
        <div className="order-success-card">
          <div className="success-mark"><Check size={25}/></div>
          <span className="eyebrow">ORDER RECEIVED</span>
          <h1>Thank you for your <i>order.</i></h1>
          <p>Your order has been created successfully. Save your Order ID to check delivery progress at any time.</p>

          <div className="order-id-panel">
            <span>YOUR ORDER ID</span>
            <strong>{placedOrder.orderNumber}</strong>
            <button type="button" className="order-copy-button" onClick={copyOrderId}>
              <Copy size={14}/> {copiedOrderId ? 'Copied' : 'Copy Order ID'}
            </button>
          </div>

          <div className="order-confirm-total">
            <span>Order total</span>
            <strong>{formatVnd(Number(placedOrder.totalAmount))}</strong>
          </div>

          {placedOrder.paymentMethod === 'bank_transfer' && (
            <section className="bank-transfer-panel">
              <h2>Complete your bank transfer</h2>
              <p>Scan the QR code with your banking app. Check the beneficiary details in your banking app before confirming the transfer.</p>
              <Image src={bankTransferQr} alt="Fitfashion bank transfer QR code" width={280} height={280} className="bank-transfer-qr"/>
              <a className="button button-outline bank-qr-download" href={bankTransferQr.src} download="Fitfashion-bank-transfer-QR.png">
                Download QR code
              </a>
              <div className="bank-transfer-reference">
                <span>Transfer description / content</span>
                <strong>{placedOrder.orderNumber}</strong>
                <small>Please include this exact Order ID in your transfer description so the payment can be matched to your order.</small>
              </div>
              <p className="bank-transfer-amount">Transfer amount: <strong>{formatVnd(Number(placedOrder.totalAmount))}</strong></p>
            </section>
          )}

          <div className="order-success-actions">
            <Link href={'/track-order?orderId=' + encodeURIComponent(placedOrder.orderNumber)} className="button button-pink">Track this order</Link>
            {currentUser
              ? <Link href="/account" className="button button-outline">View my account</Link>
              : <Link href="/account" className="button button-outline">Create an account</Link>}
            <Link href="/shop" className="button button-outline">Continue shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0 || cartLines.length === 0) {
    return (
      <div className="page-shell">
        <div className="page-intro"><span className="eyebrow">ALMOST YOURS</span><h1>Secure <i>checkout.</i></h1></div>
        <div className="empty-state">
          <h2>{cart.length === 0 ? 'Your bag is empty.' : 'No products selected.'}</h2>
          <p>{cart.length === 0 ? 'Add something you love before heading to checkout.' : 'Return to your bag and select the products you want to purchase.'}</p>
          <Link href="/shop" className="button button-dark">Explore the shop</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="page-intro"><span className="eyebrow">ALMOST YOURS</span><h1>Secure <i>checkout.</i></h1></div>
      <form ref={checkoutFormRef} className="checkout-layout checkout-layout-enhanced" onSubmit={handleSubmit}>
        <div className="form-card checkout-form-card">
          <h2>Shipping information</h2>
          {currentUser && savedAddresses.length > 0 && (
            <label className="checkout-saved-address-label">
              Use a saved address
              <select value={selectedAddressId} onChange={(event) => applySavedAddress(event.target.value)}>
                <option value="">Enter a new address</option>
                {savedAddresses.map((address) => (
                  <option key={address.id} value={address.id}>
                    {address.recipient_name} · {address.address_line}, {address.province}{address.is_default ? ' (Default)' : ''}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="form-grid">
            <label>Full name<input name="fullName" required placeholder="Full name" autoComplete="name" defaultValue={typeof currentUser?.user_metadata?.full_name === 'string' ? currentUser.user_metadata.full_name : ''}/></label>
            <label>Email address<input name="email" required type="email" placeholder="Email address" autoComplete="email" defaultValue={currentUser?.email ?? ''}/></label>
            <label>Phone number<input name="phone" required placeholder="Phone number" autoComplete="tel" defaultValue={typeof currentUser?.user_metadata?.phone === 'string' ? currentUser.user_metadata.phone : ''}/></label>
            <label>City / Province<input name="province" required placeholder="City or province" autoComplete="address-level1"/></label>
            <label>District<input name="district" placeholder="District" autoComplete="address-level2"/></label>
            <label>Ward / Commune<input name="ward" placeholder="Ward or commune"/></label>
            <label className="span-two">Street address<input name="address" required placeholder="House number, street name" autoComplete="street-address"/></label>
            <label className="span-two">Order notes <textarea name="customerNote" placeholder="Optional delivery notes"/></label>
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
          {!currentUser ? (
            <div className="checkout-no-voucher">
              <TicketPercent size={18}/>
              <div><b>Vouchers are available to members</b><p>Sign in or create an account to collect and apply vouchers.</p></div>
              <Link href="/account?next=%2Fcheckout">Sign in / Create account</Link>
            </div>
          ) : availableVouchers.length === 0 ? (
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
          <label className="radio-line">
            <input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')}/>
            Cash on delivery
          </label>
          <label className="radio-line">
            <input type="radio" name="payment" checked={paymentMethod === 'bank_transfer'} onChange={() => setPaymentMethod('bank_transfer')}/>
            Bank transfer
          </label>

          {orderError && <p className="checkout-order-error" role="alert">{orderError}</p>}
          <button className="button button-pink checkout-place-order" type="submit" disabled={submitting || cartLines.some((item) => item.missingPrice)}>
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
          <p className="checkout-demo-note">Your order and stock quantities are recorded securely when you place the order.</p>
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
          {cartLines.some((item) => item.missingPrice) && <p className="checkout-price-warning">A product price is missing. Please contact the shop before placing the order.</p>}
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
          <p className="checkout-secure-note">The final amount is recalculated by the order system before the order is saved.</p>
        </aside>
      </form>
    </div>
  );
}
