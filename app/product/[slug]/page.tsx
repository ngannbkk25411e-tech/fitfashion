import ProductDetailClient from '@/components/product-detail-client';
import { getProductBySlug } from '@/lib/catalog';

export const revalidate = 60;

type PageProps = { params: Promise<{ slug: string }> };

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return <ProductDetailClient product={product}/>;
}
