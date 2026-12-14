import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { categories } from '@/lib/products';
import { getProducts } from '@/lib/catalog';
import { ProductCard } from '@/components/product-card';
import { VoucherCollection } from '@/components/voucher-collection';

export const revalidate = 60;

const categoryImages: Record<string, string> = {
  Women: '/products/women.jpg',
  Men: '/products/men.jpg',
  Girls: '/products/girls.jpg',
  Boys: '/products/boys.jpg',
};

export default async function Home(){
 const products = await getProducts();
 const featuredProducts = categories.flatMap((category) => products.filter((product) => product.category === category.name).slice(0, 2));
 return <>
 <section className="hero"><div className="hero-copy"><span className="eyebrow">A MORE PERSONAL WAY TO DRESS</span><h1>Your Fit,<br/><i>Your Style</i></h1><p>Discover pieces that celebrate your shape, your personality, and every version of you.</p><div className="hero-buttons"><Link className="button button-dark" href="/shop">Explore styles <ArrowRight size={16}/></Link><Link className="button button-outline" href="/about">Our story</Link></div><div className="hero-dots"><span/><span/><span/><span/></div></div><div className="hero-art"><Image src="/products/Gia đình trẻ giữa sắc màu pastel.png" alt="A young family enjoying fashion with Fitfashion" fill priority sizes="(max-width: 650px) 100vw, 56vw" className="hero-family-image"/></div></section>
 
 <VoucherCollection />
 <section className="feature-banner"><div className="feature-figure"><Image src="/products/Pastel Teddy Bear Outfit Display.png" alt="Pastel blue outfit with a teddy bear motif" width={520} height={520} className="feature-outfit feature-outfit-green"/><Image src="/products/Thời trang pastel đáng yêu cho bé gái.png" alt="Pastel pink skirt outfit for girls" width={520} height={520} className="feature-outfit feature-outfit-pink"/></div><div className="feature-copy"><span className="eyebrow">A FIT THAT FEELS LIKE YOU</span><h2>Meet your<br/><i>best-fitting self.</i></h2><p>Explore a more thoughtful shopping experience with virtual fitting tools and custom body measurements.</p><Link className="button button-pink" href="/virtual-try-on">Discover the experience <ArrowRight size={16}/></Link></div></section>
 <section className="section-wrap"><div className="section-heading"><div><span className="eyebrow">FIND YOUR EVERYDAY FAVOURITE</span><h2>Shop by <i>Category</i></h2><p>Styles for every age, every mood, every you.</p></div><Link href="/shop" className="text-link">View all styles <ArrowRight size={15}/></Link></div><div className="category-grid">{categories.map((c,i)=><Link href={`/shop?category=${c.name.toLowerCase()}`} className={`category-tile tile-${i}`} key={c.name}><div className="category-art"><Image src={categoryImages[c.name]} alt={`${c.name} category`} fill sizes="(max-width: 650px) 50vw, 25vw" className="category-image" /></div><div className="category-caption"><h3>{c.name} <span>↗</span></h3><p>{c.note}</p></div></Link>)}</div></section>
 <section className="section-wrap featured-section"><div className="section-heading"><div><span className="eyebrow">A CLOSER LOOK AT OUR STYLES</span><h2>Meet the <i>pieces.</i></h2><p>Discover pieces selected for the Fitfashion wardrobe.</p></div><Link href="/shop" className="text-link">Shop all {products.length} styles <ArrowRight size={15}/></Link></div><div className="product-grid">{featuredProducts.map((product)=><ProductCard key={product.id} product={product}/>)}</div></section>
 
 <section className="section-wrap testimonials"><div className="section-heading"><div><span className="eyebrow">REAL VOICES, REAL EXPERIENCES</span><h2>What our community <i>says</i></h2><p>Little notes from people who have tried Fitfashion.</p></div></div><div className="quote-grid">
 <blockquote>“This shopping website is seriously impressive :0”<b>— Nguyễn Minh Anh</b></blockquote>
 <blockquote>“I’ve bought clothes on other marketplaces and never know how they’ll fit. The photos can be overexposed, so the colours look different in person. This website’s virtual try-on feature is so useful.”<b>— Trần Gia Hân</b></blockquote>
 <blockquote>“Thanks to Thuy for recommending this website. I'm going to keep using it for life!”<b>— Emma Wilson</b></blockquote>
 <blockquote>“Really good — I’ve shopped here a few times and loved every purchase.”<b>— Lê Quốc Bảo</b></blockquote>
 <blockquote>“It’s an online store, but the features are remarkably creative and useful. I hope more shops join so there are even more choices.”<b>— Phạm Khánh Linh</b></blockquote>
 <blockquote>“I bought a scarf for Tai on another marketplace, but it was too thin to cover his double chin. Here, I can simply upload a photo to see how it looks. So cool!”<b>— Alex Morgan</b></blockquote>
 <blockquote>“The features are so cool that my phone can barely handle the website, so here's a one-star review!”<b>— Daniel Brooks</b></blockquote>
 <blockquote>“The website is great, but I don’t like the founder. Half a star.”<b>— Võ Đức Anh</b></blockquote>
 <blockquote>“I hope you launch an app too! It would make shopping even more convenient.”<b>— Olivia Parker</b></blockquote>
 </div></section>
 </>}
