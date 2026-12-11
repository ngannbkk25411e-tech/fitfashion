import type { Metadata } from 'next';
import { FAQChatbot } from '@/components/faq-chatbot';
import { MessageCircle, Phone, Mail } from 'lucide-react';

export const metadata: Metadata = {
  title: 'FAQ & Help Center | Fitfashion',
  description: 'Get help with promotions, delivery, returns, order tracking and customer support at Fitfashion.'
};

export default function FAQPage() {
  return (
    <main className="page-shell faq-page">
      <div className="page-intro faq-page-intro">
        <span className="eyebrow">FITFASHION CUSTOMER CARE</span>
        <h1>FAQ &amp; <i>Help Center.</i></h1>
        <p>Need a hand? Chat with Fitfashion Assistant for quick answers about your shopping experience.</p>
      </div>

      <div className="faq-page-layout">
        <div className="faq-page-main">
          <div className="faq-chat-intro">
            <MessageCircle size={19}/>
            <div>
              <strong>How can we help you today?</strong>
              <span>Our assistant is ready to answer your questions.</span>
            </div>
          </div>
          <FAQChatbot/>
        </div>

        <aside className="faq-contact-card">
          <span className="eyebrow">NEED PERSONAL SUPPORT?</span>
          <h2>We’re here to <i>help.</i></h2>
          <p>For further assistance, contact our customer care team directly.</p>
          <a href="tel:+84985144746"><Phone size={16}/> 0985144746</a>
          <a href="mailto:fitfashion.cskh@gmail.com"><Mail size={16}/> fitfashion.cskh@gmail.com</a>
          <small>Customer support hours: 8:00 AM – 9:00 PM.</small>
        </aside>
      </div>
    </main>
  );
}
