'use client';

import { useMemo, useState } from 'react';
import { ProductCard } from '@/components/product-card';
import { useLocale } from '@/components/locale-provider';
import { isProductOutOfStock, type Product } from '@/lib/products';

type SortMode = 'featured' | 'price-desc' | 'price-asc';

export function FeaturedProductGrid({ products }: { products: Product[] }) {
  const { locale } = useLocale();
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const sortedProducts = useMemo(() => {
    const items = [...products];
    items.sort((a, b) => {
      const aOut = isProductOutOfStock(a);
      const bOut = isProductOutOfStock(b);
      if (aOut !== bOut) return aOut ? 1 : -1;
      if (sortMode === 'price-desc') return (b.price ?? -1) - (a.price ?? -1);
      if (sortMode === 'price-asc') return (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER);
      return 0;
    });
    return items;
  }, [products, sortMode]);
  return (
    <>
      <div className="featured-sort-bar">
        <label htmlFor="featured-sort">{locale === 'vi' ? 'Sắp xếp:' : 'Sort by:'}</label>
        <select id="featured-sort" value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)}>
          <option value="featured">{locale === 'vi' ? 'Nổi bật' : 'Featured'}</option>
          <option value="price-asc">{locale === 'vi' ? 'Giá: Thấp đến Cao' : 'Price: Low to High'}</option>
          <option value="price-desc">{locale === 'vi' ? 'Giá: Cao đến Thấp' : 'Price: High to Low'}</option>
        </select>
      </div>
      <div className="product-grid">
        {sortedProducts.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </>
  );
}
