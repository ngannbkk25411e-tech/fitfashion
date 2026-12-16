import { getProducts } from '@/lib/catalog';
import CheckoutClient from '@/components/checkout-client';

export const revalidate = 60;

export default async function CheckoutPage() {
  const products = await getProducts();
  return <CheckoutClient products={products} />;
}
