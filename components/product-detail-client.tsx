'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Heart, ArrowLeft, ShoppingBag, Shirt } from 'lucide-react';
import type { Product } from '@/lib/products';
import { getWomenTryOnAsset } from '@/lib/women-try-on-assets';
import { useStore } from '@/components/store-provider';
import { supabase } from '@/lib/supabase';
import { ProductCard } from '@/components/product-card';

export default function ProductDetailClient({ product, relatedProducts = [] }: { product: Product | null; relatedProducts?: Product[] }) {
  const router = useRouter();
  const { wishlist, toggleWishlist, addToCart, tryOnItems, addToTryOn } = useStore();
  const [selectedSize, setSelectedSize] = useState('');
  const [cartMessage, setCartMessage] = useState('');
  const [tryOnMessage, setTryOnMessage] = useState('');
  const [stockBySize, setStockBySize] = useState<Record<string, number> | undefined>(product?.stockBySize);
  const [stockLoading, setStockLoading] = useState(true);
  const productId = product?.id;
  const initialStock = product?.stockBySize;

  useEffect(() => {
    let active = true;
    setStockBySize(initialStock);

    const supabaseClient = supabase;
    if (!productId || !supabaseClient) {
      setStockLoading(false);
      return () => { active = false; };
    }

    setStockLoading(true);
    const loadStock = async () => {
      const { data, error } = await supabaseClient
        .from('product_variants')
        .select('size, stock_quantity')
        .eq('product_id', productId)
        .eq('is_active', true);

      if (!active) return;
      if (!error) {
        const latestStock: Record<string, number> = {};
        for (const variant of data ?? []) latestStock[variant.size] = variant.stock_quantity;
        setStockBySize(latestStock);
      }
      setStockLoading(false);
    };

    void loadStock();
    return () => { active = false; };
  }, [productId, initialStock]);

  if (!product) return <div className="page-shell narrow"><div className="empty-state"><h2>We couldn’t find that style.</h2><Link href="/shop" className="button button-dark">Back to the shop</Link></div></div>;

  const saved = wishlist.includes(product.id);
  const alreadyInTryOn = tryOnItems.some((item) => item.id === product.id);
  const tryOnAvailable = Boolean(getWomenTryOnAsset(product));
  const isKids = product.category === 'Girls' || product.category === 'Boys';
  const sizeOptions = product.sizes?.length
    ? product.sizes
    : isKids ? ['100', '110', '120', '130', '140', '150'] : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  const addSelectedToCart = (goToCart = false) => {
    if (!selectedSize) {
      setCartMessage('Please select a size before purchasing.');
      return;
    }
    if (stockBySize?.[selectedSize] === 0) {
      setCartMessage('This size is currently out of stock.');
      return;
    }
    addToCart(product.id, selectedSize);
    setCartMessage('Product added to your bag.');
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

        {(product.material || product.colors?.length || product.fit) && (
          <div className="detail-spec-grid">
            {product.material && (
              <div className="detail-spec-item">
                <span className="detail-spec-label">Material</span>
                <strong>{product.material}</strong>
              </div>
            )}
            {product.fit && (
              <div className="detail-spec-item">
                <span className="detail-spec-label">Fit</span>
                <strong>{product.fit}</strong>
              </div>
            )}
            {product.colors?.length ? (
              <div className="detail-spec-item detail-spec-colours">
                <span className="detail-spec-label">Colour options</span>
                <div className="detail-colour-list">
                  {product.colors.map((colour) => <span className="detail-colour-chip" key={colour}>{colour}</span>)}
                </div>
              </div>
            ) : null}
          </div>
        )}

        <div className="detail-divider"/>
        <div className="detail-purchase-panel">
          <div className="detail-size-heading">
            <span className="detail-size-label">SELECT SIZE</span>
            <span className="detail-size-stock-caption">Available stock by size</span>
          </div>
          <div className="detail-size-options" role="group" aria-label="Select a size and view available stock">
            {sizeOptions.map((size) => {
              const stock = stockBySize?.[size];
              const stockLabel = stock === undefined
                ? stockLoading ? 'Loading…' : 'Unavailable'
                : stock === 0 ? 'Out of stock' : stock + ' left';
              return (
                <button
                  key={size}
                  type="button"
                  className={'detail-size-option' + (selectedSize === size ? ' selected' : '') + (stock === 0 ? ' sold-out' : '')}
                  aria-pressed={selectedSize === size}
                  aria-label={size + ', ' + stockLabel}
                  disabled={stock === 0}
                  title={stock === 0 ? 'Out of stock' : stock === undefined ? 'Stock information unavailable' : stock + ' units available'}
                  onClick={() => { setSelectedSize(size); setCartMessage(''); }}
                >
                  <span className="detail-size-value">{size}</span>
                  <span className="detail-size-stock">{stockLabel}</span>
                </button>
              );
            })}
          </div>
          {stockBySize === undefined && !stockLoading && (
            <p className="detail-stock-unavailable" role="status">Live stock information is temporarily unavailable. Stock will be checked again at checkout.</p>
          )}
          <div className="detail-purchase-actions">
            <button type="button" className="button button-dark" onClick={() => addSelectedToCart(false)}>
              <ShoppingBag size={15}/> Add to bag
            </button>
            <button type="button" className="button button-pink" onClick={() => addSelectedToCart(true)}>
              Buy now
            </button>
          </div>
          <button
            type="button"
            className="button button-outline detail-tryon-button"
            disabled={!tryOnAvailable}
            onClick={() => {
              addToTryOn(product);
              setTryOnMessage('This product is ready to preview on your mannequin.');
            }}
          >
            <Shirt size={15}/>{alreadyInTryOn ? 'Added to fitting room' : 'Add to fitting room'}
          </button>
          {!tryOnAvailable && (
            <p className="detail-tryon-unavailable" role="status">
              3D try-on is currently available for selected Women products only.
            </p>
          )}
          {tryOnMessage && (
            <p className="detail-tryon-message" role="status">
              {tryOnMessage} <Link href="/virtual-try-on">Open fitting room →</Link>
            </p>
          )}
          {cartMessage && <p className="detail-cart-message" role="status">{cartMessage} {cartMessage.startsWith('Product added') && <Link href="/cart">View bag</Link>}</p>}
        </div>

        {product.sizeGuide && (
          <section className="detail-size-guide" aria-labelledby="detail-size-guide-heading">
            <div className="detail-size-guide-heading">
              <h2 id="detail-size-guide-heading">Size guide</h2>
              <span>MEASUREMENTS IN CM</span>
            </div>
            <p>{product.sizeGuide.note}</p>
            <div className="detail-size-table-wrap">
              <table>
                <thead>
                  <tr>{product.sizeGuide.columns.map((column) => <th key={column}>{column}</th>)}</tr>
                </thead>
                <tbody>
                  {product.sizeGuide.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((value, columnIndex) => <td key={columnIndex}>{value == null || value === '' ? '—' : value}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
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
