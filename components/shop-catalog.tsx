'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { categories, isProductOutOfStock } from '@/lib/products';
import type { Product } from '@/lib/products';
import type { ProductCategory } from '@/lib/products';
import { ProductCard } from '@/components/product-card';
import { supabase } from '@/lib/supabase';

const filters = ['All', ...categories.map((category) => category.name)] as const;

export function ShopCatalog({ initialProducts, initialCategory = 'All' }: { initialProducts: Product[]; initialCategory?: (typeof filters)[number] }) {
  const [products, setProducts] = useState(initialProducts);
  const [category, setCategory] = useState<(typeof filters)[number]>(initialCategory);
  const [subcategory, setSubcategory] = useState('All types');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('featured');
  const availableSubcategories = useMemo(() => {
    const productTypes = products
      .filter((product) => category === 'All' || product.category === category)
      .map((product) => product.subcategory)
      .filter(Boolean);
    // Keep the Boys cap category available even before the first cap product is added.
    if (category === 'Boys') productTypes.push('Cap');
    return ['All types', ...Array.from(new Set(productTypes)).sort((a, b) => a.localeCompare(b))];
  }, [products, category]);

  useEffect(() => {
    setProducts(initialProducts);
    const client = supabase;
    const productIds = initialProducts.map((product) => product.id);
    if (!client || productIds.length === 0) return;

    let active = true;
    const refreshInventory = async () => {
      const { data, error } = await client
        .from('product_variants')
        .select('product_id, size, stock_quantity')
        .in('product_id', productIds)
        .eq('is_active', true);
      if (!active || error || !data) return;

      const stockByProduct = new Map<string, Record<string, number>>();
      for (const variant of data) {
        const stock = stockByProduct.get(variant.product_id) ?? {};
        stock[variant.size] = variant.stock_quantity;
        stockByProduct.set(variant.product_id, stock);
      }
      setProducts((current) => current.map((product) => ({
        ...product,
        stockBySize: stockByProduct.get(product.id) ?? {},
      })));
    };

    void refreshInventory();
    const interval = window.setInterval(() => { void refreshInventory(); }, 30000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [initialProducts]);

  const visibleProducts = useMemo(() => {
    let list = products.filter((product) => {
      const matchesCategory = category === 'All' || product.category === (category as ProductCategory);
      const matchesSubcategory = subcategory === 'All types' || product.subcategory === subcategory;
      const matchesQuery = `${product.name} ${product.category} ${product.subcategory}`.toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesSubcategory && matchesQuery;
    });
    list = [...list].sort((a, b) => {
      const aOutOfStock = isProductOutOfStock(a);
      const bOutOfStock = isProductOutOfStock(b);
      if (aOutOfStock !== bOutOfStock) return aOutOfStock ? 1 : -1;
      if (sort === 'price-asc') return (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER);
      if (sort === 'price-desc') return (b.price ?? -1) - (a.price ?? -1);
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'category') return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
      return 0;
    });
    return list;
  }, [products, category, subcategory, query, sort]);

  return (
    <>
      <div className="shop-heading-row">
        <div><span className="eyebrow">FITFASHION STYLES</span><h1>Find your <i>style.</i></h1><p>Thoughtful pieces for every age, every mood, every you.</p></div>
        <div className="catalog-count">{visibleProducts.length} styles</div>
      </div>
      <div className="shop-controls">
        <div className="shop-category-tabs" aria-label="Filter by category">
          {filters.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => { setCategory(item); setSubcategory('All types'); }}>{item === 'All' ? 'All styles' : item}</button>)}
        </div>
        <div className="shop-control-right">
          <label className="shop-search"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search styles..."/></label>
          <label className="shop-select"><SlidersHorizontal size={14}/><select value={subcategory} onChange={(event) => setSubcategory(event.target.value)}>{availableSubcategories.map((type) => <option key={type}>{type}</option>)}</select></label>
          <select className="sort-select" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="name">Name A–Z</option><option value="category">Category</option></select>
        </div>
      </div>
      {visibleProducts.length ? <div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product}/>)}</div> : <div className="empty-state"><h2>No styles found.</h2><p>Try another search or filter.</p><button className="button button-dark" onClick={() => {setCategory('All');setSubcategory('All types');setQuery('')}}>Clear filters</button></div>}
    </>
  );
}
