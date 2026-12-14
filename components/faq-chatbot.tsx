'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Headset, MessageCircle, Send, UserRound } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type ChatAction = { label: string; href: string };
type ChatMessage = {
  id: number;
  sender: 'bot' | 'customer';
  text: string;
  actions?: ChatAction[];
};
type TrackedOrder = {
  order_number: string;
  status: string;
  payment_status: string;
  created_at: string;
};

const quickReplies = [
  { label: 'Prices & promotions', value: 'Prices and promotions' },
  { label: 'Delivery & shipping fees', value: 'Delivery and shipping fees' },
  { label: 'Returns & exchanges', value: 'Returns and exchanges' },
  { label: 'Track an order', value: 'Track my order' },
  { label: 'Speak to our team', value: 'Speak to a support representative' }
];

const deliveryStatuses: Record<string, string> = {
  pending: 'Pending confirmation',
  confirmed: 'Awaiting pickup',
  processing: 'Out for delivery',
  shipped: 'Out for delivery',
  delivered: 'Delivered successfully',
  cancelled: 'Cancelled',
  refunded: 'Refunded'
};

function createMessage(sender: ChatMessage['sender'], text: string, actions?: ChatAction[]): ChatMessage {
  return { id: Date.now() + Math.floor(Math.random() * 1000), sender, text, actions };
}

export function FAQChatbot() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    createMessage('bot', 'Hello! Welcome to Fitfashion. How can we help you today?')
  ]);
  const [input, setInput] = useState('');
  const [awaitingOrderId, setAwaitingOrderId] = useState(false);
  const [processing, setProcessing] = useState(false);

  const addMessage = (message: ChatMessage) => setMessages((current) => [...current, message]);

  const askForOrderId = () => {
    setAwaitingOrderId(true);
    addMessage(createMessage('bot', 'Please enter your Order ID and I’ll check the latest delivery status for you.'));
  };

  const checkOrder = async (orderId: string) => {
    if (!supabase) {
      addMessage(createMessage(
        'bot',
        'The tracking service is temporarily unavailable. You can check your order directly on the Track Order page.',
        [{ label: 'Track order', href: '/track-order?orderId=' + encodeURIComponent(orderId) }]
      ));
      return;
    }

    setProcessing(true);
    addMessage(createMessage('bot', 'I’m checking your order now. One moment, please.'));
    try {
      const { data, error } = await supabase.functions.invoke('order-api', {
        body: { action: 'track-order', orderNumber: orderId }
      });
      if (error) throw error;

      const orders = Array.isArray(data?.orders) ? data.orders as TrackedOrder[] : [];
      const order = orders[0];
      if (!order) {
        addMessage(createMessage(
          'bot',
          'I couldn’t find an order with that ID. Please check the Order ID and try again, or use the Track Order page.',
          [{ label: 'Track order', href: '/track-order?orderId=' + encodeURIComponent(orderId) }]
        ));
        return;
      }

      const status = deliveryStatuses[order.status] ?? order.status;
      const placedDate = new Date(order.created_at).toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric'
      });
      addMessage(createMessage(
        'bot',
        'I found order ' + order.order_number + '.\nCurrent status: ' + status + '.\nOrder date: ' + placedDate + '.',
        [{ label: 'View full tracking', href: '/track-order?orderId=' + encodeURIComponent(order.order_number) }]
      ));
    } catch {
      addMessage(createMessage(
        'bot',
        'The tracking service is temporarily unavailable. Please try again or visit the Track Order page.',
        [{ label: 'Track order', href: '/track-order?orderId=' + encodeURIComponent(orderId) }]
      ));
    } finally {
      setProcessing(false);
    }
  };

  const replyToCustomer = async (rawText: string) => {
    const text = rawText.trim();
    const normalized = text.toLowerCase();

    if (awaitingOrderId) {
      setAwaitingOrderId(false);
      await checkOrder(text);
      return;
    }

    if (/speak to (a )?(person|representative|human)|support agent|customer service|hotline|contact support/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'Our chat is not currently connected to a live representative. Please call 0985144746 during support hours (8:00 AM–9:00 PM) or email fitfashion.cskh@gmail.com for assistance.',
        [
          { label: 'Call 0985144746', href: 'tel:+84985144746' },
          { label: 'Email customer care', href: 'mailto:fitfashion.cskh@gmail.com' }
        ]
      ));
      return;
    }

    if (/track.*order|order status|where is my order|order id|order number/.test(normalized)) {
      askForOrderId();
      return;
    }

    if (normalized === 'delivery and shipping fees' || normalized === 'delivery & shipping fees') {
      addMessage(createMessage(
        'bot',
        'Shipping fees depend on the delivery method: Standard delivery is VND 35,000 and Express delivery is VND 50,000.\n\nEstimated delivery time:\n• Ho Chi Minh City: 1–2 days\n• Other provinces and cities: 3–5 days\n• You can inspect your order upon delivery.'
      ));
      return;
    }

    if (/shipping fee|delivery fee|how much.*ship|shipping cost/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'Shipping fees depend on the delivery method: Standard delivery is VND 35,000 and Express delivery is VND 50,000.'
      ));
      return;
    }

    if (/how long|when will.*arrive|delivery time|how many days|when can i receive/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'Estimated delivery time:\n• Ho Chi Minh City: 1–2 days\n• Other provinces and cities: 3–5 days\n• You can inspect your order upon delivery.'
      ));
      return;
    }

    if (/delivery|shipping|inspect.*delivery|ship/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'Shipping fees depend on the delivery method: Standard delivery is VND 35,000 and Express delivery is VND 50,000.\n\nEstimated delivery time:\n• Ho Chi Minh City: 1–2 days\n• Other provinces and cities: 3–5 days\n• You can inspect your order upon delivery.'
      ));
      return;
    }

    if (/return|exchange|refund|damaged|defective|manufacturing defect|wrong item|wrong size/.test(normalized)) {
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

    if (/price|discount|promotion|voucher|offer|sale|promo code|coupon/.test(normalized)) {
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

  const handleQuickReply = async (value: string) => {
    if (processing) return;
    addMessage(createMessage('customer', value));
    await replyToCustomer(value);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = input.trim();
    if (!value || processing) return;
    setInput('');
    addMessage(createMessage('customer', value));
    await replyToCustomer(value);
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
        {processing && <div className="faq-chat-typing">Fitfashion Assistant is checking…</div>}
      </div>

      <div className="faq-chat-quick-replies">
        <span>QUICK REPLIES</span>
        <div>
          {quickReplies.map((reply) => (
            <button type="button" key={reply.value} disabled={processing} onClick={() => handleQuickReply(reply.value)}>
              {reply.label}
            </button>
          ))}
        </div>
      </div>

      <form className="faq-chat-input-row" onSubmit={handleSubmit}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={awaitingOrderId ? 'Enter your Order ID…' : 'Type your question here…'}
          aria-label={awaitingOrderId ? 'Enter your Order ID' : 'Type your question'}
          disabled={processing}
        />
        <button type="submit" aria-label="Send message" disabled={processing || !input.trim()}>
          <Send size={17}/>
        </button>
      </form>
      <p className="faq-chat-footnote">
        {awaitingOrderId ? 'Please enter the Order ID shown after checkout or in your Profile.' : 'Choose a quick reply or type a question to get started.'}
      </p>
    </section>
  );
}
