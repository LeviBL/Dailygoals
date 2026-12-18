import { useEffect, useState } from 'react';
import { RefreshCw, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dayLabel, type ShotResult } from '@/lib/daily-goals';
import { useSession } from './SessionContextProvider';

type Standing = { place: number; player_name: string; score: number; is_you: boolean };
type Board = { rows: Standing[]; readFailed: boolean; postedScore: number | null; submitFailed: boolean };

export function GoalLeaderboard({ day, results }: { day: string; results: ShotResult[] }) {
  const { client, session, loading } = useSession();
  const playerId = session?.user.id;
  const username = session?.user.user_metadata.username;
  const hasUsername = typeof username === 'string' && /^[A-Za-z0-9_]{3,24}$/.test(username);
  const [board, setBoard] = useState<Board | null>(null);
  const [reload, setReload] = useState(0);
  const localScore = results.reduce((total, shot) => total + shot.points, 0);

  useEffect(() => {
    if (loading || !client) return;
    let active = true;
    async function load() {
      if (!client) return;
      setBoard(null);
      const submission = playerId && hasUsername && results.length === 7
        ? await client.rpc('submit_daily_leaderboard_score', { p_day: day, p_shots: results.map(shot => shot.points) })
        : null;
      const standings = await client.rpc('get_daily_leaderboard', { p_day: day });
      if (!active) return;
      setBoard({
        rows: standings.data ?? [],
        readFailed: Boolean(standings.error),
        postedScore: typeof submission?.data === 'number' ? submission.data : null,
        submitFailed: Boolean(submission?.error),
      });
    }
    void load();
    return () => { active = false; };
  }, [client, day, hasUsername, loading, playerId, reload, results, username]);

  return (
    <section className="dg-panel rounded-2xl" aria-labelledby="leaderboard-title">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="dg-kicker dg-panel-tag"><Trophy size={16}/> STANDINGS</p>
          <h2 id="leaderboard-title">Daily leaderboard</h2>
          <p className="dg-panel-note">Top 10 · {dayLabel(day)} EST</p>
        </div>
        <button type="button" className="dg-outline dg-sound shrink-0" disabled={loading || !client || !board} aria-label="Refresh leaderboard" title="Refresh leaderboard" onClick={() => setReload(value => value + 1)}><RefreshCw size={15}/></button>
      </div>

      {loading || (client && !board) ? <p role="status" className="mt-4 text-sm text-[var(--dg-muted)]">Loading standings…</p>
        : !client || board?.readFailed ? <p role="status" className="mt-4 text-sm text-[var(--dg-muted)]">Standings are unavailable right now.</p>
        : !board?.rows.length ? <p className="mt-4 text-sm text-[var(--dg-muted)]">No scores posted yet. Be the first!</p>
        : <table className="mt-4 w-full border-collapse text-sm" aria-label="Top daily scores">
          <thead className="text-left text-xs text-[var(--dg-muted)]">
            <tr className="border-b border-[var(--dg-line)]"><th scope="col" className="pb-2 pr-2">Rank</th><th scope="col" className="pb-2 pr-2">Player</th><th scope="col" className="pb-2 text-right">Score</th></tr>
          </thead>
          <tbody>{board.rows.map((row, i) => (
            <tr key={i} className={row.is_you ? 'border-b border-[var(--dg-line)] bg-[#edf3df]' : 'border-b border-[var(--dg-line)]'}>
              <td className="py-2.5 pr-2 font-semibold tabular-nums">{row.place}</td>
              <th scope="row" className="break-all py-2.5 pr-2 text-left font-semibold">{row.player_name}{row.is_you && <span className="ml-1 text-xs font-normal text-[var(--dg-muted)]">(you)</span>}</th>
              <td className="py-2.5 text-right font-bold tabular-nums">{row.score}</td>
            </tr>
          ))}</tbody>
        </table>}

      {!loading && !hasUsername && <div className="mt-4 rounded-xl border border-[var(--dg-line)] bg-[var(--dg-paper)] p-3">
        <p className="text-sm font-extrabold">Pick a leaderboard username</p>
        <p className="mt-1 text-xs text-[var(--dg-muted)]">{session ? 'Set a username and return here to post your score.' : 'Sign in or create an account, then choose a username to post your score.'}</p>
        <Link to={session ? '/account' : '/sign-in'} className="dg-action mt-3">{session ? 'Set username' : 'Sign in to join'}</Link>
      </div>}
      {board?.postedScore != null && <p role="status" className="dg-panel-note mt-3">Your ranked score: <strong>{board.postedScore} / 700</strong>{board.postedScore !== localScore ? ' · First posted round' : ''}</p>}
      {board?.submitFailed && <p role="status" className="mt-3 text-sm text-[var(--dg-muted)]">Your score is still saved here. Refresh the standings to try posting again.</p>}
    </section>
  );
}
