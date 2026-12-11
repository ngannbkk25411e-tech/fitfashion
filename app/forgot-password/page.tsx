'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { MailCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getAuthRedirectUrl } from '@/lib/auth-redirect';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setSent(false);
    if (!supabase) {
      setErrorMessage('The password recovery service is not configured. Please contact Fitfashion support.');
      return;
    }

    setSubmitting(true);
    try {
      const redirectTo = getAuthRedirectUrl('/update-password');
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo });
      if (error) throw error;
      setSent(true);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'We could not send the reset email. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell narrow account-recovery-page">
      <div className="page-intro">
        <span className="eyebrow">ACCOUNT RECOVERY</span>
        <h1>Forgot your <i>password?</i></h1>
        <p>Enter the email address linked to your Fitfashion account and we’ll send you a password reset link.</p>
      </div>
      <section className="account-recovery-card">
        {sent ? (
          <div className="account-recovery-success">
            <MailCheck size={34}/>
            <h2>Check your inbox</h2>
            <p>If an account exists for <strong>{email}</strong>, a password reset link will be sent to that address. Please also check your spam folder.</p>
            <Link href="/account" className="button button-dark">Back to sign in</Link>
          </div>
        ) : (
          <form className="stack-form" onSubmit={handleSubmit}>
            <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required /></label>
            {errorMessage && <p className="account-form-error" role="alert">{errorMessage}</p>}
            <button className="button button-dark full" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send reset link'}</button>
            <p className="account-recovery-back"><Link href="/account">Back to sign in</Link></p>
          </form>
        )}
      </section>
    </main>
  );
}
