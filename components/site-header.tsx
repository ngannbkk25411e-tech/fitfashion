'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { ShoppingBag, UserRound, Heart, Menu, X } from 'lucide-react';
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return <header className="site-header"><div className="header-inner">
    <Link href="/" className="brand" aria-label="Fitfashion home"><Image src="/products/Analysis%20output%201.png?v=flower-lineart-1" alt="Fitfashion — Find Your Fit · Meet Your Style" width={312} height={89} priority className="brand-logo"/></Link>
    <nav className={open ? 'main-nav nav-open' : 'main-nav'}>
      <Link href="/">Home</Link><Link href="/about">Our Story</Link><Link href="/shop">Shop</Link><Link href="/virtual-try-on">Virtual Try-On</Link><Link href="/policies">Support</Link>
    </nav>
    <div className="header-actions"><Link href="/wishlist" aria-label="Wishlist"><Heart size={19}/></Link><Link href="/cart" aria-label="Shopping bag"><ShoppingBag size={19}/></Link><Link href="/account" aria-label="My account"><UserRound size={19}/></Link></div>
    <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button>
  </div></header>;
}
