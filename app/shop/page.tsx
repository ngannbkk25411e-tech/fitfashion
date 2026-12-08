import { ShopCatalog } from '@/components/shop-catalog';
import { getProducts } from '@/lib/catalog';

export const revalidate = 60;

export default async function Shop() {
  const products = await getProducts();
  return <div className="page-shell shop-page"><ShopCatalog initialProducts={products}/></div>;
}
