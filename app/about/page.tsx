import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Ruler, Shirt, Scan, Check, Sparkles, MoveUpRight } from 'lucide-react';

export default function About() {
  return (
    <main className="our-story-v2">
      <section className="os-hero">
        <div className="os-hero-copy">
          <span className="eyebrow">ABOUT US — FITFASHION</span>
          <h1>What will that dress<br /><i>look like on you?</i></h1>
          <p className="os-hero-tagline">Find Your Fit, Meet Your Style</p>
          <p className="os-hero-description">
            You’ve found a colour you love. Now picture where the hem will fall, which size works with your measurements, and which jacket would complete the look. With Fitfashion, you can try on an entire outfit at home before placing an order.
          </p>
          <div className="os-hero-actions">
            <Link href="/virtual-try-on" className="button button-dark">Explore the 3D fitting room <ArrowRight size={15}/></Link>
            <Link href="/shop" className="button button-outline">Explore styles</Link>
          </div>
        </div>

        <div className="os-hero-visual" aria-label="Illustration of a personalised fitting experience">
          <div className="os-model-stage">
            <span className="os-stage-label">YOUR FIT PREVIEW</span>
            <div className="os-model-halo"></div>
            <svg className="os-dress-model" viewBox="0 0 220 310" role="img" aria-label="Simple dress silhouette">
              <circle cx="110" cy="36" r="19" fill="#fffaf7" stroke="#526477" strokeWidth="2"/>
              <path d="M98 58 L84 72 L73 130 L88 136 L96 91 L96 145 L124 145 L124 91 L132 136 L147 130 L136 72 L122 58 Z" fill="#fffaf7" stroke="#526477" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M96 143 L124 143 L143 260 Q110 274 77 260 Z" fill="#efb8c4" stroke="#c77f91" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M96 145 L124 145 L132 167 L88 167 Z" fill="#f9e6e5" stroke="#c77f91" strokeWidth="1.5"/>
              <path d="M84 72 L73 130 M136 72 L147 130" stroke="#526477" strokeWidth="2" strokeLinecap="round"/>
              <path d="M96 58 L110 77 L124 58" fill="none" stroke="#526477" strokeWidth="1.5"/>
            </svg>
            <div className="os-vertical-measure"></div>
            <span className="os-measure-caption">A fit shaped around you</span>
          </div>

          <div className="os-measure-card">
            <div className="os-card-topline"><span><Ruler size={13}/> YOUR MEASUREMENTS</span><Sparkles size={14}/></div>
            <div className="os-measure-grid">
              <span>Height</span><b>Personal profile</b>
              <span>Bust · Waist · Hips</span><b>Body proportions</b>
            </div>
            <div className="os-card-foot"><Check size={12}/> A more personal fit preview</div>
          </div>

          <div className="os-garment-card">
            <div className="os-garment-icon"><Shirt size={43} strokeWidth={1.1}/></div>
            <span className="os-stage-label">STYLE DETAILS</span>
            <b>See the whole look</b>
            <small>Fit · Shape · Length</small>
            <div className="os-colour-dots"><i/><i/><i/></div>
          </div>
          <span className="os-hero-spark">✳</span>
        </div>
      </section>

      <section className="os-origin">
        <div className="os-fit-summary">
          <div className="os-summary-heading">
            <span className="eyebrow">A MORE THOUGHTFUL WAY TO SHOP</span>
            <span className="os-summary-spark"><Sparkles size={16}/></span>
          </div>
          <h3>Good fit is about more than a size label.</h3>
          <div className="os-summary-panels">
            <div className="os-summary-mini">
              <span className="os-mini-icon"><Ruler size={17}/></span>
              <div><b>Your measurements</b><small>Bust, waist and hips</small></div>
            </div>
            <div className="os-summary-mini">
              <span className="os-mini-icon os-mini-pink"><Shirt size={17}/></span>
              <div><b>Product size chart</b><small>Body range and garment dimensions</small></div>
            </div>
          </div>
          <div className="os-measure-bars">
            <div><span>Bust</span><i><b style={{width:'76%'}}/></i></div>
            <div><span>Waist</span><i><b style={{width:'58%'}}/></i></div>
            <div><span>Hips</span><i><b style={{width:'86%'}}/></i></div>
          </div>
          <p className="os-summary-note">Compare the details that matter to your fit.</p>
        </div>

        <div className="os-origin-copy">
          <span className="eyebrow">WHERE IT ALL BEGAN</span>
          <h2>Why did we start<br /><i>Fitfashion?</i></h2>
          <p>
            A dress that falls just below the knee on a model may reach the middle of your calf when you wear it. A pair of trousers may fit your waist in size S, while your hips fall into the size M range. And when a store is far away, trying on just a few pieces can take up an entire afternoon.
          </p>
          <p>
            Fitfashion grew out of moments like these. We want you to choose clothes based on <strong>your measurements, your body shape, and the way you love to dress</strong>. Whether you’re looking for a top for class or planning an outfit for graduation, you can take your time exploring the combinations you like right here on our website.
          </p>
        </div>
      </section>

      <section className="os-mission">
        <div className="os-mission-decoration os-mission-left">◇</div>
        <span className="eyebrow">OUR MISSION</span>
        <h2>More confidence in every <i>choice.</i></h2>
        <p>
          Fitfashion wants to help young people feel more confident when shopping for clothes and accessories online. We’re working towards a shopping experience where you can preview garments on a model shaped around your measurements, explore different outfit combinations, and check each product’s size chart before making a decision.
        </p>
        <div className="os-mission-decoration os-mission-right">✳</div>
      </section>

      <section className="os-fitting">
        <div className="os-section-heading">
          <span className="eyebrow">3D VIRTUAL FITTING ROOM</span>
          <h2>Your Fitfashion journey starts in the<br /><i>3D fitting room.</i></h2>
          <p>From your measurements to a look that feels right, take it one step at a time.</p>
        </div>
        <div className="os-step-grid">
          <article className="os-step-card">
            <div className="os-step-visual os-step-rose"><span>STEP 01</span><div><Scan size={34} strokeWidth={1.25}/></div></div>
            <h3>Create a model from your measurements.</h3>
            <p>Enter your height and measurements, such as bust, waist, and hips. You can also add your weight and adjust your model’s proportions to get a closer visual idea of how garments may look on your body.</p>
          </article>
          <article className="os-step-card">
            <div className="os-step-visual os-step-blue"><span>STEP 02</span><div><Shirt size={34} strokeWidth={1.25}/></div></div>
            <h3>Try on pieces and style them for the occasion.</h3>
            <p>A blazer could go with wide-leg trousers for a presentation, or with a skirt for graduation photos. Try both combinations and see which one feels more like you.</p>
          </article>
          <article className="os-step-card">
            <div className="os-step-visual os-step-sand"><span>STEP 03</span><div><Check size={34} strokeWidth={1.4}/></div></div>
            <h3>Check the size before you order.</h3>
            <p>A 3D preview helps you picture the fit and proportions. Each product’s size chart shows the suitable body measurement range and garment measurements, such as skirt length or trouser waist circumference.</p>
          </article>
        </div>
      </section>

      <section className="os-preview">
        <div className="os-preview-heading">
          <div>
            <span className="eyebrow">A CLOSER LOOK AT THE EXPERIENCE</span>
            <h2>Explore an outfit and <i>its fit details.</i></h2>
          </div>
          <span className="os-preview-pill"><Sparkles size={13}/> Made around your style</span>
        </div>
        <div className="os-preview-content">
          <div className="os-outfit-preview">
            <div className="os-outfit-images">
              <Image src="/products/Pastel Teddy Bear Outfit Display.png" alt="A coordinated pastel outfit" width={300} height={300}/>
              <Image src="/products/Thời trang pastel đáng yêu cho bé gái.png" alt="A soft pink outfit combination" width={300} height={300}/>
            </div>
            <div className="os-outfit-caption">
              <span className="eyebrow">STYLE INSPIRATION</span>
              <h3>Try a different point of view.</h3>
              <p>See how a complete look comes together, then explore the combinations that suit your occasion.</p>
            </div>
          </div>
          <div className="os-size-preview">
            <h3>What to compare before ordering</h3>
            <div className="os-size-row os-size-row-head"><span>BODY MEASUREMENTS</span><span>GARMENT MEASUREMENTS</span></div>
            <div className="os-size-row"><span>Bust</span><b>Skirt length</b></div>
            <div className="os-size-row"><span>Waist</span><b>Trouser waist</b></div>
            <div className="os-size-row"><span>Hips</span><b>Garment length</b></div>
            <div className="os-size-callout"><Ruler size={17}/><p>Every product page includes its own size chart, so you can review the relevant details before choosing.</p></div>
          </div>
        </div>
      </section>

      <section className="os-local-fashion">
        <div className="os-section-heading">
          <span className="eyebrow">THOUGHTFULLY SELECTED</span>
          <h2>From Vietnamese ateliers<br /><i>to your wardrobe.</i></h2>
        </div>
        <div className="os-local-grid">
          <article className="os-local-card">
            <div className="os-local-card-head"><span className="os-local-icon os-local-pink"><Sparkles size={19}/></span><span className="eyebrow">CURATED WITH CARE</span></div>
            <h3>Vietnamese makers, considered selections.</h3>
            <p>Fitfashion aims to work with Vietnamese garment workshops and fashion businesses to curate clothing and accessories for different occasions. Every product page presents the price, fabric, silhouette, and size chart, helping you compare before you choose.</p>
            <div className="os-tag-row"><span>Price transparency</span><span>Fabric details</span><span>Size information</span></div>
          </article>
          <article className="os-local-card">
            <div className="os-local-card-head"><span className="os-local-icon os-local-blue"><MoveUpRight size={19}/></span><span className="eyebrow">OUR BUSINESS MODEL</span></div>
            <h3>A direct connection with Fitfashion.</h3>
            <p>Fitfashion sells directly through its website using a <strong>B2C (business-to-consumer)</strong> model. You place your order with Fitfashion, and we are your point of contact for questions about products, sizing, or your order.</p>
            <div className="os-tag-row"><span>Direct ordering</span><span>Size guidance</span><span>Order support</span></div>
          </article>
        </div>
      </section>

      <section className="os-next">
        <span className="eyebrow">LOOKING AHEAD</span>
        <h2>A little idea can become<br /><i>your next favourite look.</i></h2>
        <div className="os-next-quote"><Sparkles size={13}/> “I need an outfit for my graduation photos.”</div>
        <p>
          We want you to be able to start with a simple thought and discover a few combinations worth trying. Our next step is to develop outfit recommendations based on occasion and personal preferences, helping you move from an idea to a complete look in the fitting room.
        </p>
        <Link href="/virtual-try-on" className="button button-pink">Explore the fitting room <ArrowRight size={15}/></Link>
      </section>
    </main>
  );
}
