import { useState, type FormEvent } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authErrorMessage } from './SessionContextProvider';

export function GoalAuthForm({ client, view }: { client: SupabaseClient; view: 'sign-in' | 'create' | 'forgot' }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const creating = view === 'create';
  const forgot = view === 'forgot';
  const label = creating ? 'Create account' : forgot ? 'Send reset link' : 'Sign in';
  const fieldClass = 'h-11 rounded-xl border-[var(--dg-line)] bg-[var(--dg-paper)] text-base text-[var(--dg-ink)] focus-visible:ring-[var(--dg-green)]';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    setBusy(true);
    setMessage('');
    setError('');

    try {
      if (forgot) {
        const redirectTo = new URL('/reset-password', window.location.origin).href;
        const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
        if (error) throw error;
        setMessage('If an account uses this email, check your inbox for a reset link.');
      } else if (creating) {
        const emailRedirectTo = new URL('/auth/callback', window.location.origin).href;
        const { data, error } = await client.auth.signUp({ email, password, options: { emailRedirectTo } });
        if (error) throw error;
        if (!data.session) setError('Sign-up is temporarily unavailable. If you already have an account, try signing in.');
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) {
      setError(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="grid gap-4" onSubmit={submit} aria-busy={busy}>
      <div className="grid gap-1.5">
        <label htmlFor="account-email" className="text-sm font-semibold">Email</label>
        <Input id="account-email" name="email" type="email" autoComplete={view === 'sign-in' ? 'username' : 'email'} autoCapitalize="none" spellCheck={false} required className={fieldClass}/>
      </div>
      {!forgot && <div className="grid gap-1.5">
        <label htmlFor="account-password" className="text-sm font-semibold">Password</label>
        <Input id="account-password" name="password" type="password" autoComplete={creating ? 'new-password' : 'current-password'} required minLength={creating ? 6 : undefined} className={fieldClass}/>
      </div>}
      <Button type="submit" disabled={busy} className="h-11 rounded-xl bg-[var(--dg-deep)] font-bold text-white hover:bg-[var(--dg-green)]">{busy ? 'Please wait…' : label}</Button>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="text-sm text-[var(--dg-green)]">{message}</p>}
    </form>
  );
}
