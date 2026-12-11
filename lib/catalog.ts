import { createClient } from '@supabase/supabase-js';
import { products as fallbackProducts, type Product, type ProductCategory } from '@/lib/products';
import type { Database } from '@/lib/database.types';

const categoryNames: Record<string, ProductCategory> = {
  women: 'Women',
  men: 'Men',
  girls: 'Girls',
  boys: 'Boys',
};

const fallbackBySlug = new Map(fallbackProducts.map((product) => [product.slug, product]));

export async function getProducts(): Promise<Product[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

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

  const productIds = (data ?? []).map((row) => row.id);
  const { data: variants, error: variantsError } = productIds.length
    ? await supabase
        .from('product_variants')
        .select('product_id, size, stock_quantity')
        .in('product_id', productIds)
        .eq('is_active', true)
    : { data: [], error: null };

  if (variantsError) {
    console.error('Supabase inventory query failed:', variantsError.message);
  }

  const stockByProduct = new Map<string, Record<string, number>>();
  for (const variant of variants ?? []) {
    const stock = stockByProduct.get(variant.product_id) ?? {};
    stock[variant.size] = variant.stock_quantity;
    stockByProduct.set(variant.product_id, stock);
  }

  return (data ?? []).map((row) => {
    const localDetails = fallbackBySlug.get(row.slug);
    return {
      ...localDetails,
      id: row.id,
      slug: row.slug,
      name: row.name,
      category: categoryNames[row.category_slug] ?? 'Women',
      subcategory: row.subcategory,
      image: row.image_path,
      description: localDetails?.description ?? row.description,
      price: localDetails?.price ?? row.price,
      currency: localDetails?.currency ?? row.currency,
      status: localDetails?.status ?? row.status,
      stockBySize: stockByProduct.get(row.id),
    };
  });
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((product) => product.slug === slug) ?? null;
}
