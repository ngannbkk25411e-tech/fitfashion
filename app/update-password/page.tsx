'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function UpdatePasswordPage() {
  const router = useRouter();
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
      setErrorMessage('Your new password must contain at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('The passwords do not match.');
      return;
    }
    if (!supabase) {
      setErrorMessage('The password recovery service is not configured.');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      router.replace('/account?password_updated=1');
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'We could not update your password. Please request a new reset link.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell narrow account-recovery-page">
      <div className="page-intro">
        <span className="eyebrow">ACCOUNT RECOVERY</span>
        <h1>Set a new <i>password.</i></h1>
        <p>Choose a new password for your Fitfashion account.</p>
      </div>
      <section className="account-recovery-card">
        {checking ? (
          <p className="account-recovery-status">Verifying your reset link…</p>
        ) : !recoveryReady ? (
          <div className="account-recovery-success">
            <KeyRound size={32}/>
            <h2>Reset link required</h2>
            <p>This page needs a valid password reset link. Please request a new one to continue.</p>
            <Link href="/forgot-password" className="button button-dark">Request a new link</Link>
          </div>
        ) : (
          <form className="stack-form" onSubmit={handleSubmit}>
            <label>New password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required /></label>
            <label>Confirm new password<input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter your new password again" autoComplete="new-password" minLength={8} required /></label>
            {errorMessage && <p className="account-form-error" role="alert">{errorMessage}</p>}
            <button className="button button-dark full" type="submit" disabled={submitting}>{submitting ? 'Updating…' : 'Update password'}</button>
          </form>
        )}
      </section>
    </main>
  );
}
