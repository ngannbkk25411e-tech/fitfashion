'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Search, ShoppingBag, UserRound, Heart, Menu, X } from 'lucide-react';
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  return <header className="site-header"><div className="header-inner">
    <Link href="/" className="brand"><span className="brand-mark">✿</span><span><b>Fitfashion</b><small>Find Your Fit · Meet Your Style</small></span></Link>
    <nav className={open ? 'main-nav nav-open' : 'main-nav'}>
      <Link href="/">Home</Link><Link href="/about">Our Story</Link><Link href="/shop">Shop</Link><Link href="/virtual-try-on">Virtual Try-On</Link><Link href="/policies">Support</Link>
    </nav>
    <form className="search-box" action="/shop"><input name="q" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search for styles..."/><button aria-label="Search"><Search size={16}/></button></form>
    <div className="header-actions"><Link href="/wishlist" aria-label="Wishlist"><Heart size={19}/></Link><Link href="/cart" aria-label="Shopping bag"><ShoppingBag size={19}/></Link><Link href="/account" aria-label="My account"><UserRound size={19}/></Link></div>
    <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button>
  </div></header>;
}
