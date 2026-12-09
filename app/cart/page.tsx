'use client';

import Link from 'next/link';
import Image from 'next/image';
import { products } from '@/lib/products';
import { useStore } from '@/components/store-provider';
import { formatVnd } from '@/lib/vouchers';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity } = useStore();

  return (
    <div className="page-shell">
      <div className="page-intro">
        <span className="eyebrow">YOUR SELECTION</span>
        <h1>Shopping <i>bag.</i></h1>
      </div>
      {cart.length === 0 ? (
        <div className="empty-state">
          <h2>Your bag is taking a little breather.</h2>
          <p>When you find something you love, it will be waiting here.</p>
          <Link href="/shop" className="button button-dark">Explore the shop</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {cart.map((item) => {
              const product = products.find((entry) => entry.id === item.productId);
              const name = item.displayName ?? product?.name ?? item.productId;
              const details = item.customization
                ? [
                    item.customization.pattern === 'none' ? 'Solid colour' : item.customization.pattern,
                    item.customization.text ? 'Text: ' + item.customization.text : ''
                  ].filter(Boolean).join(' · ')
                : product ? product.category + ' · ' + product.subcategory : 'Product';
              const price = item.unitPrice ?? product?.price;
              return (
                <div className="cart-row" key={item.productId + item.size}>
                  <div className="product-placeholder">
                    {product?.image ? (
                      <Image src={product.image} alt={product.name} fill sizes="85px" className="cart-product-image" />
                    ) : item.customization ? '✦' : '✿'}
                  </div>
                  <div className="cart-item-info">
                    <b>{name}</b>
                    <p>{details}</p>
                    {item.customization && <p>Base colour: {item.customization.baseColor.toUpperCase()} · Pattern colour: {item.customization.patternColor.toUpperCase()}</p>}
                    {item.customization?.text && (
                      <p>
                        Text: “{item.customization.text}” · Position: {item.customization.textPositionX ?? 50}% / {item.customization.textPositionY ?? 52}% · Rotation: {item.customization.textRotation ?? 0}°
                      </p>
                    )}
                    <p>Size: {item.size}</p>
                    {price != null && <p className="cart-item-price">{formatVnd(price)} each</p>}
                    <div className="quantity">
                      <button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}>-</button>
                      <span>{item.quantity}</span>
                      <button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}>+</button>
                    </div>
                  </div>
                  <button type="button" className="remove-link" onClick={() => removeFromCart(item.productId, item.size)}>Remove</button>
                </div>
              );
            })}
          </div>
          <aside className="summary-card">
            <h3>Order summary</h3>
            <p>Review your selected items and sizes before continuing.</p>
            <Link href="/checkout" className="button button-dark full">Continue to checkout</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
