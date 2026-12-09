'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Heart, ArrowLeft, ShoppingBag } from 'lucide-react';
import type { Product } from '@/lib/products';
import { useStore } from '@/components/store-provider';
import { ProductCard } from '@/components/product-card';

export default function ProductDetailClient({ product, relatedProducts = [] }: { product: Product | null; relatedProducts?: Product[] }) {
  const router = useRouter();
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const [selectedSize, setSelectedSize] = useState('');
  const [cartMessage, setCartMessage] = useState('');

  if (!product) return <div className="page-shell narrow"><div className="empty-state"><h2>We couldn’t find that style.</h2><Link href="/shop" className="button button-dark">Back to the shop</Link></div></div>;
  const saved = wishlist.includes(product.id);
  const comingSoon = product.status === 'coming_soon';
  const isKids = product.category === 'Girls' || product.category === 'Boys';
  const sizeOptions = isKids ? ['100', '110', '120', '130', '140', '150'] : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  const addSelectedToCart = (goToCart = false) => {
    if (comingSoon) return;
    if (!selectedSize) {
      setCartMessage('Vui lòng chọn kích cỡ trước khi mua.');
      return;
    }
    addToCart(product.id, selectedSize);
    setCartMessage('Đã thêm sản phẩm vào giỏ hàng.');
    if (goToCart) router.push('/cart');
  };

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
        {comingSoon ? (
          <p className="product-coming-soon product-coming-soon-detail">Sản phẩm sắp ra mắt. Tính năng đặt mua sẽ mở khi sản phẩm có sẵn.</p>
        ) : (
          <div className="detail-purchase-panel">
            <div className="detail-size-heading">
              <span className="detail-size-label">CHỌN KÍCH CỠ</span>
              <span className="detail-size-guide">{isKids ? 'Size trẻ em' : 'Size người lớn'}</span>
            </div>
            <div className="detail-size-options" role="group" aria-label="Chọn kích cỡ">
              {sizeOptions.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={'detail-size-option' + (selectedSize === size ? ' selected' : '')}
                  aria-pressed={selectedSize === size}
                  onClick={() => { setSelectedSize(size); setCartMessage(''); }}
                >
                  {size}
                </button>
              ))}
            </div>
            <div className="detail-purchase-actions">
              <button type="button" className="button button-dark" onClick={() => addSelectedToCart(false)}>
                <ShoppingBag size={15}/> Thêm vào giỏ
              </button>
              <button type="button" className="button button-pink" onClick={() => addSelectedToCart(true)}>
                Mua ngay
              </button>
            </div>
            {cartMessage && <p className="detail-cart-message" role="status">{cartMessage} {cartMessage.startsWith('Đã thêm') && <Link href="/cart">Xem giỏ hàng</Link>}</p>}
          </div>
        )}
        <button className={'button ' + (saved ? 'button-pink' : 'button-outline') + ' detail-wishlist'} onClick={() => toggleWishlist(product.id)}><Heart size={16} fill={saved ? 'currentColor' : 'none'}/>{saved ? 'Saved to wishlist' : 'Add to wishlist'}</button>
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
