import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Box, SlidersHorizontal, Layers3, Truck, Ruler } from 'lucide-react';
import { categories } from '@/lib/products';
import { getProducts } from '@/lib/catalog';
import { ProductCard } from '@/components/product-card';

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
 <section className="hero"><div className="hero-copy"><span className="eyebrow">A MORE PERSONAL WAY TO DRESS</span><h1>Your Fit,<br/><i>Your Style</i></h1><p>Discover pieces that celebrate your shape, your personality, and every version of you.</p><div className="hero-buttons"><Link className="button button-dark" href="/shop">Explore the collection <ArrowRight size={16}/></Link><Link className="button button-outline" href="/about">Our story</Link></div><div className="hero-dots"><span/><span/><span/><span/></div></div><div className="hero-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-card"><span>THE FIT EDIT</span><strong>Style<br/>starts<br/><i>with you.</i></strong><small>FITFASHION · EST. 2026</small></div><div className="art-sticker">FIND<br/>YOUR<br/>FIT ✿</div></div></section>
 <section className="benefits"><div><Box/><span><b>Virtual Try-On</b><small>See the fit before you decide</small></span></div><div><SlidersHorizontal/><span><b>Custom Measurements</b><small>Made around your proportions</small></span></div><div><Layers3/><span><b>Personalised Picks</b><small>Style suggestions for you</small></span></div><div><Truck/><span><b>Nationwide Delivery</b><small>Your style, delivered</small></span></div></section>
 <section className="feature-banner"><div className="feature-figure"><div className="measure-line"/><div className="measure-chip">YOUR MEASUREMENTS<br/><b>Fit made personal</b></div><div className="shape-abstract">✿</div></div><div className="feature-copy"><span className="eyebrow">A FIT THAT FEELS LIKE YOU</span><h2>Meet your<br/><i>best-fitting self.</i></h2><p>Explore a more thoughtful shopping experience with virtual fitting tools and custom body measurements.</p><Link className="button button-pink" href="/virtual-try-on">Discover the experience <ArrowRight size={16}/></Link></div></section>
 <section className="section-wrap"><div className="section-heading"><div><span className="eyebrow">FIND YOUR EVERYDAY FAVOURITE</span><h2>Explore Our <i>Collections</i></h2><p>Styles for every age, every mood, every you.</p></div><Link href="/shop" className="text-link">View all collections <ArrowRight size={15}/></Link></div><div className="category-grid">{categories.map((c,i)=><Link href={`/shop?category=${c.name.toLowerCase()}`} className={`category-tile tile-${i}`} key={c.name}><div className="category-art"><Image src={categoryImages[c.name]} alt={`${c.name} collection`} fill sizes="(max-width: 650px) 50vw, 25vw" className="category-image" /><small>COLLECTION {`0${i+1}`}</small></div><div className="category-caption"><h3>{c.name} <span>↗</span></h3><p>{c.note}</p></div></Link>)}</div></section>
 <section className="section-wrap featured-section"><div className="section-heading"><div><span className="eyebrow">A FIRST LOOK AT THE COLLECTION</span><h2>Meet the <i>pieces.</i></h2><p>Explore the first Fitfashion product edit.</p></div><Link href="/shop" className="text-link">Shop all 28 styles <ArrowRight size={15}/></Link></div><div className="product-grid">{featuredProducts.map((product)=><ProductCard key={product.id} product={product}/>)}</div><p className="catalog-disclaimer">Product pricing and size information will be added once confirmed.</p></section>
 <section className="try-strip"><div className="try-icon"><Ruler size={28}/></div><div><span className="eyebrow">YOUR BODY. YOUR MEASUREMENTS.</span><h2>Not sure about your size?</h2><p>Let’s find a fit that feels just right.</p></div><Link href="/measurements" className="button button-dark">Find my fit <ArrowRight size={16}/></Link></section>
 <section className="section-wrap testimonials"><div className="section-heading"><div><span className="eyebrow">KIND WORDS, REAL FEELINGS</span><h2>What our community <i>says</i></h2></div></div><div className="quote-grid"><blockquote>“Finally, shopping feels a little more personal. I love how easy it is to find my style.”<b>— Fitfashion community</b></blockquote><blockquote>“The whole experience feels thoughtful, calm, and refreshingly simple.”<b>— Fitfashion community</b></blockquote><blockquote>“A little reminder that great style starts with feeling good in what you wear.”<b>— Fitfashion community</b></blockquote></div></section>
 </>}
