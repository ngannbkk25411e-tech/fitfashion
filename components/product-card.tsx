'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { Check, Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '@/lib/products';
import { useStore } from '@/components/store-provider';

export function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const [showSizePicker, setShowSizePicker] = useState(false);
  const [addedSize, setAddedSize] = useState('');
  const saved = wishlist.includes(product.id);
  const formattedPrice = product.price == null
    ? null
    : new Intl.NumberFormat('vi-VN', { style: 'currency', currency: product.currency || 'VND', maximumFractionDigits: 0 }).format(product.price);
  const isKids = product.category === 'Girls' || product.category === 'Boys';
  const sizeOptions = product.sizes?.length
    ? product.sizes
    : isKids ? ['100', '110', '120', '130', '140', '150'] : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  const handleQuickAdd = (size: string) => {
    addToCart(product.id, size);
    setAddedSize(size);
    setShowSizePicker(false);
  };

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link href={'/product/' + product.slug} aria-label={'View ' + product.name}>
          <Image src={product.image} alt={product.name} fill sizes="(max-width: 650px) 50vw, (max-width: 900px) 33vw, 25vw" className="product-image" />
        </Link>
        <button className={'wishlist-button' + (saved ? ' is-saved' : '')} type="button" aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} onClick={() => toggleWishlist(product.id)}>
          <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="product-card-info">
        <div className="product-meta">{product.category} <span>·</span> {product.subcategory}</div>
        <Link href={'/product/' + product.slug} className="product-title">{product.name}</Link>
        <div className="product-card-bottom">
          {formattedPrice && <span className="price-pending">{formattedPrice}</span>}
          <button
            type="button"
            className="button button-pink product-buy-button"
            aria-expanded={showSizePicker}
            onClick={() => { setShowSizePicker((open) => !open); setAddedSize(''); }}
          >
            <ShoppingBag size={13} /> Add to bag
          </button>
        </div>
        {showSizePicker && (
          <div className="product-quick-add">
            <span className="product-quick-add-label">Choose a size to add to your bag</span>
            <div className="product-quick-sizes">
              {sizeOptions.map((size) => {
                const outOfStock = product.stockBySize?.[size] === 0;
                return (
                  <button key={size} type="button" disabled={outOfStock} title={outOfStock ? 'Out of stock' : undefined} onClick={() => handleQuickAdd(size)}>
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {addedSize && (
          <p className="product-added-message" role="status">
            <Check size={13} /> Size {addedSize} added.
            <Link href="/cart">View bag</Link>
          </p>
        )}
      </div>
    </article>
  );
}
