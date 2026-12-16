'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { categories, products, type ProductCategory } from '@/lib/products';
import { useStore } from '@/components/store-provider';
import { formatVnd } from '@/lib/vouchers';
import { localizeText, useLocale } from '@/components/locale-provider';

const categoryFilters: Array<'All' | ProductCategory> = ['All', ...categories.map((category) => category.name)];

export default function Cart() {
  const { cart, selectedCartKeys, setSelectedCartKeys, removeFromCart, updateQuantity } = useStore();
  const { locale } = useLocale();
  const collator = useMemo(() => new Intl.Collator(locale, { sensitivity: 'accent', numeric: true }), [locale]);
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [subcategory, setSubcategory] = useState('All types');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('featured');

  const visibleCartItems = useMemo(() => {
    const entries = cart.map((item, index) => {
      const product = products.find((entry) => entry.id === item.productId);
      const name = item.displayName ?? product?.name ?? item.productId;
      const itemSubcategory = product?.subcategory
        ?? (item.customization?.modelType === 'shirt' ? 'Tops' : item.customization?.modelType === 'pants' ? 'Bottoms' : 'Custom');
      const itemCategory = product?.category ?? 'Custom';
      const searchableText = [
        name,
        itemCategory,
        itemSubcategory,
        item.customization?.pattern,
        item.customization?.text
      ].filter(Boolean).join(' ').toLowerCase();

      return { item, product, name, itemCategory, itemSubcategory, searchableText, index };
    });

    let filtered = entries.filter(({ itemCategory, itemSubcategory, searchableText }) => {
      const matchesCategory = category === 'All' || itemCategory === category;
      const matchesSubcategory = subcategory === 'All types' || itemSubcategory === subcategory;
      const matchesQuery = searchableText.includes(query.trim().toLowerCase());
      return matchesCategory && matchesSubcategory && matchesQuery;
    });

    if (sort === 'name') {
      filtered = [...filtered].sort((a, b) => collator.compare(localizeText(a.name, locale), localizeText(b.name, locale)));
    }
    if (sort === 'category') {
      filtered = [...filtered].sort((a, b) =>
        collator.compare(localizeText(a.itemCategory, locale), localizeText(b.itemCategory, locale)) ||
        collator.compare(localizeText(a.name, locale), localizeText(b.name, locale))
      );
    }

    return filtered;
  }, [cart, category, subcategory, query, sort, collator, locale]);

  const cartKey = (productId: string, size: string) => productId + '::' + size;
  const selectedKeys = selectedCartKeys ?? cart.map((item) => cartKey(item.productId, item.size));
  const selectedSet = new Set(selectedKeys);
  const selectedCount = cart.filter((item) => selectedSet.has(cartKey(item.productId, item.size))).length;
  const allSelected = cart.length > 0 && selectedCount === cart.length;
  const toggleItem = (productId: string, size: string, checked: boolean) => {
    const current = new Set(selectedCartKeys ?? cart.map((item) => cartKey(item.productId, item.size)));
    const key = cartKey(productId, size);
    if (checked) current.add(key); else current.delete(key);
    setSelectedCartKeys([...current]);
  };
  const toggleAll = (checked: boolean) => {
    setSelectedCartKeys(checked ? cart.map((item) => cartKey(item.productId, item.size)) : []);
  };

  const clearFilters = () => {
    setCategory('All');
    setSubcategory('All types');
    setQuery('');
    setSort('featured');
  };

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
        <>
          <div className="shop-controls" aria-label="Filter cart items">
            <div className="shop-category-tabs" aria-label="Filter by category">
              {categoryFilters.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={category === item ? 'active' : ''}
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item === 'All' ? 'All styles' : item}
                </button>
              ))}
            </div>
            <div className="shop-control-right">
              <label className="shop-search">
                <Search size={15}/>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search styles..."
                  aria-label="Search cart items"
                />
              </label>
              <label className="shop-select">
                <SlidersHorizontal size={14}/>
                <select value={subcategory} onChange={(event) => setSubcategory(event.target.value)} aria-label="Filter by type">
                  <option>All types</option>
                  <option>Tops</option>
                  <option>Bottoms</option>
                  <option>Skirts</option>
                </select>
              </label>
              <select className="sort-select" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort cart items">
                <option value="featured">Featured</option>
                <option value="name">Name A–Z</option>
                <option value="category">Category</option>
              </select>
            </div>
          </div>
          <div className="cart-selection-toolbar">
            <label className="cart-select-all">
              <input type="checkbox" checked={allSelected} onChange={(event) => toggleAll(event.target.checked)} aria-label="Select all products in cart" />
              <span>Select all products</span>
            </label>
            <span className="cart-selected-count">{selectedCount} / {cart.length} selected</span>
          </div>
          <div className="catalog-count cart-filter-count">{visibleCartItems.length} styles in your bag</div>
          <div className="cart-layout">
            <div className="cart-list">
              {visibleCartItems.length > 0 ? visibleCartItems.map(({ item, product, name }) => {
                const details = item.customization
                  ? [
                      item.customization.pattern === 'none' ? 'Solid colour' : item.customization.pattern,
                      item.customization.text ? 'Text: ' + item.customization.text : ''
                    ].filter(Boolean).join(' · ')
                  : product ? product.category + ' · ' + product.subcategory : 'Product';
                const price = item.unitPrice ?? product?.price;

                return (
                  <div className="cart-row" key={item.productId + item.size}>
                    <label className="cart-item-checkbox">
                      <input type="checkbox" checked={selectedSet.has(cartKey(item.productId, item.size))} onChange={(event) => toggleItem(item.productId, item.size, event.target.checked)} aria-label="Select item for checkout" />
                    </label>
                    <div className="product-placeholder">
                      {product?.image ? (
                        <Image src={product.image} alt={product.name} fill sizes="170px" className="cart-product-image" />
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
                      {item.customization && item.basePrice != null && <p>{localizeText('Base product', locale)}: {formatVnd(item.basePrice)}</p>}
                      {item.customization && item.customizationFee != null && <p>{localizeText(item.customizationLabel ?? 'Customization', locale)}: {formatVnd(item.customizationFee)}</p>}
                      {price != null && <p className="cart-item-price">{formatVnd(price)} {localizeText('each', locale)}</p>}
                      <div className="quantity">
                        <button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}>-</button>
                        <span>{item.quantity}</span>
                        <button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}>+</button>
                      </div>
                    </div>
                    <button type="button" className="remove-link" onClick={() => removeFromCart(item.productId, item.size)}>Remove</button>
                  </div>
                );
              }) : (
                <div className="empty-state cart-filter-empty">
                  <h2>No matching styles.</h2>
                  <p>Try another search or adjust your filters to see more items.</p>
                  <button type="button" className="button button-dark" onClick={clearFilters}>Clear filters</button>
                </div>
              )}
            </div>
            <aside className="summary-card">
              <h3>Order summary</h3>
              <p>Review your selected items and sizes before continuing.</p>
              {selectedCount > 0
                ? <Link href="/checkout" className="button button-dark full">Continue to checkout ({selectedCount})</Link>
                : <button type="button" className="button button-dark full" disabled>Select products to checkout</button>}
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
