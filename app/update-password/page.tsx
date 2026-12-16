'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLocale } from '@/components/locale-provider';

export default function UpdatePasswordPage() {
  const router = useRouter();
  const { locale } = useLocale();
  const isVietnamese = locale === 'vi';
  const [checking, setChecking] = useState(true);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!supabase) {
      setChecking(false);
      return;
    }

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' || session) setRecoveryReady(true);
    });

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setRecoveryReady(Boolean(data.session));
      setChecking(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    if (password.length < 8) {
      setErrorMessage(isVietnamese ? 'Mật khẩu mới phải có ít nhất 8 ký tự.' : 'Your new password must contain at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage(isVietnamese ? 'Hai mật khẩu không khớp.' : 'The passwords do not match.');
      return;
    }
    if (!supabase) {
      setErrorMessage(isVietnamese ? 'Dịch vụ khôi phục mật khẩu chưa được cấu hình.' : 'The password recovery service is not configured.');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      router.replace('/account?password_updated=1');
      router.refresh();
    } catch (error) {
      setErrorMessage(isVietnamese ? 'Không thể cập nhật mật khẩu. Vui lòng yêu cầu một liên kết đặt lại mới và thử lại.' : (error instanceof Error ? error.message : 'We could not update your password. Please request a new reset link.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell narrow account-recovery-page">
      <div className="page-intro">
        <span className="eyebrow">{isVietnamese ? 'KHÔI PHỤC TÀI KHOẢN' : 'ACCOUNT RECOVERY'}</span>
        <h1>{isVietnamese ? <>Tạo mật khẩu <i>mới.</i></> : <>Set a new <i>password.</i></>}</h1>
        <p>{isVietnamese ? 'Thiết lập mật khẩu mới cho tài khoản Fitfashion của bạn.' : 'Choose a new password for your Fitfashion account.'}</p>
      </div>
      <section className="account-recovery-card">
        {checking ? (
          <p className="account-recovery-status">{isVietnamese ? 'Đang xác minh liên kết đặt lại mật khẩu…' : 'Verifying your reset link…'}</p>
        ) : !recoveryReady ? (
          <div className="account-recovery-success">
            <KeyRound size={32}/>
            <h2>{isVietnamese ? 'Cần liên kết đặt lại mật khẩu' : 'Reset link required'}</h2>
            <p>{isVietnamese ? 'Trang này cần một liên kết đặt lại mật khẩu hợp lệ. Vui lòng yêu cầu liên kết mới để tiếp tục.' : 'This page needs a valid password reset link. Please request a new one to continue.'}</p>
            <Link href="/forgot-password" className="button button-dark">{isVietnamese ? 'Yêu cầu liên kết mới' : 'Request a new link'}</Link>
          </div>
        ) : (
          <form className="stack-form" onSubmit={handleSubmit}>
            <label>{isVietnamese ? 'Mật khẩu mới' : 'New password'}<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isVietnamese ? 'Ít nhất 8 ký tự' : 'At least 8 characters'} autoComplete="new-password" minLength={8} required /></label>
            <label>{isVietnamese ? 'Xác nhận mật khẩu mới' : 'Confirm new password'}<input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder={isVietnamese ? 'Nhập lại mật khẩu mới' : 'Enter your new password again'} autoComplete="new-password" minLength={8} required /></label>
            {errorMessage && <p className="account-form-error" role="alert">{errorMessage}</p>}
            <button className="button button-dark full" type="submit" disabled={submitting}>{submitting ? (isVietnamese ? 'Đang cập nhật…' : 'Updating…') : (isVietnamese ? 'Cập nhật mật khẩu' : 'Update password')}</button>
          </form>
        )}
      </section>
    </main>
  );
}
