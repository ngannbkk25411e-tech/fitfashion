'use client';

import Link from 'next/link';

export default function CustomizeError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="page-shell narrow" role="alert">
      <div className="empty-state">
        <div className="empty-icon">✦</div>
        <span className="eyebrow">FITFASHION CUSTOMIZE STUDIO</span>
        <h2>The design studio hit a snag.</h2>
        <p>
          The rest of Fitfashion is still available. Try loading the studio again,
          or return to the shop while we recover the preview.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="button button-dark" onClick={reset}>
            Try again
          </button>
          <Link href="/shop" className="button button-outline">
            Back to shop
          </Link>
        </div>
        {process.env.NODE_ENV === 'development' && (
          <p className="muted" style={{ marginTop: 18 }}>{error.message}</p>
        )}
      </div>
    </section>
  );
}
