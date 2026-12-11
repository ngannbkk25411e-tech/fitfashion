'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Circle, PackageCheck, Search, Truck } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type TrackedOrder = {
  order_number: string;
  status: string;
  payment_status: string;
  created_at: string;
};

const stages = [
  { key: 'pending', label: 'Pending confirmation', description: 'Fitfashion has received your order.', icon: Circle },
  { key: 'confirmed', label: 'Awaiting pickup', description: 'Your order is confirmed and waiting for pickup.', icon: PackageCheck },
  { key: 'shipping', label: 'Out for delivery', description: 'Your package is on its way to you.', icon: Truck },
  { key: 'delivered', label: 'Delivered successfully', description: 'Your order has been delivered successfully.', icon: Check }
];

function getStageIndex(status: string) {
  if (status === 'confirmed') return 1;
  if (status === 'processing' || status === 'shipped') return 2;
  if (status === 'delivered') return 3;
  return 0;
}

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const queryOrderId = new URLSearchParams(window.location.search).get('orderId');
    if (queryOrderId) setOrderId(queryOrderId);
  }, []);

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedOrderId = orderId.trim().toUpperCase();
    if (!normalizedOrderId) {
      setErrorMessage('Please enter your Order ID.');
      return;
    }
    if (!supabase) {
      setErrorMessage('Order tracking is temporarily unavailable. Please try again later.');
      return;
    }

    setLoading(true);
    setSearched(false);
    setErrorMessage('');
    setOrder(null);

    try {
      const { data, error } = await supabase.functions.invoke('order-api', {
        body: {
          action: 'track-order',
          orderNumber: normalizedOrderId
        }
      });
      if (error) throw error;
      const records = Array.isArray(data?.orders) ? data.orders as TrackedOrder[] : [];
      setOrder(records[0] ?? null);
      setSearched(true);
      if (!records.length) setErrorMessage('We could not find an order with that ID. Please check it and try again.');
    } catch {
      setErrorMessage('We could not retrieve this order right now. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  const stageIndex = order ? getStageIndex(order.status) : -1;
  const isCancelled = order?.status === 'cancelled' || order?.status === 'refunded';

  return (
    <main className="page-shell narrow order-tracking-page">
      <div className="page-intro">
        <span className="eyebrow">FITFASHION ORDER CARE</span>
        <h1>Track your <i>order.</i></h1>
        <p>Enter the Order ID from your confirmation screen to check the latest delivery status.</p>
      </div>

      <section className="tracking-search-card">
        <form onSubmit={handleSearch} className="tracking-search-form">
          <label htmlFor="order-id-input">Order ID</label>
          <div className="tracking-search-control">
            <input
              id="order-id-input"
              value={orderId}
              onChange={(event) => setOrderId(event.target.value.toUpperCase())}
              placeholder="e.g. FF-20261211-ABC123DEF456"
              autoComplete="off"
              required
            />
            <button className="button button-pink" type="submit" disabled={loading}>
              <Search size={16}/> {loading ? 'Searching…' : 'Track order'}
            </button>
          </div>
          <small>Your Order ID is shown after a successful checkout.</small>
        </form>
        {errorMessage && <p className="tracking-error" role="alert">{errorMessage}</p>}
      </section>

      {order && (
        <section className="tracking-result-card" aria-live="polite">
          <div className="tracking-result-heading">
            <div>
              <span className="eyebrow">ORDER STATUS</span>
              <h2>{order.order_number}</h2>
            </div>
            <span className="tracking-status-chip">{isCancelled ? (order.status === 'cancelled' ? 'Cancelled' : 'Refunded') : stages[stageIndex].label}</span>
          </div>

          {isCancelled ? (
            <p className="tracking-cancelled-note">This order is currently marked as {order.status}. Please contact Fitfashion support for further assistance.</p>
          ) : (
            <div className="tracking-timeline">
              {stages.map((stage, index) => {
                const Icon = stage.icon;
                const completed = index <= stageIndex;
                const current = index === stageIndex;
                return (
                  <div className={'tracking-stage' + (completed ? ' completed' : '') + (current ? ' current' : '')} key={stage.key}>
                    <div className="tracking-stage-marker"><Icon size={17}/></div>
                    <div className="tracking-stage-copy">
                      <strong>{stage.label}</strong>
                      <span>{stage.description}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="tracking-order-meta">
            <span>Placed on</span>
            <strong>{new Date(order.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</strong>
          </div>
          {order.payment_status === 'pending' && (
            <p className="tracking-payment-note">Payment is awaiting confirmation. Your delivery status will be updated as the order is processed.</p>
          )}
        </section>
      )}

      <div className="tracking-help-note">
        <p>Need help with your order?</p>
        <Link href="/policies#complaints">Visit Support &amp; Policies</Link>
      </div>
    </main>
  );
}
