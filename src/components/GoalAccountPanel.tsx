import { useEffect, useState, type FormEvent } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { ChevronDown, Crosshair, Flame, LogOut, Trash2, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { challengeDay, dayLabel, readDailyStats } from '@/lib/daily-goals';
import { authErrorMessage } from './SessionContextProvider';

const recentScoreCount = 5;

export function GoalAccountPanel({ client, user }: { client: SupabaseClient; user: User }) {
  const savedName = typeof user.user_metadata.username === 'string' ? user.user_metadata.username : '';
  const [username, setUsername] = useState(savedName);
  const [nameMessage, setNameMessage] = useState('');
  const [nameError, setNameError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState<'save' | 'leave' | 'delete' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [stats, setStats] = useState(readDailyStats);
  const [showAllScores, setShowAllScores] = useState(false);
  const visibleScores = showAllScores ? stats.history : stats.history.slice(0, recentScoreCount);
  const navigate = useNavigate();

  useEffect(() => {
    const refresh = () => setStats(readDailyStats());
    let day = challengeDay();
    const timer = window.setInterval(() => {
      const next = challengeDay();
      if (next !== day) { day = next; refresh(); }
    }, 1000);
    window.addEventListener('storage', refresh);
    return () => { window.clearInterval(timer); window.removeEventListener('storage', refresh); };
  }, []);

  async function saveUsername(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = username.trim();
    setNameError('');
    setNameMessage('');
    if (!/^[A-Za-z0-9_]{3,24}$/.test(next)) {
      setNameError('Use 3–24 letters, numbers, or underscores.');
      return;
    }
    setBusy('save');
    try {
      const { error } = await client.auth.updateUser({ data: { username: next } });
      if (error) throw error;
      setUsername(next);
      setNameMessage('Username saved.');
    } catch (error) {
      setNameError(authErrorMessage(error));
    } finally { setBusy(null); }
  }

  async function signOut() {
    setActionError('');
    setBusy('leave');
    try {
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (error) throw error;
      navigate('/', { replace: true });
    } catch (error) { setActionError(authErrorMessage(error)); }
    finally { setBusy(null); }
  }

  async function deleteAccount() {
    setActionError('');
    setBusy('delete');
    try {
      const { data, error } = await client.functions.invoke<{ deleted: boolean }>('delete-account');
      if (error || !data?.deleted) {
        setActionError('Couldn’t delete your account. Try again, or sign in again if your session expired.');
        return;
      }
      await client.auth.signOut({ scope: 'local' });
      toast.success('Account deleted.');
      navigate('/', { replace: true });
    } catch { setActionError('Couldn’t delete your account. Please try again.'); }
    finally { setBusy(null); }
  }

  const tiles = [
    { title: 'Daily streak', value: stats.streak, detail: stats.streak === 1 ? 'day in a row' : 'days in a row', icon: Flame },
    { title: 'Best score', value: stats.best ?? '—', detail: stats.best === null ? 'No completed rounds' : 'out of 700', icon: Trophy },
    { title: 'Today’s score', value: stats.todayScore ?? '—', detail: stats.shotsToday === 7 ? 'out of 700 · Final' : `${stats.shotsToday} of 7 shots`, icon: Crosshair },
  ];

  return (
    <div className="space-y-6">
      <form onSubmit={saveUsername} className="grid gap-2">
        <label htmlFor="profile-username" className="text-sm font-bold">Username</label>
        <div className="flex flex-wrap gap-2">
          <Input id="profile-username" value={username} onChange={event => { setUsername(event.target.value); setNameMessage(''); setNameError(''); }} disabled={busy !== null} required minLength={3} maxLength={24} aria-describedby="username-hint" autoCapitalize="none" autoComplete="off" spellCheck={false} placeholder="Choose a username" className="h-11 min-w-0 flex-1 rounded-xl border-[var(--dg-line)] bg-[var(--dg-paper)] text-base focus-visible:ring-[var(--dg-green)]"/>
          <Button type="submit" disabled={busy !== null || username.trim() === savedName} className="h-11 rounded-xl bg-[var(--dg-deep)] px-4 font-bold text-white hover:bg-[var(--dg-green)]">{busy === 'save' ? 'Saving…' : 'Save username'}</Button>
        </div>
        <p id="username-hint" className="text-xs text-[var(--dg-muted)]">3–24 letters, numbers, or underscores. You’ll still sign in with email.</p>
        {nameError && <p role="alert" className="text-sm text-red-800">{nameError}</p>}
        {nameMessage && <p role="status" className="text-sm font-medium text-[var(--dg-green)]">{nameMessage}</p>}
      </form>

      <section aria-label="Daily challenge stats" className="border-y border-[var(--dg-line)] py-5">
        <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {tiles.map(({ title, value, detail, icon: Icon }) => (
            <div key={title} className="min-w-0 rounded-xl border border-[var(--dg-line)] bg-[var(--dg-paper)] px-3 py-3.5">
              <dt className="flex items-center gap-2 text-sm font-bold"><Icon size={16} className="shrink-0 text-[var(--dg-green)]" aria-hidden="true"/>{title}</dt>
              <dd className="mt-1"><span className="block text-3xl font-extrabold tabular-nums">{value}</span><span className="text-xs text-[var(--dg-muted)]">{detail}</span></dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-[var(--dg-muted)]">Stats are from this browser. Finish all seven shots to count toward your streak. The daily round changes at midnight EST.</p>
      </section>

      <section aria-labelledby="daily-score-history-title">
        <h2 id="daily-score-history-title">Daily score history</h2>
        {visibleScores.length > 0 ? (
          <ul id="daily-score-history" className="divide-y divide-[var(--dg-line)] rounded-xl border border-[var(--dg-line)] bg-[var(--dg-paper)]">
            {visibleScores.map(({ day, score, isToday }) => (
              <li key={day} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                <span className="text-[var(--dg-muted)]"><time dateTime={day}>{dayLabel(day)}</time>{isToday && ' · Today'}</span>
                <span className="shrink-0 font-bold tabular-nums">{score}<span className="font-normal text-[var(--dg-muted)]"> / 700</span></span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-[var(--dg-muted)]">No completed daily rounds on this browser yet.</p>}
        {stats.history.length > recentScoreCount && (
          <Button type="button" variant="outline" aria-expanded={showAllScores} aria-controls="daily-score-history" onClick={() => setShowAllScores(open => !open)} className="mt-3 rounded-xl border-[var(--dg-line)] bg-[var(--dg-card)] font-bold hover:bg-[var(--dg-paper)] hover:text-[var(--dg-ink)]">
            {showAllScores ? 'Show fewer scores' : `Show all ${stats.history.length} scores`} <ChevronDown aria-hidden="true" className={showAllScores ? 'rotate-180' : undefined}/>
          </Button>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="outline" type="button" disabled={busy !== null} onClick={signOut} className="rounded-xl border-[var(--dg-line)] bg-[var(--dg-card)] font-bold hover:bg-[var(--dg-paper)] hover:text-[var(--dg-ink)]"><LogOut size={16}/>{busy === 'leave' ? 'Signing out…' : 'Sign out'}</Button>
        <AlertDialog open={confirmDelete} onOpenChange={open => { if (busy !== 'delete') { setConfirmDelete(open); setActionError(''); } }}>
          <AlertDialogTrigger asChild><Button variant="outline" disabled={busy !== null} className="rounded-xl border-red-200 bg-[var(--dg-card)] font-bold text-red-800 hover:bg-red-50 hover:text-red-900"><Trash2 size={16}/>Delete account</Button></AlertDialogTrigger>
          <AlertDialogContent className="max-w-[min(28rem,calc(100%-2rem))] rounded-2xl border-[var(--dg-line)] bg-[var(--dg-card)] text-[var(--dg-ink)]">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete your account?</AlertDialogTitle>
              <AlertDialogDescription className="text-[var(--dg-muted)]">This permanently removes your account and username. Scores stored in this browser won’t be erased.</AlertDialogDescription>
            </AlertDialogHeader>
            {actionError && <p role="alert" className="text-sm text-red-800">{actionError}</p>}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy === 'delete'} className="rounded-xl border-[var(--dg-line)] bg-[var(--dg-card)]">Cancel</AlertDialogCancel>
              <Button type="button" disabled={busy === 'delete'} onClick={deleteAccount} className="rounded-xl bg-red-800 font-bold text-white hover:bg-red-900">{busy === 'delete' ? 'Deleting…' : 'Delete permanently'}</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      {!confirmDelete && actionError && <p role="alert" className="text-sm text-red-800">{actionError}</p>}
    </div>
  );
}
