import ProductDetailClient from '@/components/product-detail-client';
import { getProducts } from '@/lib/catalog';

export const revalidate = 0;

type PageProps = { params: Promise<{ slug: string }> };

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const products = await getProducts();
  const product = products.find((item) => item.slug === slug) ?? null;
  const relatedProducts = product
    ? products
        .filter((item) => item.id !== product.id)
        .map((item, index) => ({
          item,
          index,
          score:
            (item.category === product.category && item.subcategory === product.subcategory ? 3 : 0) +
            (item.category === product.category ? 2 : 0) +
            (item.subcategory === product.subcategory ? 1 : 0),
        }))
        .sort((a, b) => b.score - a.score || a.index - b.index)
        .slice(0, 4)
        .map(({ item }) => item)
    : [];
  return <ProductDetailClient product={product} relatedProducts={relatedProducts}/>;
}
