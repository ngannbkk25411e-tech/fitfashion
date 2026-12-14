'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, TicketPercent } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/components/store-provider';
import { vouchers } from '@/lib/vouchers';

export function VoucherCollection() {
  const { collectedVouchers, collectVoucher } = useStore();
  const router = useRouter();
  const [feedback, setFeedback] = useState('');

  const handleCollect = async (voucherId: string) => {
    setFeedback('');
    if (!supabase) {
      setFeedback('Account services are currently unavailable. Please try again later.');
      return;
    }
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      router.push('/account?next=%2F%23voucher-home');
      return;
    }
    try {
      await collectVoucher(voucherId);
      setFeedback('Voucher saved to your account.');
    } catch {
      setFeedback('We could not save this voucher. Please try again.');
    }
  };

  return (
    <section className="voucher-home-section" aria-labelledby="voucher-home-heading" id="voucher-home">
      <div className="voucher-home-inner">
        <div className="voucher-home-heading">
          <span className="eyebrow">A LITTLE SOMETHING FOR YOU</span>
          <h2 id="voucher-home-heading">Collect your <i>offers.</i></h2>
          <p>Sign in to collect offers and apply them at checkout.</p>
          {feedback && <p className="account-form-success" role="status">{feedback}</p>}
        </div>
        <div className="voucher-home-grid">
          {vouchers.map((voucher) => {
            const collected = collectedVouchers.includes(voucher.id);
            return (
              <article className="voucher-home-card" key={voucher.id}>
                <div className="voucher-home-card-top">
                  <span className="voucher-ticket-icon"><TicketPercent size={18}/></span>
                  <span className="voucher-home-kicker">FITFASHION REWARD</span>
                </div>
                <h3>{voucher.title}</h3>
                <p>{voucher.description}</p>
                <div className="voucher-home-card-bottom">
                  <code>{voucher.code}</code>
                  <button
                    type="button"
                    className={collected ? 'voucher-collect-button collected' : 'voucher-collect-button'}
                    onClick={() => void handleCollect(voucher.id)}
                    disabled={collected}
                  >
                    {collected ? <><Check size={13}/> Collected</> : 'Collect'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
