import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Ruler, Shirt, Scan, Check, Sparkles } from 'lucide-react';

export default function About() {
  return (
    <main className="story-clean">
      <section className="story-clean-hero">
        <div className="story-clean-hero-copy">
          <span className="eyebrow">ABOUT US · FITFASHION</span>
          <h1>What will that dress<br /><i>look like on you?</i></h1>
          <p className="story-clean-tagline">Find Your Fit, Meet Your Style</p>
          <p className="story-clean-lead">
            You’ve found a colour you love. Now picture where the hem will fall, which size works with your measurements, and which jacket would complete the look. With Fitfashion, you can try on an entire outfit at home before placing an order.
          </p>
          <div className="story-clean-actions">
            <Link href="/virtual-try-on" className="button button-dark">Explore the 3D fitting room <ArrowRight size={15}/></Link>
            <Link href="/shop" className="button button-outline">Explore styles</Link>
          </div>
        </div>
        <div className="story-clean-hero-visual">
          <div className="story-clean-image story-clean-image-main">
            <Image src="/products/Minimalistische Modeausstellung im Pastellblau.png" alt="Navy overshirt and cream trousers outfit display" fill priority sizes="(max-width: 760px) 90vw, 42vw"/>
          </div>
          <div className="story-clean-image story-clean-image-secondary">
            <Image src="/products/Thời trang xuân pastel thanh lịch.png" alt="Elegant pastel blouse and skirt outfit with a pink handbag" fill sizes="(max-width: 760px) 44vw, 20vw"/>
          </div>
          <div className="story-clean-visual-caption"><Sparkles size={14}/> Your style, your way</div>
        </div>
      </section>

      <section className="story-clean-origin">
        <div className="story-clean-origin-heading">
          <span className="eyebrow">WHY WE STARTED</span>
          <h2>Why did we start <i>Fitfashion?</i></h2>
        </div>
        <div className="story-clean-origin-copy">
          <p>
            A dress that falls just below the knee on a model may reach the middle of your calf when you wear it. A pair of trousers may fit your waist in size S, while your hips fall into the size M range. And when a store is far away, trying on just a few pieces can take up an entire afternoon.
          </p>
          <p>
            Fitfashion grew out of moments like these. We want you to choose clothes based on <strong>your measurements, your body shape, and the way you love to dress</strong>. Whether you’re looking for a top for class or planning an outfit for graduation, you can take your time exploring the combinations you like right here on our website.
          </p>
        </div>
      </section>

      <section className="story-clean-mission">
        <span className="eyebrow">OUR MISSION</span>
        <h2>More confidence in every <i>choice.</i></h2>
        <p>
          Fitfashion wants to help young people feel more confident when shopping for clothes and accessories online. We’re working towards a shopping experience where you can preview garments on a model shaped around your measurements, explore different outfit combinations, and check each product’s size chart before making a decision.
        </p>
      </section>

      <section className="story-clean-steps-section">
        <div className="story-clean-section-heading">
          <span className="eyebrow">3D VIRTUAL FITTING ROOM</span>
          <h2>Your journey starts in the<br /><i>3D fitting room.</i></h2>
          <p>Three simple steps to make your next outfit feel more personal.</p>
        </div>
        <div className="story-clean-steps">
          <article className="story-clean-step">
            <div className="story-clean-step-icon story-clean-pink"><Scan size={29}/></div>
            <span className="story-clean-step-number">STEP 01</span>
            <h3>Create a model from your measurements.</h3>
            <p>Enter your height and measurements, such as bust, waist, and hips. You can also add your weight and adjust your model’s proportions to get a closer visual idea of how garments may look on your body.</p>
          </article>
          <article className="story-clean-step">
            <div className="story-clean-step-icon story-clean-blue"><Shirt size={29}/></div>
            <span className="story-clean-step-number">STEP 02</span>
            <h3>Try on pieces and style them for the occasion.</h3>
            <p>A blazer could go with wide-leg trousers for a presentation, or with a skirt for graduation photos. Try both combinations and see which one feels more like you.</p>
          </article>
          <article className="story-clean-step">
            <div className="story-clean-step-icon story-clean-sand"><Check size={29}/></div>
            <span className="story-clean-step-number">STEP 03</span>
            <h3>Check the size before you order.</h3>
            <p>A 3D preview helps you picture the fit and proportions. Each product’s size chart shows the suitable body measurement range and garment measurements, such as skirt length or trouser waist circumference.</p>
          </article>
        </div>
      </section>

      <section className="story-clean-preview">
        <div className="story-clean-preview-heading">
          <div>
            <span className="eyebrow">A MORE INFORMED CHOICE</span>
            <h2>See the outfit. <i>Check the details.</i></h2>
          </div>
          <p>Explore outfit combinations and review the measurements that matter before ordering.</p>
        </div>
        <div className="story-clean-preview-content">
          <div className="story-clean-preview-images">
            <div className="story-clean-preview-image story-clean-preview-image-one">
              <Image src="/products/Minimalistische Modeausstellung im Pastellblau.png" alt="Navy and cream outfit inspiration" fill sizes="(max-width: 760px) 80vw, 26vw"/>
            </div>
            <div className="story-clean-preview-image story-clean-preview-image-two">
              <Image src="/products/Thời trang xuân pastel thanh lịch.png" alt="Pastel spring blouse and skirt outfit inspiration" fill sizes="(max-width: 760px) 80vw, 26vw"/>
            </div>
          </div>
          <div className="story-clean-size-panel">
            <div className="story-clean-size-heading"><Ruler size={18}/><h3>What to compare before ordering</h3></div>
            <div className="story-clean-size-row story-clean-size-row-head"><span>BODY MEASUREMENTS</span><span>GARMENT MEASUREMENTS</span></div>
            <div className="story-clean-size-row"><span>Bust</span><b>Garment width</b></div>
            <div className="story-clean-size-row"><span>Waist</span><b>Trouser waist</b></div>
            <div className="story-clean-size-row"><span>Hips</span><b>Skirt or trouser length</b></div>
            <p>Every product page includes its own size chart, so you can review the relevant details before choosing.</p>
          </div>
        </div>
      </section>

      <section className="story-clean-local">
        <div className="story-clean-section-heading">
          <span className="eyebrow">OUR SELECTION & APPROACH</span>
          <h2>From Vietnamese ateliers<br /><i>to your wardrobe.</i></h2>
        </div>
        <div className="story-clean-local-grid">
          <article className="story-clean-local-card">
            <span className="story-clean-local-icon story-clean-pink"><Sparkles size={20}/></span>
            <span className="eyebrow">CURATED WITH CARE</span>
            <h3>Thoughtfully selected for different occasions.</h3>
            <p>Fitfashion aims to work with Vietnamese garment workshops and fashion businesses to curate clothing and accessories for different occasions. Every product page presents the price, fabric, silhouette, and size chart, helping you compare before you choose.</p>
          </article>
          <article className="story-clean-local-card">
            <span className="story-clean-local-icon story-clean-blue"><ArrowRight size={20}/></span>
            <span className="eyebrow">OUR BUSINESS MODEL</span>
            <h3>A direct connection with Fitfashion.</h3>
            <p>Fitfashion sells directly through its website using a <strong>B2C (business-to-consumer)</strong> model. You place your order with Fitfashion, and we are your point of contact for questions about products, sizing, or your order.</p>
          </article>
        </div>
      </section>

      <section className="story-clean-next">
        <span className="eyebrow">WHAT COMES NEXT</span>
        <h2>A little idea can become<br /><i>your next favourite look.</i></h2>
        <p>
          We want you to be able to start with a simple thought—<em>“I need an outfit for my graduation photos”</em>—and discover a few combinations worth trying. Our next step is to develop outfit recommendations based on occasion and personal preferences, helping you move from an idea to a complete look in the fitting room.
        </p>
        <Link href="/virtual-try-on" className="button button-pink">Discover your fit <ArrowRight size={15}/></Link>
      </section>
    </main>
  );
}
