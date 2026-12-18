import { useState } from 'react';
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { LaunchLayout } from '@/components/LaunchLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authErrorMessage, useSession } from '@/components/SessionContextProvider';

const appearance = {
  theme: ThemeSupa,
  variables: {
    default: {},
    dark: {
      colors: {
        brand: '#dafa6b', brandAccent: '#e9ffa9', brandButtonText: '#18311d',
        inputBackground: '#102a22', inputBorder: '#729282', inputBorderHover: '#9cb5a8',
        inputBorderFocus: '#dafa6b', inputText: '#f7f5e9', inputLabelText: '#d9e5da',
        inputPlaceholder: '#adc3b7', messageText: '#e0efcc', messageTextDanger: '#ffcbc0',
      },
      radii: { borderRadiusButton: '10px', inputBorderRadius: '10px' },
      space: { buttonPadding: '12px 14px', inputPadding: '12px 14px' },
      fontSizes: { baseBodySize: '14px', baseInputSize: '16px', baseButtonSize: '15px' },
    },
  },
};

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

  const title = isAccount ? 'Your account' : isReset ? 'Set a new password' : isCallback ? 'Confirm your email'
    : signUp ? 'Create an account' : forgot ? 'Reset your password' : 'Sign in';
  const intro = isAccount ? 'Scores and level progress are still saved on this browser.'
    : isReset ? 'Choose a new password for your Daily Goals account.'
    : isCallback ? 'Use the link sent to your email to confirm your account.'
    : forgot ? 'Enter your email and we’ll send you a password reset link.'
    : signUp ? 'Just an email and password. No username needed.'
    : 'Use your email and password, or keep playing as a guest.';

  return (
    <LaunchLayout>
      <main className="dg-launch-wrap dg-launch-main">
        <article className="dg-launch-document dg-launch-account shadow-[0_18px_46px_#091c17a0]">
          <p className="dg-launch-kicker"><LockKeyhole size={15}/> ACCOUNT</p>
          <h1>{title}<em>.</em></h1>
          <p className="dg-launch-lead">{intro}</p>
          <div className="my-6 border-y border-[var(--menu-line)] py-5">
            {loading ? <p role="status" className="text-sm">{isCallback || isReset ? 'Checking your link…' : 'Loading account…'}</p>
              : !client ? <p role="alert" className="text-sm text-[#ffcbc0]">{error || 'Sign-in is temporarily unavailable.'}</p>
              : isCallback ? <>
                <p role="alert" className="text-sm text-[#ffcbc0]">{error || 'This link is missing or no longer valid.'}</p>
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
                  <Input id="new-password" name="password" type="password" autoComplete="new-password" required minLength={6} className="h-11 rounded-xl border-[#729282] bg-[var(--menu-bg)] text-base text-[var(--menu-paper)] focus-visible:ring-[var(--menu-lime)]"/>
                  <Button type="submit" disabled={busy} className="h-11 rounded-xl bg-[var(--menu-lime)] font-extrabold text-[#18311d] hover:bg-[#e9ffa9]">{busy ? 'Saving…' : 'Save new password'}</Button>
                </form>
              ) : <>
                <p role="alert" className="text-sm text-[#ffcbc0]">{error || 'This reset link is missing or no longer valid.'}</p>
                <Link to="/sign-in?view=forgot" className="dg-launch-about">Request a new reset link</Link>
              </> : isAccount ? <>
                <p className="break-all text-sm font-semibold">{session?.user.email}</p>
                <Button type="button" disabled={busy} className="mt-4 h-10 rounded-xl bg-[var(--menu-lime)] font-extrabold text-[#18311d] hover:bg-[#e9ffa9]" onClick={async () => {
                  setBusy(true);
                  setActionError('');
                  try {
                    const { error } = await client.auth.signOut({ scope: 'local' });
                    if (error) setActionError(authErrorMessage(error));
                  } catch (error) { setActionError(authErrorMessage(error)); }
                  finally { setBusy(false); }
                }}>{busy ? 'Signing out…' : 'Sign out'}</Button>
              </> : <>
                <Auth
                  key={view ?? 'sign-in'}
                  supabaseClient={client}
                  view={signUp ? 'sign_up' : forgot ? 'forgotten_password' : 'sign_in'}
                  redirectTo={new URL(forgot ? '/reset-password' : '/auth/callback', window.location.origin).href}
                  providers={[]}
                  showLinks={false}
                  appearance={appearance}
                  theme="dark"
                  localization={{ variables: {
                    sign_up: { button_label: 'Create account', confirmation_text: 'Check your inbox for a link to confirm your email.' },
                    forgotten_password: { button_label: 'Send reset link', confirmation_text: 'If an account uses this email, a reset link is on its way.' },
                  } }}
                />
                {signUp || forgot ? <Link to="/sign-in" className="dg-launch-about">Back to sign in</Link>
                  : <div className="flex flex-wrap justify-between gap-x-4"><Link to="/sign-in?view=create" className="dg-launch-about">Create an account</Link><Link to="/sign-in?view=forgot" className="dg-launch-about">Forgot password?</Link></div>}
              </>}
            {actionError && <p role="alert" className="mt-3 text-sm text-[#ffcbc0]">{actionError}</p>}
          </div>
          <Link to="/play" className="dg-launch-about">{session ? 'Back to the game' : 'Play as a guest'} <ArrowRight size={16}/></Link>
        </article>
      </main>
    </LaunchLayout>
  );
}
