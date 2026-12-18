import { useState } from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { LaunchLayout } from '@/components/LaunchLayout';
import { GoalAuthForm } from '@/components/GoalAuthForm';
import { GoalAccountPanel } from '@/components/GoalAccountPanel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authErrorMessage, useSession } from '@/components/SessionContextProvider';
import './goal-account.css';

export default function GoalSignIn({ mode = 'entry' }: { mode?: 'entry' | 'callback' | 'reset' | 'account' }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { client, session, loading, recovering, error } = useSession();
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const view = params.get('view');
  const signUp = view === 'create';
  const forgot = view === 'forgot';
  const isAccount = mode === 'account';
  const isReset = mode === 'reset';
  const isCallback = mode === 'callback';

  if (recovering && !isReset) return <Navigate to="/reset-password" replace/>;
  if (!loading && session && ((mode === 'entry' && !forgot) || (isCallback && !error))) return <Navigate to="/play" replace/>;
  if (!loading && client && !session && isAccount) return <Navigate to="/sign-in" replace/>;

  const title = isAccount ? 'Your account' : isReset ? 'Set a new password' : isCallback ? 'Account link'
    : signUp ? 'Create an account' : forgot ? 'Reset your password' : 'Sign in';
  const intro = isAccount ? session?.user.email
    : isReset ? 'Choose a new password for your Daily Goals account.'
    : isCallback ? 'You can also sign in directly with your email and password.'
    : forgot ? 'Enter your email and we’ll send you a password reset link.'
    : signUp ? 'Just an email and password. You can set a username later.'
    : 'Use your email and password, or keep playing as a guest.';

  return (
    <LaunchLayout light>
      <main className="dg-launch-wrap dg-launch-main">
        <article className={`dg-launch-document dg-launch-account${isAccount ? ' dg-account-dashboard' : ''}`}>
          <p className="dg-launch-kicker"><LockKeyhole size={15}/> ACCOUNT</p>
          <h1>{title}<em>.</em></h1>
          {intro && <p className="dg-launch-lead break-words">{intro}</p>}
          <div className="my-6 border-y border-[var(--dg-line)] py-5">
            {loading ? <p role="status" className="text-sm">{isCallback || isReset ? 'Checking your link…' : 'Loading account…'}</p>
              : !client ? <p role="alert" className="text-sm text-red-800">{error || 'Sign-in is temporarily unavailable.'}</p>
              : isCallback ? <>
                <p role="alert" className="text-sm text-red-800">{error || 'This link is missing or no longer valid.'}</p>
                <Link to="/sign-in" className="dg-launch-about">Back to sign in</Link>
              </> : isReset ? recovering && session ? (
                <form className="grid gap-3" onSubmit={async (event) => {
                  event.preventDefault();
                  const password = String(new FormData(event.currentTarget).get('password') ?? '');
                  setBusy(true);
                  setActionError('');
                  try {
                    const { error } = await client.auth.updateUser({ password });
                    if (error) { setActionError(error.message); return; }
                    navigate('/play', { replace: true });
                  } catch (error) { setActionError(authErrorMessage(error)); }
                  finally { setBusy(false); }
                }}>
                  <label htmlFor="new-password" className="text-sm font-semibold">New password</label>
                  <Input id="new-password" name="password" type="password" autoComplete="new-password" required minLength={6} className="h-11 rounded-xl border-[var(--dg-line)] bg-[var(--dg-paper)] text-base text-[var(--dg-ink)] focus-visible:ring-[var(--dg-green)]"/>
                  <Button type="submit" disabled={busy} className="h-11 rounded-xl bg-[var(--dg-deep)] font-bold text-white hover:bg-[var(--dg-green)]">{busy ? 'Saving…' : 'Save new password'}</Button>
                </form>
              ) : <>
                <p role="alert" className="text-sm text-red-800">{error || 'This reset link is missing or no longer valid.'}</p>
                <Link to="/sign-in?view=forgot" className="dg-launch-about">Request a new reset link</Link>
              </> : isAccount ? session && <GoalAccountPanel key={session.user.id} client={client} user={session.user}/> : <>
                <GoalAuthForm key={view ?? 'sign-in'} client={client} view={signUp ? 'create' : forgot ? 'forgot' : 'sign-in'}/>
                {signUp || forgot ? <Link to="/sign-in" className="dg-launch-about">Back to sign in</Link>
                  : <div className="flex flex-wrap justify-between gap-x-4"><Link to="/sign-in?view=create" className="dg-launch-about">Create an account</Link><Link to="/sign-in?view=forgot" className="dg-launch-about">Forgot password?</Link></div>}
              </>}
            {actionError && <p role="alert" className="mt-3 text-sm text-red-800">{actionError}</p>}
          </div>
          <Link to="/play" className="dg-launch-about">{session ? 'Back to the game' : 'Play as a guest'} <ArrowRight size={16}/></Link>
        </article>
      </main>
    </LaunchLayout>
  );
}
