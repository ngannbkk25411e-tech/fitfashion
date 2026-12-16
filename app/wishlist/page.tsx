'use client';
import Link from 'next/link';
import { useStore } from '@/components/store-provider';
import { products } from '@/lib/products';
import { ProductCard } from '@/components/product-card';
import { useLocale } from '@/components/locale-provider';
export default function Wishlist(){
  const { locale } = useLocale();
  const isVietnamese = locale === 'vi';
  const {wishlist}=useStore();
  const saved=products.filter(product=>wishlist.includes(product.id));
  return <div className="page-shell"><div className="page-intro"><span className="eyebrow">{isVietnamese ? 'ĐÃ LƯU ĐỂ XEM SAU' : 'SAVED FOR LATER'}</span><h1>{isVietnamese ? <>Danh sách <i>yêu thích.</i></> : <>Your <i>wishlist.</i></>}</h1><p>{isVietnamese ? 'Những thiết kế bạn yêu thích được lưu tại một nơi.' : 'The styles you love, all in one place.'}</p></div>{saved.length===0?<div className="empty-state"><h2>{isVietnamese ? 'Không gian nhỏ dành cho những món đồ bạn yêu thích.' : 'A little space for your favourites.'}</h2><p>{isVietnamese ? 'Lưu những sản phẩm bạn yêu thích để dễ dàng tìm lại sau này.' : 'Save the pieces you love and find them here later.'}</p><Link href="/shop" className="button button-dark">{isVietnamese ? 'Khám phá cửa hàng' : 'Explore the shop'}</Link></div>:<div className="product-grid">{saved.map(product=><ProductCard key={product.id} product={product}/>)}</div>}</div>
}
