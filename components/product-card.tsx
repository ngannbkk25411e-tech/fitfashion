'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Check, Heart, ShoppingBag, Shirt } from 'lucide-react';
import type { Product } from '@/lib/products';
import { useStore } from '@/components/store-provider';
import { useLocale } from '@/components/locale-provider';
import { hasTryOnModel } from '@/lib/try-on-assets';

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { wishlist, toggleWishlist, addToCart, addToTryOn } = useStore();
  const { locale } = useLocale();
  const [showSizePicker, setShowSizePicker] = useState(false);
  const [addedSize, setAddedSize] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const saved = wishlist.includes(product.id);
  const modelAvailable = hasTryOnModel(product);
  // Inventory status is independent from 3D try-on model availability.
  const isOutOfStock = Boolean(
    product.stockBySize && Object.keys(product.stockBySize).length > 0 &&
    Object.values(product.stockBySize).every((quantity) => quantity <= 0)
  );
  const outOfStockLabel = locale === 'vi' ? 'Hết hàng' : 'Out of stock';
  const formattedPrice = product.price == null
    ? null
    : new Intl.NumberFormat('vi-VN', { style: 'currency', currency: product.currency || 'VND', maximumFractionDigits: 0 }).format(product.price);
  const isKids = product.category === 'Girls' || product.category === 'Boys';
  const sizeOptions = product.sizes?.length
    ? product.sizes
    : isKids ? ['100', '110', '120', '130', '140', '150'] : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  const handleQuickAdd = (size: string) => {
    if (isOutOfStock || product.stockBySize?.[size] === 0) {
      setActionMessage('This product is currently out of stock.');
      setShowSizePicker(false);
      return;
    }
    addToCart(product.id, size);
    setAddedSize(size);
    setShowSizePicker(false);
    setActionMessage('');
  };

  const handleTryOn = () => {
    setActionMessage('');
    if (isOutOfStock) {
      setActionMessage('This product is out of stock or does not have a 3D model available.');
      return;
    }
    addToTryOn(product);
    router.push('/virtual-try-on');
  };

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link href={'/product/' + product.slug} aria-label={'View ' + product.name}>
          <Image src={product.image} alt={product.name} fill sizes="(max-width: 650px) 50vw, (max-width: 900px) 33vw, 25vw" className={'product-image' + (isOutOfStock ? ' is-out-of-stock' : '')} />
        </Link>
        {isOutOfStock && (
          <div className="product-stock-overlay" aria-label="Out of stock">
            <span>Out of stock</span>
          </div>
        )}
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
            onClick={() => {
              setActionMessage('');
              if (isOutOfStock) {
                setActionMessage('This product is currently out of stock.');
                setShowSizePicker(false);
                return;
              }
              setShowSizePicker((open) => !open);
              setAddedSize('');
            }}
          >
            <ShoppingBag size={13} /> {isOutOfStock ? 'Out of stock' : 'Add to bag'}
          </button>
        </div>
        <button type="button" className="button button-outline product-tryon-button" onClick={handleTryOn}>
          <Shirt size={13}/> Try on in 3D
        </button>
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
        {actionMessage && <p className="product-added-message product-action-warning" role="status">{actionMessage}</p>}
      </div>
    </article>
  );
}
