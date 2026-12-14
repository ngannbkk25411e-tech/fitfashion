'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { ArrowRight, Clock3, LogOut, Package, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatVnd } from '@/lib/vouchers';
import { getAuthRedirectUrl } from '@/lib/auth-redirect';

type OrderLine = {
  product_name: string;
  product_image: string | null;
  size: string;
  color: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

type OrderHistoryItem = {
  id: string;
  order_number: string;
  status: string;
  payment_method: string | null;
  payment_status: string;
  total_amount: number;
  currency: string;
  created_at: string;
  order_items: OrderLine[];
};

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

type AuthMode = 'signin' | 'signup';

const statusLabels: Record<string, string> = {
  pending: 'Pending confirmation',
  confirmed: 'Awaiting pickup',
  processing: 'Out for delivery',
  shipped: 'Out for delivery',
  delivered: 'Delivered successfully',
  cancelled: 'Cancelled',
  refunded: 'Refunded'
};

function displayDate(value: string) {
  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [mode, setMode] = useState<AuthMode>('signin');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [unconfirmedEmail, setUnconfirmedEmail] = useState('');
  const [resendingConfirmation, setResendingConfirmation] = useState(false);
  const [redirectTarget, setRedirectTarget] = useState('/account');
  const [orders, setOrders] = useState<OrderHistoryItem[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [addressMessage, setAddressMessage] = useState('');
  const [addressError, setAddressError] = useState('');
  const [addressSubmitting, setAddressSubmitting] = useState(false);

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    if (queryParams.get('confirmed') === '1') {
      setSuccessMessage('Your email has been confirmed. You can now sign in to your Fitfashion account.');
    }
    const requestedNext = queryParams.get('next');
    if (requestedNext && requestedNext.startsWith('/') && !requestedNext.startsWith('//')) {
      setRedirectTarget(requestedNext);
    }

    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (!error) setUser(data.session?.user ?? null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user || !supabase) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }

    let active = true;
    setOrdersLoading(true);
    setOrdersError('');

    void supabase
      .from('orders')
      .select('id, order_number, status, payment_method, payment_status, total_amount, currency, created_at, order_items(product_name, product_image, size, color, quantity, unit_price, line_total)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setOrdersError('We could not load your order history. Please refresh and try again.');
          setOrders([]);
        } else {
          setOrders((data ?? []) as unknown as OrderHistoryItem[]);
        }
        setOrdersLoading(false);
      });

    return () => { active = false; };
  }, [user?.id]);

  useEffect(() => {
    if (!user || !supabase) {
      setAddresses([]);
      setAddressesLoading(false);
      return;
    }
    let active = true;
    setAddressesLoading(true);
    setAddressError('');
    void supabase
      .from('addresses')
      .select('id, recipient_name, phone, address_line, ward, district, province, is_default')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setAddressError('We could not load your saved addresses. Please refresh and try again.');
          setAddresses([]);
        } else {
          setAddresses((data ?? []) as SavedAddress[]);
        }
        setAddressesLoading(false);
      });
    return () => { active = false; };
  }, [user?.id]);

  const refreshAddresses = async () => {
    if (!supabase || !user) return;
    const { data, error } = await supabase
      .from('addresses')
      .select('id, recipient_name, phone, address_line, ward, district, province, is_default')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) {
      setAddressError('We could not refresh your saved addresses.');
      return;
    }
    setAddresses((data ?? []) as SavedAddress[]);
  };

  const handleAddAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !user) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    setAddressError('');
    setAddressMessage('');
    setAddressSubmitting(true);
    const { error } = await supabase.from('addresses').insert({
      user_id: user.id,
      recipient_name: String(formData.get('recipientName') ?? '').trim(),
      phone: String(formData.get('phone') ?? '').trim(),
      address_line: String(formData.get('addressLine') ?? '').trim(),
      ward: String(formData.get('ward') ?? '').trim() || null,
      district: String(formData.get('district') ?? '').trim() || null,
      province: String(formData.get('province') ?? '').trim(),
      is_default: addresses.length === 0
    });
    if (error) {
      setAddressError('We could not save this address. Please check the details and try again.');
    } else {
      setAddressMessage('Delivery address saved to your account.');
      form.reset();
      await refreshAddresses();
    }
    setAddressSubmitting(false);
  };

  const makeDefaultAddress = async (addressId: string) => {
    if (!supabase || !user) return;
    setAddressError('');
    const clearResult = await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id);
    if (clearResult.error) {
      setAddressError('We could not update your default address.');
      return;
    }
    const setResult = await supabase.from('addresses').update({ is_default: true }).eq('id', addressId).eq('user_id', user.id);
    if (setResult.error) setAddressError('We could not update your default address.');
    else await refreshAddresses();
  };

  const removeAddress = async (addressId: string) => {
    if (!supabase || !user) return;
    const addressToRemove = addresses.find((address) => address.id === addressId);
    const { error } = await supabase.from('addresses').delete().eq('id', addressId).eq('user_id', user.id);
    if (error) {
      setAddressError('We could not remove this address.');
      return;
    }
    const remaining = addresses.filter((address) => address.id !== addressId);
    if (addressToRemove?.is_default && remaining[0]) {
      await supabase.from('addresses').update({ is_default: true }).eq('id', remaining[0].id).eq('user_id', user.id);
    }
    await refreshAddresses();
  };

  const handleAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!supabase) {
      setErrorMessage('The account service is not configured. Please contact Fitfashion support.');
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email') ?? '').trim().toLowerCase();
    const password = String(formData.get('password') ?? '');
    setSubmitting(true);

    try {
      if (mode === 'signup') {
        const fullName = String(formData.get('fullName') ?? '').trim();
        const phone = String(formData.get('phone') ?? '').trim();
        if (password.length < 8) throw new Error('Please use a password with at least 8 characters.');

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, phone },
            emailRedirectTo: getAuthRedirectUrl('/account?confirmed=1')
          }
        });
        if (error) throw error;

        if (data.session) {
          setUser(data.session.user);
          router.replace(redirectTarget);
          router.refresh();
        } else {
          setMode('signin');
          setUnconfirmedEmail(email);
          setSuccessMessage('Your account has been created. Please check your inbox and confirm your email before signing in. The confirmation link will return you to Fitfashion.');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          if (error.message.toLowerCase().includes('email not confirmed')) {
            setUnconfirmedEmail(email);
          }
          throw error;
        }
        setUnconfirmedEmail('');
        setUser(data.user);
        router.replace(redirectTarget);
        router.refresh();
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'We could not complete your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resendConfirmation = async () => {
    if (!supabase || !unconfirmedEmail) return;
    setResendingConfirmation(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: unconfirmedEmail,
        options: {
          emailRedirectTo: getAuthRedirectUrl('/account?confirmed=1')
        }
      });
      if (error) throw error;
      setSuccessMessage('A new confirmation email has been sent. Open the newest email and use its confirmation button to return to Fitfashion.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'We could not resend the confirmation email. Please try again later.');
    } finally {
      setResendingConfirmation(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setOrders([]);
    setMode('signin');
    router.refresh();
  };

  if (authLoading) {
    return <div className="page-shell narrow"><div className="account-loading">Loading your account…</div></div>;
  }

  if (!user) {
    return (
      <div className="page-shell narrow account-page">
        <div className="page-intro">
          <span className="eyebrow">WELCOME TO FITFASHION</span>
          <h1>Your style, <i>your space.</i></h1>
          <p>Sign in or create an account to manage your orders, find your Order IDs, and keep your Fitfashion journey together.</p>
        </div>

        <div className="account-auth-card">
          <div className="account-auth-tabs" role="tablist" aria-label="Account access">
            <button type="button" role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'active' : ''} onClick={() => { setMode('signin'); setErrorMessage(''); setSuccessMessage(''); }}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setErrorMessage(''); setSuccessMessage(''); }}>Create account</button>
          </div>

          <div className="account-auth-body">
            <div className="account-auth-heading">
              <span className="account-auth-mark">✿</span>
              <h2>{mode === 'signin' ? 'Welcome back' : 'Join Fitfashion'}</h2>
              <p>{mode === 'signin' ? 'Sign in to view your profile and order history.' : 'Create an account to make your next purchase.'}</p>
            </div>

            <form className="stack-form account-form" onSubmit={handleAuth}>
              {mode === 'signup' && (
                <>
                  <label>Full name<input name="fullName" type="text" placeholder="Your full name" autoComplete="name" required /></label>
                  <label>Phone number<input name="phone" type="tel" placeholder="Your phone number" autoComplete="tel" /></label>
                </>
              )}
              <label>Email address<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label>
              <label>Password<input name="password" type="password" placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={mode === 'signup' ? 8 : 1} required /></label>

              {mode === 'signin' && <div className="account-forgot-row"><Link href="/forgot-password">Forgot password?</Link></div>}

              {errorMessage && <p className="account-form-error" role="alert">{errorMessage}</p>}
              {successMessage && <p className="account-form-success" role="status">{successMessage}</p>}
              {unconfirmedEmail && mode === 'signin' && (
                <button type="button" className="account-resend-confirmation" onClick={resendConfirmation} disabled={resendingConfirmation}>
                  {resendingConfirmation ? 'Sending confirmation email…' : 'Resend confirmation email'}
                </button>
              )}

              <button className="button button-dark full" type="submit" disabled={submitting}>
                {submitting ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
              </button>
            </form>

            <p className="account-terms-note"><ShieldCheck size={14}/> Your account and order information are protected.</p>
          </div>
        </div>

        <p className="center muted">Need help? <Link href="/policies">Visit our support centre</Link></p>
      </div>
    );
  }

  const fullName = typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '';
  const phone = typeof user.user_metadata?.phone === 'string' ? user.user_metadata.phone : '';

  return (
    <div className="page-shell account-page">
      <div className="account-profile-header">
        <div className="account-profile-heading-copy">
          <span className="eyebrow">YOUR FITFASHION ACCOUNT</span>
          <h1>My <i>Profile.</i></h1>
          <p>Manage your account and find every order you have placed.</p>
        </div>
        <button type="button" className="button button-outline account-signout" onClick={handleSignOut}><LogOut size={15}/> Sign out</button>
      </div>

      <section className="account-profile-card">
        <div className="account-avatar">{(fullName || user.email || 'F').trim().charAt(0).toUpperCase()}</div>
        <div className="account-profile-details">
          <h2>{fullName || 'Fitfashion customer'}</h2>
          <p>{user.email}</p>
          {phone && <p>{phone}</p>}
          <small>Member since {new Date(user.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</small>
        </div>
        <span className="account-verified"><ShieldCheck size={15}/> Account active</span>
      </section>

      <section className="account-address-section">
        <div className="account-section-heading">
          <div>
            <span className="eyebrow">DELIVERY DETAILS</span>
            <h2>Saved <i>addresses.</i></h2>
          </div>
          <span className="account-order-count">{addresses.length} {addresses.length === 1 ? 'address' : 'addresses'}</span>
        </div>
        <p className="account-address-intro">Save multiple recipient names, phone numbers and delivery addresses for faster checkout. Addresses are private to your account.</p>
        {addressesLoading ? (
          <div className="account-empty-orders"><Clock3 size={22}/><p>Loading your saved addresses…</p></div>
        ) : addresses.length === 0 ? (
          <div className="account-empty-orders"><p>You have not saved a delivery address yet. Your address will also be saved automatically after an order.</p></div>
        ) : (
          <div className="account-address-list">
            {addresses.map((address) => (
              <article className="account-address-card" key={address.id}>
                <div className="account-address-copy">
                  <div className="account-address-title">
                    <strong>{address.recipient_name}</strong>
                    {address.is_default && <span className="account-verified">Default address</span>}
                  </div>
                  <p>{address.phone}</p>
                  <p>{[address.address_line, address.ward, address.district, address.province].filter(Boolean).join(', ')}</p>
                </div>
                <div className="account-address-actions">
                  {!address.is_default && <button type="button" className="button button-outline" onClick={() => void makeDefaultAddress(address.id)}>Set as default</button>}
                  <button type="button" className="account-address-remove" onClick={() => void removeAddress(address.id)}>Remove</button>
                </div>
              </article>
            ))}
          </div>
        )}
        <form className="account-address-form" onSubmit={handleAddAddress}>
          <h3>Add a delivery address</h3>
          <div className="form-grid">
            <label>Recipient name<input name="recipientName" required maxLength={150} placeholder="Full name"/></label>
            <label>Phone number<input name="phone" required type="tel" maxLength={30} placeholder="Phone number"/></label>
            <label className="span-two">Street address<input name="addressLine" required maxLength={500} placeholder="House number and street"/></label>
            <label>Ward / Commune<input name="ward" placeholder="Ward or commune"/></label>
            <label>District<input name="district" placeholder="District"/></label>
            <label className="span-two">City / Province<input name="province" required placeholder="City or province"/></label>
          </div>
          {addressError && <p className="account-form-error" role="alert">{addressError}</p>}
          {addressMessage && <p className="account-form-success" role="status">{addressMessage}</p>}
          <button className="button button-pink" type="submit" disabled={addressSubmitting}>{addressSubmitting ? 'Saving…' : 'Save address'}</button>
        </form>
      </section>

      <section className="account-orders-section">
        <div className="account-section-heading">
          <div className="account-orders-heading-copy">
            <span className="eyebrow">YOUR PURCHASES</span>
            <h2>Order <i>history.</i></h2>
          </div>
          <span className="account-order-count">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span>
        </div>

        {ordersLoading ? (
          <div className="account-empty-orders"><Clock3 size={22}/><p>Loading your order history…</p></div>
        ) : ordersError ? (
          <div className="account-empty-orders account-orders-error">{ordersError}</div>
        ) : orders.length === 0 ? (
          <div className="account-empty-orders">
            <Package size={25}/>
            <h3>No orders yet</h3>
            <p>Your completed checkouts will appear here, along with their Order IDs and delivery status.</p>
            <Link href="/shop" className="button button-dark">Explore the shop <ArrowRight size={15}/></Link>
          </div>
        ) : (
          <div className="account-order-list">
            {orders.map((order) => (
              <article className="account-order-card" key={order.id}>
                <div className="account-order-card-top">
                  <div>
                    <span className="account-order-overline">ORDER ID</span>
                    <strong className="account-order-id">{order.order_number}</strong>
                    <small>{displayDate(order.created_at)}</small>
                  </div>
                  <span className={'account-order-status status-' + order.status}>{statusLabels[order.status] ?? order.status}</span>
                </div>

                <div className="account-order-lines">
                  {(order.order_items ?? []).map((item, index) => (
                    <div className="account-order-line" key={order.id + '-' + index}>
                      <span>{item.product_name}</span>
                      <small>Size {item.size} · Qty {item.quantity}</small>
                      <strong>{formatVnd(Number(item.line_total))}</strong>
                    </div>
                  ))}
                </div>

                <div className="account-order-card-bottom">
                  <div>
                    <small>{order.payment_method === 'bank_transfer' ? 'Bank transfer' : 'Cash on delivery'} · {order.payment_status === 'pending' ? 'Payment pending' : order.payment_status === 'paid' ? 'Paid' : 'Unpaid'}</small>
                    <strong>Total: {formatVnd(Number(order.total_amount))}</strong>
                  </div>
                  <Link href={'/track-order?orderId=' + encodeURIComponent(order.order_number)} className="account-track-link">Track order <ArrowRight size={14}/></Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
