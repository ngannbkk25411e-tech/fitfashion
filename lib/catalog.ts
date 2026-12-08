import { createClient } from '@supabase/supabase-js';
import { products as fallbackProducts, type Product, type ProductCategory } from '@/lib/products';
import type { Database } from '@/lib/database.types';

const categoryNames: Record<string, ProductCategory> = {
  women: 'Women',
  men: 'Men',
  girls: 'Girls',
  boys: 'Boys',
};

export async function getProducts(): Promise<Product[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // Keep the existing JSON catalogue as a safe fallback for local setups
  // that have not configured Supabase yet.
  if (!url || !publishableKey) return fallbackProducts;

  const supabase = createClient<Database>(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { data, error } = await supabase
    .from('products')
    .select('id, slug, name, category_slug, subcategory, image_path, description, price, currency, status')
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Supabase product catalogue query failed:', error.message);
    return fallbackProducts;
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: categoryNames[row.category_slug] ?? 'Women',
    subcategory: row.subcategory,
    image: row.image_path,
    description: row.description,
    price: row.price,
    currency: row.currency,
    status: row.status,
  }));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((product) => product.slug === slug) ?? null;
}
