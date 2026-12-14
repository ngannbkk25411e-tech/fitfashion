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
          <Link href="/customize">Customize</Link>
          <Link href="/virtual-try-on">Virtual Try-On</Link>
        </section>
        <section className="footer-column" aria-labelledby="footer-help">
          <h4 id="footer-help">Here to help</h4>
          <Link href="/policies">Support &amp; Policies</Link>
          <Link href="/about">Our story</Link>
          <Link href="/track-order">Track an order</Link>
        </section>
        <section className="footer-column footer-contact" aria-labelledby="footer-contact">
          <h4 id="footer-contact">Contact Fitfashion ♡</h4>
          <a href="mailto:fitfashion.cskh@gmail.com">Email: fitfashion.cskh@gmail.com</a>
          <a href="tel:+84985144746">Phone: 0985144746</a>
          <p>Address: 818/19 Xô Viết Nghệ Tĩnh Street, Thạnh Mỹ Tây Ward, Ho Chi Minh City, Vietnam.</p>
          <a href="https://www.facebook.com/profile.php?id=61596953169443" target="_blank" rel="noopener noreferrer">
            Fanpage: https://www.facebook.com/profile.php?id=61596953169443
          </a>
          <Link href="/faq">FAQ</Link>
        </section>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Fitfashion. All rights reserved.</span>
        <span>Find Your Fit · Meet Your Style</span>
      </div>
    </footer>
  );
}
