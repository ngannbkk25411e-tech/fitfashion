'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Heart } from 'lucide-react';
import type { Product } from '@/lib/products';
import { useStore } from '@/components/store-provider';

export function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWishlist } = useStore();
  const saved = wishlist.includes(product.id);
  const formattedPrice = product.price == null
    ? 'Price coming soon'
    : new Intl.NumberFormat('vi-VN', { style: 'currency', currency: product.currency || 'VND', maximumFractionDigits: 0 }).format(product.price);

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link href={`/product/${product.slug}`} aria-label={`View ${product.name}`}>
          <Image src={product.image} alt={product.name} fill sizes="(max-width: 650px) 50vw, (max-width: 900px) 33vw, 25vw" className="product-image" />
        </Link>
        <button className={`wishlist-button${saved ? ' is-saved' : ''}`} type="button" aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} onClick={() => toggleWishlist(product.id)}>
          <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <span className="product-status">Coming soon</span>
      </div>
      <div className="product-card-info">
        <div className="product-meta">{product.category} <span>·</span> {product.subcategory}</div>
        <Link href={`/product/${product.slug}`} className="product-title">{product.name}</Link>
        <div className="product-card-bottom"><span className="price-pending">{formattedPrice}</span><Link href={`/product/${product.slug}`} className="product-view-link">View item ↗</Link></div>
      </div>
    </article>
  );
}
