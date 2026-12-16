import productData from './products.json';

export type ProductCategory = 'Women' | 'Men' | 'Girls' | 'Boys';

export type ProductSizeGuide = {
  note: string;
  columns: string[];
  rows: Array<Array<string | number | null>>;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  subcategory: string;
  image: string;
  description: string;
  material?: string;
  colors?: string[];
  colorNote?: string;
  fit?: string;
  sizes?: string[];
  stockBySize?: Record<string, number>;
  sizeGuide?: ProductSizeGuide;
  price?: number | null;
  currency?: string;
  status?: string;
};

export const products: Product[] = productData as Product[];
export const categories: { name: ProductCategory; note: string }[] = [
  { name: 'Women', note: 'Feminine · Modern · Versatile' },
  { name: 'Men', note: 'Casual · Refined · Timeless' },
  { name: 'Girls', note: 'Sweet · Playful · Creative' },
  { name: 'Boys', note: 'Active · Cool · Comfortable' },
];


/** A product is out of stock when it is upcoming, has no active size inventory, or every active size is depleted. */
export function isProductOutOfStock(product: Product): boolean {
  if (product.status === 'coming_soon') return true;
  const quantities = Object.values(product.stockBySize ?? {});
  return quantities.length === 0 || quantities.every((quantity) => quantity <= 0);
}
