'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { MailCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getAuthRedirectUrl } from '@/lib/auth-redirect';
import { useLocale } from '@/components/locale-provider';

export default function ForgotPasswordPage() {
  const { locale } = useLocale();
  const isVietnamese = locale === 'vi';
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setSent(false);
    if (!supabase) {
      setErrorMessage(isVietnamese ? 'Dịch vụ khôi phục mật khẩu chưa được cấu hình. Vui lòng liên hệ bộ phận hỗ trợ Fitfashion.' : 'The password recovery service is not configured. Please contact Fitfashion support.');
      return;
    }

    setSubmitting(true);
    try {
      const redirectTo = getAuthRedirectUrl('/update-password');
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo });
      if (error) throw error;
      setSent(true);
    } catch (error) {
      setErrorMessage(isVietnamese ? 'Không thể gửi liên kết đặt lại mật khẩu. Vui lòng kiểm tra địa chỉ email và thử lại sau.' : (error instanceof Error ? error.message : 'We could not send the reset email. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell narrow account-recovery-page">
      <div className="page-intro">
        <span className="eyebrow">{isVietnamese ? 'KHÔI PHỤC TÀI KHOẢN' : 'ACCOUNT RECOVERY'}</span>
        <h1>{isVietnamese ? <>Quên <i>mật khẩu?</i></> : <>Forgot your <i>password?</i></>}</h1>
        <p>{isVietnamese
          ? 'Nhập địa chỉ email đã đăng ký với tài khoản Fitfashion. Chúng tôi sẽ gửi cho bạn liên kết đặt lại mật khẩu.'
          : 'Enter the email address linked to your Fitfashion account and we’ll send you a password reset link.'}</p>
      </div>
      <section className="account-recovery-card">
        {sent ? (
          <div className="account-recovery-success">
            <MailCheck size={34}/>
            <h2>{isVietnamese ? 'Kiểm tra hộp thư' : 'Check your inbox'}</h2>
            <p>{isVietnamese
              ? <>Nếu địa chỉ <strong>{email}</strong> đã được đăng ký, liên kết đặt lại mật khẩu sẽ được gửi đến hộp thư này. Vui lòng kiểm tra cả thư mục thư rác.</>
              : <>If an account exists for <strong>{email}</strong>, a password reset link will be sent to that address. Please also check your spam folder.</>}</p>
            <Link href="/account" className="button button-dark">{isVietnamese ? 'Quay lại đăng nhập' : 'Back to sign in'}</Link>
          </div>
        ) : (
          <form className="stack-form" onSubmit={handleSubmit}>
            <label>{isVietnamese ? 'Địa chỉ email' : 'Email address'}<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required /></label>
            {errorMessage && <p className="account-form-error" role="alert">{errorMessage}</p>}
            <button className="button button-dark full" type="submit" disabled={submitting}>{submitting ? (isVietnamese ? 'Đang gửi…' : 'Sending…') : (isVietnamese ? 'Gửi liên kết đặt lại mật khẩu' : 'Send reset link')}</button>
            <p className="account-recovery-back"><Link href="/account">{isVietnamese ? 'Quay lại đăng nhập' : 'Back to sign in'}</Link></p>
          </form>
        )}
      </section>
    </main>
  );
}
