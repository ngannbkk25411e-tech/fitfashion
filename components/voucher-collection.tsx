'use client';

import { Check, TicketPercent } from 'lucide-react';
import { useStore } from '@/components/store-provider';
import { vouchers } from '@/lib/vouchers';

export function VoucherCollection() {
  const { collectedVouchers, collectVoucher } = useStore();

  return (
    <section className="voucher-home-section" aria-labelledby="voucher-home-heading" id="voucher-home">
      <div className="voucher-home-inner">
        <div className="voucher-home-heading">
          <span className="eyebrow">A LITTLE SOMETHING FOR YOU</span>
          <h2 id="voucher-home-heading">Collect your <i>offers.</i></h2>
          <p>Save a voucher now and apply it at checkout.</p>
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
                    onClick={() => collectVoucher(voucher.id)}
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
