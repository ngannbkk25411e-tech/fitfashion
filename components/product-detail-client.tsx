'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Heart, ArrowLeft } from 'lucide-react';
import type { Product } from '@/lib/products';
import { useStore } from '@/components/store-provider';
import { ProductCard } from '@/components/product-card';

export default function ProductDetailClient({ product, relatedProducts = [] }: { product: Product | null; relatedProducts?: Product[] }) {
  const { wishlist, toggleWishlist } = useStore();

  if (!product) return <div className="page-shell narrow"><div className="empty-state"><h2>We couldn’t find that style.</h2><Link href="/shop" className="button button-dark">Back to the shop</Link></div></div>;
  const saved = wishlist.includes(product.id);

  return <div className="page-shell product-detail-page">
    <Link href="/shop" className="back-link"><ArrowLeft size={15}/> Back to the shop</Link>
    <div className="product-detail-grid">
      <div className="product-detail-image"><Image src={product.image} alt={product.name} fill sizes="(max-width: 650px) 100vw, 50vw" className="product-image-large" priority /></div>
      <div className="product-detail-info">
        <span className="eyebrow">{product.category.toUpperCase()} · {product.subcategory.toUpperCase()}</span>
        <h1>{product.name}</h1>
        {product.price != null && <p className="detail-price">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: product.currency || 'VND' }).format(product.price)}</p>}
        <p className="detail-description">{product.description}</p>
        <div className="detail-divider"/>
        <button className={`button ${saved ? 'button-pink' : 'button-dark'} detail-wishlist`} onClick={() => toggleWishlist(product.id)}><Heart size={16} fill={saved ? 'currentColor' : 'none'}/>{saved ? 'Saved to wishlist' : 'Add to wishlist'}</button>
      </div>
    </div>
    {relatedProducts.length > 0 && (
      <section className="related-products" aria-labelledby="related-products-heading">
        <div className="related-products-heading">
          <span className="eyebrow">MORE TO EXPLORE</span>
          <h2 id="related-products-heading">You may also <i>like.</i></h2>
          <p>Discover more styles selected to complement your find.</p>
        </div>
        <div className="product-grid">
          {relatedProducts.map((relatedProduct) => (
            <ProductCard key={relatedProduct.id} product={relatedProduct}/>
          ))}
        </div>
      </section>
    )}
  </div>;
}
