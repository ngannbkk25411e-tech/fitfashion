'use client';
import Link from 'next/link';
import { useStore } from '@/components/store-provider';
import { products } from '@/lib/products';
import { ProductCard } from '@/components/product-card';
export default function Wishlist(){
  const {wishlist}=useStore();
  const saved=products.filter(product=>wishlist.includes(product.id));
  return <div className="page-shell"><div className="page-intro"><span className="eyebrow">SAVED FOR LATER</span><h1>Your <i>wishlist.</i></h1><p>A little collection of the styles you love.</p></div>{saved.length===0?<div className="empty-state"><h2>A little space for your favourites.</h2><p>Save the pieces you love and find them here later.</p><Link href="/shop" className="button button-dark">Explore the shop</Link></div>:<div className="product-grid">{saved.map(product=><ProductCard key={product.id} product={product}/>)}</div>}</div>
}
