import { ShopCatalog } from '@/components/shop-catalog';
import { getProducts } from '@/lib/catalog';
import { categories } from '@/lib/products';

export const revalidate = 60;

export default async function Shop({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const params = await searchParams;
  const requestedCategory = Array.isArray(params.category) ? params.category[0] : params.category;
  const initialCategory = categories.find((item) => item.name.toLowerCase() === requestedCategory?.toLowerCase())?.name ?? 'All';
  const products = await getProducts();
  return <div className="page-shell shop-page"><ShopCatalog key={initialCategory} initialProducts={products} initialCategory={initialCategory}/></div>;
}
