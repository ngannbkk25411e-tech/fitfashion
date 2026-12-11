import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-layout">
        <section className="footer-column" aria-labelledby="footer-explore">
          <h4 id="footer-explore">Explore</h4>
          <Link href="/shop">All styles</Link>
          <Link href="/shop?category=women">Women</Link>
          <Link href="/shop?category=men">Men</Link>
          <Link href="/shop?category=girls">Girls</Link>
          <Link href="/shop?category=boys">Boys</Link>
          <Link href="/virtual-try-on">Virtual Try-On</Link>
          <span className="footer-upcoming-item">Customization</span>
        </section>

        <section className="footer-column" aria-labelledby="footer-help">
          <h4 id="footer-help">Here to help</h4>
          <Link href="/policies">Contact &amp; support</Link>
          <Link href="/about">Our story</Link>
          <Link href="/policies">FAQ &amp; Help Center</Link>
          <Link href="/policies#shipping">Shipping Policy</Link>
          <Link href="/policies#returns">Returns &amp; Exchanges</Link>
          <Link href="/track-order">Track an order</Link>
        </section>

        <section className="footer-column footer-contact" aria-labelledby="footer-contact">
          <h4 id="footer-contact">Contact Fitfashion ♡</h4>
          <p>Questions about finding your fit, virtual try-on, or your order?</p>
          <p>We’re here to make your shopping experience feel easy and personal.</p>
          <Link className="footer-contact-link" href="/policies">Visit our support centre <span aria-hidden="true">→</span></Link>
        </section>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Fitfashion. All rights reserved.</span>
        <span>Find Your Fit · Meet Your Style</span>
      </div>
    </footer>
  );
}
