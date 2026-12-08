'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Heart, ArrowLeft, Ruler } from 'lucide-react';
import { products } from '@/lib/products';
import { useStore } from '@/components/store-provider';

export default function ProductDetail() {
  const params = useParams<{ slug: string }>();
  const product = products.find((item) => item.slug === params.slug);
  const { wishlist, toggleWishlist } = useStore();

  if (!product) return <div className="page-shell narrow"><div className="empty-state"><h2>We couldn’t find that style.</h2><Link href="/shop" className="button button-dark">Back to the shop</Link></div></div>;
  const saved = wishlist.includes(product.id);

  return <div className="page-shell product-detail-page">
    <Link href="/shop" className="back-link"><ArrowLeft size={15}/> Back to the shop</Link>
    <div className="product-detail-grid">
      <div className="product-detail-image"><div className="product-image-large" role="img" aria-label={product.name} style={{ backgroundImage: `url(${product.image})`, backgroundPosition: `${(product.spriteColumn / 5) * 100}% ${product.spriteRow * 100}%` }}/></div>
      <div className="product-detail-info">
        <span className="eyebrow">{product.category.toUpperCase()} COLLECTION · {product.subcategory.toUpperCase()}</span>
        <h1>{product.name}</h1>
        <p className="detail-price">Price coming soon</p>
        <p className="detail-description">{product.description}</p>
        <div className="detail-divider"/>
        <div className="detail-note"><Ruler size={18}/><span><b>Fit information is on its way.</b><small>Available sizes and garment measurements will be published with the product details.</small></span></div>
        <button className={`button ${saved ? 'button-pink' : 'button-dark'} detail-wishlist`} onClick={() => toggleWishlist(product.id)}><Heart size={16} fill={saved ? 'currentColor' : 'none'}/>{saved ? 'Saved to wishlist' : 'Add to wishlist'}</button>
        <p className="detail-small-note">This item is part of the first Fitfashion catalogue preview. Ordering will be enabled when pricing and size information are confirmed.</p>
      </div>
    </div>
  </div>;
}
