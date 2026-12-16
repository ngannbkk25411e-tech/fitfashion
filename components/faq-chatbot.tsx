'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Headset, MessageCircle, Send, UserRound } from 'lucide-react';
import { useLocale } from '@/components/locale-provider';

type ChatAction = { label: string; href: string };
type ChatMessage = {
  id: number;
  sender: 'bot' | 'customer';
  text: string;
  actions?: ChatAction[];
};

const quickReplies = [
  { label: 'Prices & promotions', value: 'Prices and promotions' },
  { label: 'Delivery & shipping fees', value: 'Delivery and shipping fees' },
  { label: 'Returns & exchanges', value: 'Returns and exchanges' },
  { label: 'Track an order', value: 'Track my order' },
  { label: 'Speak to our team', value: 'Speak to a support representative' }
];

function createMessage(sender: ChatMessage['sender'], text: string, actions?: ChatAction[]): ChatMessage {
  return { id: Date.now() + Math.floor(Math.random() * 1000), sender, text, actions };
}

export function FAQChatbot() {
  const { locale } = useLocale();
  const [messages, setMessages] = useState<ChatMessage[]>([
    createMessage('bot', 'Hello! Welcome to Fitfashion. How can we help you today?')
  ]);
  const [input, setInput] = useState('');

  const addMessage = (message: ChatMessage) => setMessages((current) => [...current, message]);

  const replyToCustomer = (rawText: string) => {
    const normalized = rawText.trim().toLowerCase();

    if (/track.*order|tracking|order status|where is my order|order id|order number|theo dõi.*đơn|đơn hàng.*ở đâu|mã đơn hàng|tình trạng đơn hàng/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'To track your order, use the Track Order link in the footer. Open that page and enter your Order ID to view the latest status.',
        [{ label: 'Open Track Order', href: '/track-order' }]
      ));
      return;
    }

    if (/speak to (a )?(person|representative|human)|support agent|customer service|hotline|contact support|liên hệ.*(nhân viên|hỗ trợ)|gặp nhân viên|chăm sóc khách hàng|tư vấn viên/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'Please send your question to Email: fitfashion.cskh@gmail.com or contact our Hotline: 0985144746 for the fastest assistance!',
        [
          { label: 'Call 0985144746', href: 'tel:+84985144746' },
          { label: 'Email customer care', href: 'mailto:fitfashion.cskh@gmail.com' }
        ]
      ));
      return;
    }

    if (normalized === 'delivery and shipping fees' || normalized === 'delivery & shipping fees' || /phí vận chuyển|phí giao hàng|giao hàng mất bao lâu|thời gian giao hàng/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        (locale === 'vi' ? 'Phí vận chuyển tùy theo phương thức giao hàng: Giao hàng tiêu chuẩn là 35.000₫ và giao hàng nhanh là 50.000₫.\n\nThời gian giao hàng dự kiến:\n• Thành phố Hồ Chí Minh: 1–2 ngày\n• Các tỉnh, thành phố khác: 3–5 ngày\n• Bạn có thể kiểm tra hàng khi nhận.' : 'Shipping fees depend on the delivery method: Standard delivery is VND 35,000 and Express delivery is VND 50,000.\n\nEstimated delivery time:\n• Ho Chi Minh City: 1–2 days\n• Other provinces and cities: 3–5 days\n• You can inspect your order upon delivery.')
      ));
      return;
    }

    if (/shipping fee|delivery fee|how much.*ship|shipping cost|phí vận chuyển|phí giao hàng|chi phí giao hàng/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        (locale === 'vi' ? 'Phí vận chuyển tùy theo phương thức giao hàng: Giao hàng tiêu chuẩn là 35.000₫ và giao hàng nhanh là 50.000₫.' : 'Shipping fees depend on the delivery method: Standard delivery is VND 35,000 and Express delivery is VND 50,000.')
      ));
      return;
    }

    if (/how long|when will.*arrive|delivery time|how many days|when can i receive|bao lâu.*(nhận|giao)|khi nào.*(nhận|giao)|mấy ngày.*(nhận|giao)/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        (locale === 'vi' ? 'Thời gian giao hàng dự kiến:\n• Thành phố Hồ Chí Minh: 1–2 ngày\n• Các tỉnh, thành phố khác: 3–5 ngày\n• Bạn có thể kiểm tra hàng khi nhận.' : 'Estimated delivery time:\n• Ho Chi Minh City: 1–2 days\n• Other provinces and cities: 3–5 days\n• You can inspect your order upon delivery.')
      ));
      return;
    }

    if (/delivery|shipping|inspect.*delivery|ship|giao hàng|vận chuyển|kiểm tra.*nhận hàng/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        (locale === 'vi' ? 'Phí vận chuyển tùy theo phương thức giao hàng: Giao hàng tiêu chuẩn là 35.000₫ và giao hàng nhanh là 50.000₫.\n\nThời gian giao hàng dự kiến:\n• Thành phố Hồ Chí Minh: 1–2 ngày\n• Các tỉnh, thành phố khác: 3–5 ngày\n• Bạn có thể kiểm tra hàng khi nhận.' : 'Shipping fees depend on the delivery method: Standard delivery is VND 35,000 and Express delivery is VND 50,000.\n\nEstimated delivery time:\n• Ho Chi Minh City: 1–2 days\n• Other provinces and cities: 3–5 days\n• You can inspect your order upon delivery.')
      ));
      return;
    }

    if (/return|exchange|refund|damaged|defective|manufacturing defect|wrong item|wrong size|đổi trả|hoàn tiền|hàng.*lỗi|giao sai|sai kích cỡ|sai size/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'We accept returns or exchanges within 7 days of delivery for manufacturing defects or incorrect items. Please email photos or a video of the issue together with your Order ID to fitfashion.cskh@gmail.com. Our customer care team will assist you.',
        [
          { label: 'Call customer care', href: 'tel:+84985144746' },
          { label: 'Read return policy', href: '/policies#returns' }
        ]
      ));
      return;
    }

    if (/price|discount|promotion|voucher|offer|sale|promo code|coupon|giá|khuyến mãi|mã giảm|ưu đãi/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'Fitfashion currently offers vouchers that signed-in members can collect and apply at checkout.',
        [{ label: 'Explore vouchers', href: '/#voucher-home' }]
      ));
      return;
    }

    addMessage(createMessage(
      'bot',
      'I couldn’t find a suitable answer. Please choose one of the topics below or contact our customer care team.',
      [{ label: 'Contact an advisor', href: 'tel:+84985144746' }]
    ));
  };

  const handleQuickReply = (value: string) => {
    const displayValue = locale === 'vi' && value === 'Delivery and shipping fees' ? 'Giao hàng & phí vận chuyển' : value;
    addMessage(createMessage('customer', displayValue));
    replyToCustomer(displayValue);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = input.trim();
    if (!value) return;
    setInput('');
    addMessage(createMessage('customer', value));
    replyToCustomer(value);
  };

  return (
    <section className="faq-chat-shell" aria-label="Fitfashion FAQ chatbot">
      <div className="faq-chat-topbar">
        <div className="faq-chat-avatar"><Headset size={20}/></div>
        <div className="faq-chat-agent">
          <strong>Fitfashion Assistant</strong>
          <span><i/> Online support</span>
        </div>
        <span className="faq-chat-top-note">FAQ &amp; Help Center</span>
      </div>

      <div className="faq-chat-messages" aria-live="polite">
        {messages.map((message) => (
          <div className={'faq-chat-message-row ' + (message.sender === 'customer' ? 'customer' : 'bot')} key={message.id}>
            {message.sender === 'bot' && <span className="faq-chat-message-avatar"><MessageCircle size={14}/></span>}
            <div className="faq-chat-message-content">
              <div className="faq-chat-bubble">{message.text}</div>
              {message.actions && (
                <div className="faq-chat-actions">
                  {message.actions.map((action) => (
                    action.href.startsWith('/') ? (
                      <Link href={action.href} key={action.label} className="faq-chat-action-link">
                        {action.label}<ArrowRight size={13}/>
                      </Link>
                    ) : (
                      <a href={action.href} key={action.label} className="faq-chat-action-link">
                        {action.label}<ArrowRight size={13}/>
                      </a>
                    )
                  ))}
                </div>
              )}
            </div>
            {message.sender === 'customer' && <span className="faq-chat-customer-avatar"><UserRound size={14}/></span>}
          </div>
        ))}
      </div>

      <div className="faq-chat-quick-replies">
        <span>QUICK REPLIES</span>
        <div>
          {quickReplies.map((reply) => (
            <button type="button" key={reply.value} onClick={() => handleQuickReply(reply.value)}>
              {reply.label}
            </button>
          ))}
        </div>
      </div>

      <form className="faq-chat-input-row" onSubmit={handleSubmit}>
        <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Type your question here…" aria-label="Type your question"/>
        <button type="submit" aria-label="Send message" disabled={!input.trim()}><Send size={17}/></button>
      </form>
      <p className="faq-chat-footnote">Choose a quick reply or type a question to get started.</p>
    </section>
  );
}
