'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { categories } from '@/lib/products';
import type { Product } from '@/lib/products';
import type { ProductCategory } from '@/lib/products';
import { ProductCard } from '@/components/product-card';

const filters = ['All', ...categories.map((category) => category.name)] as const;

export function ShopCatalog({ initialProducts, initialCategory = 'All' }: { initialProducts: Product[]; initialCategory?: (typeof filters)[number] }) {
  const [category, setCategory] = useState<(typeof filters)[number]>(initialCategory);
  const [subcategory, setSubcategory] = useState('All types');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('featured');

  const visibleProducts = useMemo(() => {
    let list = initialProducts.filter((product) => {
      const matchesCategory = category === 'All' || product.category === (category as ProductCategory);
      const matchesSubcategory = subcategory === 'All types' || product.subcategory === subcategory;
      const matchesQuery = `${product.name} ${product.category} ${product.subcategory}`.toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesSubcategory && matchesQuery;
    });
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'category') list = [...list].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
    return list;
  }, [initialProducts, category, subcategory, query, sort]);

  return (
    <>
      <div className="shop-heading-row">
        <div><span className="eyebrow">THE FITFASHION EDIT</span><h1>Find your <i>style.</i></h1><p>Thoughtful pieces for every age, every mood, every you.</p></div>
        <div className="catalog-count">{visibleProducts.length} styles <span>·</span> 4 collections</div>
      </div>
      <div className="shop-controls">
        <div className="shop-category-tabs" aria-label="Filter by collection">
          {filters.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item === 'All' ? 'All styles' : item}</button>)}
        </div>
        <div className="shop-control-right">
          <label className="shop-search"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search styles..."/></label>
          <label className="shop-select"><SlidersHorizontal size={14}/><select value={subcategory} onChange={(event) => setSubcategory(event.target.value)}><option>All types</option><option>Tops</option><option>Bottoms</option><option>Skirts</option><option>Clothing</option></select></label>
          <select className="sort-select" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="name">Name A–Z</option><option value="category">Collection</option></select>
        </div>
      </div>
      {visibleProducts.length ? <div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product}/>)}</div> : <div className="empty-state"><h2>No styles found.</h2><p>Try another search or collection.</p><button className="button button-dark" onClick={() => {setCategory('All');setSubcategory('All types');setQuery('')}}>Clear filters</button></div>}
      <p className="catalog-disclaimer">Product imagery is now available. Prices, sizes, and detailed descriptions will be added once the product information is confirmed.</p>
    </>
  );
}
