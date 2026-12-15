'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';

type Feedback = {
  id: string;
  customer_name: string;
  rating: number;
  message: string;
  created_at: string;
};

const initialFeedback = [
  { language: 'vi' as const, quote: 'Website mua sắm này thực sự ấn tượng :0', customer: 'Nguyễn Minh Anh' },
  { language: 'vi' as const, quote: 'Mình từng mua quần áo trên các sàn thương mại điện tử khác nhưng thường không biết khi mặc lên sẽ vừa vặn như thế nào. Ảnh sản phẩm đôi khi bị chỉnh sáng quá mức nên màu sắc ngoài đời trông khác. Tính năng thử đồ ảo của website này thực sự hữu ích.', customer: 'Trần Gia Hân' },
  { language: 'en' as const, quote: "Thanks to Thuy for recommending this website. I'm going to keep using it for life!", customer: 'Emma Wilson' },
  { language: 'vi' as const, quote: 'Rất tốt — mình đã mua sắm ở đây vài lần và đều hài lòng với những món đồ đã mua.', customer: 'Lê Quốc Bảo' },
  { language: 'vi' as const, quote: 'Đây là một cửa hàng trực tuyến, nhưng các tính năng thực sự sáng tạo và hữu ích. Mình hy vọng sẽ có thêm nhiều cửa hàng tham gia để khách hàng có thêm nhiều lựa chọn.', customer: 'Phạm Khánh Linh' },
  { language: 'en' as const, quote: 'I hope you launch an app too! It would make shopping even more convenient.', customer: 'Olivia Parker' },
];

export function CustomerFeedback() {
  const [items, setItems] = useState<Feedback[]>([]);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function loadFeedback() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from('customer_feedback')
        .select('id, customer_name, rating, message, created_at')
        .order('created_at', { ascending: false })
        .limit(6);
      if (!error && active && data) setItems(data);
    }
    void loadFeedback();
    return () => { active = false; };
  }, []);

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || submitting) return;
    setSubmitting(true);
    setNotice('');
    const cleanName = name.trim();
    const cleanMessage = message.trim();
    const { data, error } = await supabase
      .from('customer_feedback')
      .insert({ customer_name: cleanName, rating, message: cleanMessage })
      .select('id, customer_name, rating, message, created_at')
      .single();
    if (error || !data) {
      setNotice('We could not submit your feedback. Please try again in a moment.');
    } else {
      setItems((current) => [data, ...current].slice(0, 6));
      setName('');
      setMessage('');
      setRating(5);
      setNotice('Thank you! Your feedback has been shared with the Fitfashion community.');
    }
    setSubmitting(false);
  }

  return (
    <>
      <div className="quote-grid">
        {items.map((item) => (
          <blockquote key={item.id} className="customer-feedback-live">
            <span className="feedback-stars" aria-label={`${item.rating} out of 5 stars`}>{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</span>
            “{item.message}”
            <b>— {item.customer_name}</b>
          </blockquote>
        ))}
        {initialFeedback.map((item) => (
          <blockquote key={item.customer} lang={item.language}>
            “{item.quote}”
            <b>— {item.customer}</b>
          </blockquote>
        ))}
      </div>

      <form className="home-feedback-form" onSubmit={submitFeedback}>
        <div className="home-feedback-heading">
          <span className="eyebrow">YOUR VOICE MATTERS</span>
          <h3>Share your <i>experience.</i></h3>
          <p>Tell us what you think about shopping with Fitfashion.</p>
        </div>
        <label>
          Your name
          <input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={60} required placeholder="Enter your name" />
        </label>
        <fieldset className="feedback-rating">
          <legend>Your rating</legend>
          <div role="radiogroup" aria-label="Your rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value} star${value > 1 ? 's' : ''}`} onClick={() => setRating(value)} className={value <= rating ? 'selected' : ''}>★</button>
            ))}
          </div>
        </fieldset>
        <label>
          Your feedback
          <textarea value={message} onChange={(event) => setMessage(event.target.value)} minLength={10} maxLength={600} required rows={4} placeholder="Share your experience with us..." />
          <small>{message.length}/600</small>
        </label>
        <div className="home-feedback-submit">
          <button className="button button-dark" type="submit" disabled={submitting || !supabase}>{submitting ? 'Submitting…' : 'Submit feedback'}</button>
          {notice && <p role="status" aria-live="polite">{notice}</p>}
        </div>
        <p className="feedback-privacy-note">By submitting, you agree that your feedback and display name may appear publicly on this page.</p>
      </form>
    </>
  );
}
