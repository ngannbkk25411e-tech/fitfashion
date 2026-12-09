import Link from 'next/link';

export default function About() {
  return (
    <div className="our-story-page">
      <section className="story-hero">
        <div className="story-hero-copy">
          <span className="eyebrow">THE FITFASHION STORY</span>
          <h1>What will that dress<br /><i>look like on you?</i></h1>
          <p className="story-hero-tagline">Find Your Fit, Meet Your Style</p>
          <p className="story-hero-description">
            You’ve found a colour you love. Now imagine where the hem would fall, which size would work best for your measurements, and which jacket would complete the look. With Fitfashion, you can try on an entire outfit at home before placing an order.
          </p>
          <div className="story-hero-actions">
            <Link href="/virtual-try-on" className="button button-pink">Explore the fitting room</Link>
            <Link href="/shop" className="button button-outline">Explore styles</Link>
          </div>
        </div>
        <div className="story-hero-note">
          <span className="story-note-mark">✳</span>
          <p>Style should feel<br /><i>like it was made for you.</i></p>
        </div>
      </section>

      <section className="story-section story-origin">
        <div className="story-section-heading">
          <span className="eyebrow">WHY WE STARTED</span>
          <h2>Why did we start <i>Fitfashion?</i></h2>
        </div>
        <div className="story-prose">
          <p>
            A dress that falls just below the knee on a model may reach the middle of your calf when you wear it. A pair of trousers may fit your waist in size S, while your hips fall into the size M range. And when a store is far away, trying on just a few pieces can take up an entire afternoon.
          </p>
          <p>
            Fitfashion grew out of moments like these. We want you to choose clothes based on <strong>your measurements, your body shape, and the way you love to dress</strong>. Whether you’re looking for a top for class or planning an outfit for graduation, you can take your time exploring the combinations you like right here on our website.
          </p>
        </div>
      </section>

      <section className="story-mission">
        <div className="story-mission-label">
          <span className="eyebrow">OUR MISSION</span>
          <span className="story-mission-symbol">F.</span>
        </div>
        <div className="story-mission-copy">
          <h2>More confidence in every <i>choice.</i></h2>
          <p>
            Fitfashion wants to help young people feel more confident when shopping for clothes and accessories online. We’re working towards a shopping experience where you can preview garments on a model shaped around your measurements, explore different outfit combinations, and check each product’s size chart before making a decision.
          </p>
        </div>
      </section>

      <section className="story-section story-fitting-room">
        <div className="story-section-heading story-centered-heading">
          <span className="eyebrow">A MORE PERSONAL WAY TO DRESS</span>
          <h2>Your journey starts in the<br /><i>3D fitting room.</i></h2>
          <p>From your measurements to a look that feels right, take it one step at a time.</p>
        </div>
        <div className="story-steps">
          <article className="story-step-card">
            <span className="story-step-number">01</span>
            <span className="story-step-icon">↗</span>
            <h3>Create a model from your measurements</h3>
            <p>
              Enter your height and measurements, such as bust, waist, and hips. You can also add your weight and adjust your model’s proportions to get a closer visual idea of how garments may look on your body.
            </p>
          </article>
          <article className="story-step-card">
            <span className="story-step-number">02</span>
            <span className="story-step-icon">✳</span>
            <h3>Try on pieces and style them for the occasion</h3>
            <p>
              A blazer could go with wide-leg trousers for a presentation, or with a skirt for graduation photos. Try both combinations and see which one feels more like you.
            </p>
          </article>
          <article className="story-step-card">
            <span className="story-step-number">03</span>
            <span className="story-step-icon">✓</span>
            <h3>Check the size before you order</h3>
            <p>
              A 3D preview helps you picture the fit and proportions. Each product’s size chart shows the suitable body measurement range and garment measurements, such as skirt length or trouser waist circumference.
            </p>
          </article>
        </div>
      </section>

      <section className="story-section story-local-fashion">
        <div className="story-local-heading">
          <span className="eyebrow">THOUGHTFULLY SELECTED</span>
          <h2>From Vietnamese ateliers<br /><i>to your wardrobe.</i></h2>
        </div>
        <div className="story-local-copy">
          <p>
            Fitfashion aims to work with Vietnamese garment workshops and fashion businesses to curate clothing and accessories for different occasions. Every product page presents the price, fabric, silhouette, and size chart, helping you compare before you choose.
          </p>
          <p>
            Fitfashion sells directly through its website using a <strong>B2C (business-to-consumer)</strong> model. You place your order with Fitfashion, and we are your point of contact for questions about products, sizing, or your order.
          </p>
        </div>
      </section>

      <section className="story-next">
        <span className="eyebrow">WHAT COMES NEXT</span>
        <h2>A little idea can become<br /><i>your next favourite look.</i></h2>
        <p>
          We want you to be able to start with a simple thought—<em>“I need an outfit for my graduation photos”</em>—and discover a few combinations worth trying. Our next step is to develop outfit recommendations based on occasion and personal preferences, helping you move from an idea to a complete look in the fitting room.
        </p>
        <Link href="/virtual-try-on" className="button button-dark">Discover your fit</Link>
      </section>
    </div>
  );
}
