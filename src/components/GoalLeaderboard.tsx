import { LockKeyhole, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dayLabel } from '@/lib/daily-goals';

export function GoalLeaderboard({ day, score }: { day: string; score: number }) {
  return (
    <section className="dg-panel rounded-2xl" aria-labelledby="leaderboard-title">
      <p className="dg-kicker dg-panel-tag"><Trophy size={16}/> STANDINGS</p>
      <h2 id="leaderboard-title">Daily leaderboard</h2>
      <p className="dg-panel-note">{dayLabel(day)} · ET</p>
      <table className="mt-4 w-full border-collapse text-sm">
        <thead className="text-left text-xs text-[#526658]">
          <tr className="border-b border-[#dce4d8]"><th scope="col" className="pb-2">Rank</th><th scope="col" className="pb-2">Player</th><th scope="col" className="pb-2 text-right">Score</th></tr>
        </thead>
        <tbody><tr className="border-b border-[#dce4d8]"><td className="py-3" aria-label="Not ranked">—</td><th scope="row" className="py-3 text-left font-bold">You <span className="text-xs font-normal text-[#526658]">(guest)</span></th><td className="py-3 text-right font-bold tabular-nums">{score} <span className="font-normal text-[#526658]">/ 700</span></td></tr></tbody>
      </table>
      <div className="mt-4 rounded-xl border border-[#dce4d8] bg-[#f5f6ef] p-3">
        <p className="flex items-center gap-2 text-sm font-extrabold"><LockKeyhole size={15}/> Full leaderboard locked</p>
        <p className="mt-1 text-xs leading-relaxed text-[#526658]">The full standings will require an account. Sign-in isn’t available yet, so your score is shown on this device only.</p>
        <Link to="/sign-in" state={{ from: '/play' }} className="dg-outline mt-3">Sign in</Link>
      </div>
    </section>
  );
}
