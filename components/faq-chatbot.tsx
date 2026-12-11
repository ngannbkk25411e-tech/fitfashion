'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Headset, MessageCircle, PackageCheck, Send, UserRound } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type ChatAction = {
  label: string;
  href: string;
};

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
  { label: 'Giá & khuyến mãi', value: 'Giá và khuyến mãi' },
  { label: 'Giao hàng & phí ship', value: 'Giao hàng và phí ship' },
  { label: 'Chính sách đổi trả', value: 'Chính sách đổi trả' },
  { label: 'Kiểm tra đơn hàng', value: 'Kiểm tra đơn hàng' },
  { label: 'Gặp nhân viên tư vấn', value: 'Gặp nhân viên tư vấn' }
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
    createMessage('bot', 'Dạ em chào anh/chị. Anh/chị cần hỗ trợ gì ạ?')
  ]);
  const [input, setInput] = useState('');
  const [awaitingOrderId, setAwaitingOrderId] = useState(false);
  const [processing, setProcessing] = useState(false);

  const addMessage = (message: ChatMessage) => {
    setMessages((current) => [...current, message]);
  };

  const askForOrderId = () => {
    setAwaitingOrderId(true);
    addMessage(createMessage(
      'bot',
      'Dạ anh/chị vui lòng cung cấp giúp em Mã đơn hàng, em kiểm tra tình trạng vận chuyển gửi mình ngay ạ!'
    ));
  };

  const checkOrder = async (orderId: string) => {
    if (!supabase) {
      addMessage(createMessage(
        'bot',
        'Dạ hiện tại em chưa thể kết nối hệ thống tra cứu. Anh/chị có thể kiểm tra đơn hàng trực tiếp tại trang Tracking Order nhé ạ.',
        [{ label: 'Track order', href: '/track-order?orderId=' + encodeURIComponent(orderId) }]
      ));
      return;
    }

    setProcessing(true);
    addMessage(createMessage('bot', 'Dạ em đang kiểm tra đơn hàng của mình, anh/chị chờ em một chút nhé.'));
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
          'Dạ em chưa tìm thấy đơn hàng có mã này. Anh/chị vui lòng kiểm tra lại Order ID giúp em nhé ạ, hoặc chọn Track order để thử lại.',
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
        'Dạ em đã tìm thấy đơn hàng ' + order.order_number + '.\nTrạng thái hiện tại: ' + status + '.\nNgày đặt hàng: ' + placedDate + '.',
        [{ label: 'View full tracking', href: '/track-order?orderId=' + encodeURIComponent(order.order_number) }]
      ));
    } catch {
      addMessage(createMessage(
        'bot',
        'Dạ hệ thống tra cứu đang tạm thời gián đoạn. Anh/chị vui lòng thử lại hoặc xem đơn hàng tại trang Tracking Order giúp em nhé ạ.',
        [{ label: 'Track order', href: '/track-order?orderId=' + encodeURIComponent(orderId) }]
      ));
    } finally {
      setProcessing(false);
    }
  };

  const replyToCustomer = async (rawText: string) => {
    const text = rawText.trim();
    const normalized = text.toLocaleLowerCase('vi-VN');

    if (awaitingOrderId) {
      setAwaitingOrderId(false);
      await checkOrder(text);
      return;
    }

    if (
      /gặp nhân viên|tư vấn viên|hotline|nhân viên tư vấn|người thật|tư vấn trực tiếp/.test(normalized)
    ) {
      addMessage(createMessage(
        'bot',
        'Dạ em đã ghi nhận yêu cầu của anh/chị. Hiện tại khung chat chưa kết nối trực tiếp với tư vấn viên; anh/chị vui lòng gọi Hotline 0985144746 trong giờ hỗ trợ (8h00 - 21h00) hoặc gửi email fitfashion.cskh@gmail.com để được hỗ trợ nhé ạ. Em cảm ơn anh/chị.',
        [
          { label: 'Call 0985144746', href: 'tel:+84985144746' },
          { label: 'Email customer care', href: 'mailto:fitfashion.cskh@gmail.com' }
        ]
      ));
      return;
    }

    if (/kiểm tra đơn|trạng thái đơn|đơn hàng.*đâu|theo dõi đơn|tra cứu đơn|order id|mã đơn/.test(normalized)) {
      askForOrderId();
      return;
    }

    if (normalized === 'giao hàng và phí ship' || normalized === 'giao hàng & phí ship') {
      addMessage(createMessage(
        'bot',
        'Dạ phí vận chuyển sẽ tùy thuộc vào phương thức giao hàng ạ. Giao hàng tiêu chuẩn thì mức phí sẽ là 35.000 VNĐ, còn hỏa tốc thì 50.000 VNĐ.\\n\\nThời gian giao hàng dự kiến:\\n• Nội thành: 1-2 ngày\\n• Tỉnh/Thành khác: 3-5 ngày\\n• Bên em có hỗ trợ ĐỒNG KIỂM khi nhận hàng nhé anh/chị!'
      ));
      return;
    }

    if (/phí ship|phí vận chuyển|ship bao nhiêu|tiền ship|giao hàng mất bao nhiêu/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'Dạ phí vận chuyển sẽ tùy thuộc vào phương thức giao hàng ạ. Giao hàng tiêu chuẩn thì mức phí sẽ là 35.000 VNĐ, còn hỏa tốc thì 50.000 VNĐ.'
      ));
      return;
    }

    if (/bao lâu|khi nào nhận|thời gian giao|mấy ngày.*nhận|giao hàng.*ngày/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'Thời gian giao hàng dự kiến:\n• Nội thành: 1-2 ngày\n• Tỉnh/Thành khác: 3-5 ngày\n• Bên em có hỗ trợ ĐỒNG KIỂM khi nhận hàng nhé anh/chị!'
      ));
      return;
    }

    if (/giao hàng|vận chuyển|đồng kiểm|ship/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'Dạ phí vận chuyển sẽ tùy thuộc vào phương thức giao hàng ạ. Giao hàng tiêu chuẩn thì mức phí sẽ là 35.000 VNĐ, còn hỏa tốc thì 50.000 VNĐ.\n\nThời gian giao hàng dự kiến:\n• Nội thành: 1-2 ngày\n• Tỉnh/Thành khác: 3-5 ngày\n• Bên em có hỗ trợ ĐỒNG KIỂM khi nhận hàng nhé anh/chị!'
      ));
      return;
    }

    if (/đổi trả|đổi hàng|trả hàng|hàng bị lỗi|lỗi sản xuất|giao sai|đổi size/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'Dạ bên em hỗ trợ đổi trả trong vòng 7 ngày kể từ khi nhận hàng nếu sản phẩm có lỗi từ nhà sản xuất hoặc giao sai mẫu ạ. Anh/chị vui lòng chụp hình/quay video sản phẩm lỗi và gửi kèm mã đơn hàng qua email fitfashion.cskh@gmail.com, nhân viên CSKH sẽ liên hệ hỗ trợ mình ngay ạ!',
        [
          { label: 'Call customer care', href: 'tel:+84985144746' },
          { label: 'Read return policy', href: '/policies#returns' }
        ]
      ));
      return;
    }

    if (/giảm giá|khuyến mãi|voucher|ưu đãi|sale|mã giảm/.test(normalized)) {
      addMessage(createMessage(
        'bot',
        'Dạ, hiện tại Fitfashion đang có sẵn những voucher, anh/chị có thể lưu voucher và áp dụng khi mua hàng ạ',
        [{ label: 'Explore vouchers', href: '/#voucher-home' }]
      ));
      return;
    }

    addMessage(createMessage(
      'bot',
      'Dạ em chưa tìm thấy câu trả lời phù hợp cho câu hỏi này. Anh/chị vui lòng chọn một chủ đề bên dưới hoặc kết nối trực tiếp với nhân viên hỗ trợ nhé ạ.',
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
