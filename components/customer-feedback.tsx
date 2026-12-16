'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';
import { useLocale } from '@/components/locale-provider';

type Feedback = {
  id: string;
  customer_name: string;
  rating: number;
  message: string;
  media_url: string | null;
  media_type: string | null;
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
  const { locale } = useLocale();
  const t = (english: string, vietnamese: string) => locale === 'vi' ? vietnamese : english;
  const [items, setItems] = useState<Feedback[]>([]);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [media, setMedia] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function loadFeedback() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from('customer_feedback')
        .select('id, customer_name, rating, message, media_url, media_type, created_at')
        .order('created_at', { ascending: false })
        .limit(6);
      if (!error && active && data) setItems(data);
    }
    void loadFeedback();
    return () => { active = false; };
  }, []);

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!supabase || submitting) return;
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user || authData.user.is_anonymous) {
      setNotice(locale === 'vi' ? 'Bạn cần đăng nhập để có thể gửi feedback.' : 'You need to log in to send feedback.');
      return;
    }
    const { data: purchaseHistory, error: purchaseError } = await supabase
      .from('orders')
      .select('id')
      .eq('user_id', authData.user.id)
      .or('payment_status.eq.paid,status.in.(shipped,delivered,completed)')
      .limit(1);
    if (purchaseError || !purchaseHistory?.length) {
      setNotice(locale === 'vi' ? 'Bạn sẽ có thể gửi feedback sau khi đã mua hàng.' : 'You can send feedback after purchasing products.');
      return;
    }
    if (!form.reportValidity()) return;
    if (media && media.size > 30 * 1024 * 1024) {
      setNotice(t('Please choose a file smaller than 30 MB.', 'Vui lòng chọn tệp có dung lượng nhỏ hơn 30 MB.'));
      return;
    }
    setSubmitting(true);
    setNotice('');
    const cleanName = name.trim();
    const cleanMessage = message.trim();
    let mediaUrl: string | null = null;
    let mediaType: string | null = null;
    let uploadedPath: string | null = null;
    if (media) {
      const safeExtension = media.name.split('.').pop()?.toLowerCase() || 'file';
      uploadedPath = `submissions/${crypto.randomUUID()}.${safeExtension}`;
      const { error: uploadError } = await supabase.storage
        .from('feedback-media')
        .upload(uploadedPath, media, { contentType: media.type, upsert: false });
      if (uploadError) {
        setNotice(t('Your media could not be uploaded. Please try another file.', 'Không thể tải tệp lên. Vui lòng thử lại bằng một tệp khác.'));
        setSubmitting(false);
        return;
      }
      mediaUrl = supabase.storage.from('feedback-media').getPublicUrl(uploadedPath).data.publicUrl;
      mediaType = media.type.startsWith('video/') ? 'video' : 'image';
    }
    const { data, error } = await supabase
      .from('customer_feedback')
      .insert({ user_id: authData.user.id, customer_name: cleanName, rating, message: cleanMessage, media_url: mediaUrl, media_type: mediaType })
      .select('id, customer_name, rating, message, media_url, media_type, created_at')
      .single();
    if (error || !data) {
      if (uploadedPath) await supabase.storage.from('feedback-media').remove([uploadedPath]);
      setNotice(t('We could not submit your feedback. Please try again in a moment.', 'Không thể gửi đánh giá. Vui lòng thử lại sau ít phút.'));
    } else {
      setItems((current) => [data, ...current].slice(0, 6));
      setName('');
      setMessage('');
      setMedia(null);
      setMediaPreview('');
      setRating(5);
      setNotice(t('Thank you! Your feedback has been shared with the Fitfashion community.', 'Cảm ơn bạn! Đánh giá của bạn đã được chia sẻ với cộng đồng Fitfashion.'));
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
            {item.media_url && item.media_type === 'image' && <img className="feedback-media-preview" src={item.media_url} alt={`Feedback from ${item.customer_name}`} loading="lazy" />}
            {item.media_url && item.media_type === 'video' && <video className="feedback-media-preview" src={item.media_url} controls preload="metadata" />}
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

      <form className="home-feedback-form" noValidate onSubmit={submitFeedback}>
        <div className="home-feedback-heading">
          <span className="eyebrow">{t('YOUR VOICE MATTERS', 'Ý KIẾN CỦA BẠN RẤT QUAN TRỌNG')}</span>
          <h3>{t('Share your', 'Chia sẻ')} <i>{t('experience.', 'trải nghiệm.')}</i></h3>
          <p>{t('Tell us what you think about shopping with Fitfashion.', 'Hãy chia sẻ cảm nhận của bạn về trải nghiệm mua sắm tại Fitfashion.')}</p>
        </div>
        <label>
          {t('Your name', 'Tên của bạn')}
          <input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={60} required placeholder={t("Enter your name", "Nhập tên của bạn")} />
        </label>
        <fieldset className="feedback-rating">
          <legend>{t('Your rating', 'Đánh giá của bạn')}</legend>
          <div role="radiogroup" aria-label={t("Your rating", "Đánh giá của bạn")}>
            {[1, 2, 3, 4, 5].map((value) => (
              <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value} star${value > 1 ? 's' : ''}`} onClick={() => setRating(value)} className={value <= rating ? 'selected' : ''}>★</button>
            ))}
          </div>
        </fieldset>
        <label>
          {t('Your feedback', 'Nội dung đánh giá')}
          <textarea value={message} onChange={(event) => setMessage(event.target.value)} minLength={10} maxLength={600} required rows={4} placeholder={t("Share your experience with us...", "Chia sẻ trải nghiệm của bạn...")} />
          <small>{message.length}/600 {t('characters', 'ký tự')}</small>
        </label>
        <label className="feedback-media-upload">
          {t('Add a photo or video (optional)', 'Thêm ảnh hoặc video (không bắt buộc)')}
          <span className="feedback-file-picker">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
              aria-label={t('Choose a photo or video', 'Chọn ảnh hoặc video')}
              onChange={(event) => {
                const selected = event.target.files?.[0] || null;
                setMedia(selected);
                setMediaPreview(selected ? URL.createObjectURL(selected) : '');
              }}
            />
            <span className="feedback-file-button">{t('Choose file', 'Chọn tệp')}</span>
            <span className="feedback-file-name">{media?.name ?? t('No file chosen', 'Chưa có tệp nào được chọn')}</span>
          </span>
          <small>{t('JPG, PNG, WebP, GIF, MP4, WebM or MOV · Maximum 30 MB', 'Định dạng JPG, PNG, WebP, GIF, MP4, WebM hoặc MOV · Tối đa 30 MB')}</small>
          {mediaPreview && media && (
            media.type.startsWith('video/')
              ? <video className="feedback-upload-preview" src={mediaPreview} controls />
              : <img className="feedback-upload-preview" src={mediaPreview} alt="Selected feedback preview" />
          )}
          {media && <button type="button" className="feedback-remove-media" onClick={() => { setMedia(null); setMediaPreview(''); }}>{t('Remove attachment', 'Xóa tệp đính kèm')}</button>}
        </label>
        <div className="home-feedback-submit">
          <button className="button button-dark" type="submit" disabled={submitting || !supabase}>{submitting ? t('Submitting…', 'Đang gửi…') : t('Submit feedback', 'Gửi đánh giá')}</button>
          {notice && <p role="status" aria-live="polite">{notice}</p>}
        </div>
        <p className="feedback-privacy-note">{t('By submitting, you agree that your feedback and display name may appear publicly on this page.', 'Khi gửi đánh giá, bạn đồng ý cho phép hiển thị công khai nội dung đánh giá và tên của mình trên trang này.')}</p>
      </form>
    </>
  );
}
