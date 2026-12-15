'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { ShoppingBag, UserRound, Heart, Menu, X } from 'lucide-react';
import { useStore } from '@/components/store-provider';
import { useLocale } from '@/components/locale-provider';

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { cartCount, wishlistCount } = useStore();
  const { locale, setLocale } = useLocale();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Fitfashion home">
          <Image src="/products/Analysis%20output%201.png?v=flower-lineart-1" alt="Fitfashion — Find Your Fit · Meet Your Style" width={312} height={89} priority className="brand-logo"/>
        </Link>
        <nav className={open ? 'main-nav nav-open' : 'main-nav'}>
          <Link href="/">Home</Link>
          <Link href="/about">Our Story</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/customize">Customize</Link>
          <Link href="/virtual-try-on">Virtual Try-On</Link>
          <Link href="/faq">Support</Link>
          <Link href="/community">Community</Link>
        </nav>
        <div className="header-actions">
          <select
            className="header-language-select"
            aria-label="Website language"
            value={locale}
            onChange={(event) => setLocale(event.target.value === 'vi' ? 'vi' : 'en')}
          >
            <option value="en">English</option>
            <option value="vi">Tiếng Việt</option>
          </select>
          <Link href="/wishlist" className="header-action-link" aria-label={`Wishlist, ${wishlistCount} items`}>
            <Heart size={24}/>
            {wishlistCount > 0 && <span className="header-count-badge" aria-hidden="true">{wishlistCount > 99 ? '99+' : wishlistCount}</span>}
          </Link>
          <Link href="/cart" className="header-action-link" aria-label={`Shopping bag, ${cartCount} items`}>
            <ShoppingBag size={24}/>
            {cartCount > 0 && <span className="header-count-badge" aria-hidden="true">{cartCount > 99 ? '99+' : cartCount}</span>}
          </Link>
          <Link href="/account" className="header-action-link" aria-label="My account"><UserRound size={24}/></Link>
        </div>
        <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X/> : <Menu/>}
        </button>
      </div>
    </header>
  );
}
