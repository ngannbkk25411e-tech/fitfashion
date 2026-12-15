import type { Metadata } from 'next';
import { Users, HeartHandshake, Sparkles } from 'lucide-react';
import { CustomerFeedback } from '@/components/customer-feedback';

export const metadata: Metadata = {
  title: 'Community | Fitfashion',
  description: 'Meet the Fitfashion community, share your style and discover real customer experiences.'
};

export default function CommunityPage() {
  return (
    <div className="page-shell community-page">
      <section className="community-intro">
        <span className="eyebrow">THE FITFASHION COMMUNITY</span>
        <h1>Style is better <i>together.</i></h1>
        <p>A space for the people who make Fitfashion what it is. Share your experience, celebrate personal style and inspire one another.</p>
      </section>

      <section aria-label="Community values" className="community-pillars">
        <article>
          <span><Users size={22}/></span>
          <h2>Real people</h2>
          <p>Stories and experiences shared by our community.</p>
        </article>
        <article>
          <span><HeartHandshake size={22}/></span>
          <h2>Shared experiences</h2>
          <p>Helpful thoughts from people who have tried Fitfashion.</p>
        </article>
        <article>
          <span><Sparkles size={22}/></span>
          <h2>Your style, your voice</h2>
          <p>Every perspective helps our community grow.</p>
        </article>
      </section>

      <section className="community-stories">
        <div className="community-section-heading">
          <span className="eyebrow">VOICES OF FITFASHION</span>
          <h2>Stories from <i>our community.</i></h2>
          <p>Read customer experiences and share your own with us.</p>
        </div>
        <CustomerFeedback/>
      </section>
    </div>
  );
}
