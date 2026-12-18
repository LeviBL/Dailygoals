import { useState } from 'react';
import { ArrowRight, Check, Copy, Crosshair, RotateCcw, Share2, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dayLabel, outcomeGlyph, shotLabel, type ShotResult } from '@/lib/daily-goals';
import { levelCount } from '@/lib/goal-levels';

const dailyPlayUrl = 'https://dailygoals-alpha.vercel.app/play';

export function GoalScorecard({ day, results, practice, level }: { day: string; results: ShotResult[]; practice?: () => void; level?: number }) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'shared' | 'manual'>('idle');
  const total = results.reduce((sum, shot) => sum + shot.points, 0);
  const hits = results.filter(shot => shot.kind === 'target').length;
  const accuracy = Math.round(hits / 7 * 100);
  const roundLabel = level ? `Level ${level}` : `${dayLabel(day)} EST`;
  const breakdown = results.map(shot => `${outcomeGlyph[shot.kind]}${shot.points}`).join(' ');
  const scoreText = `Daily Goals · ${roundLabel}\n${total}/700 points · ${hits}/7 targets · ${accuracy}% accuracy\n${breakdown}`;
  const shareText = level ? scoreText : `I just scored ${total}/700 on Daily Goals! 🎯⚽ Try to beat me at ${dailyPlayUrl}`;
  async function share() {
    try {
      if (level && navigator.share) {
        await navigator.share({ title: 'Daily Goals', text: shareText });
        setCopyStatus('shared');
      } else {
        await navigator.clipboard.writeText(shareText);
        setCopyStatus('copied');
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setCopyStatus('manual');
    }
  }
  return (
    <section className="dg-scorecard rounded-2xl" aria-labelledby="score-title">
      <div className="dg-trophy"><Trophy size={23}/></div>
      <p className="dg-kicker">DAILY GOALS / {roundLabel}</p>
      <h2 id="score-title">Full time.</h2>
      <div className="dg-score-number">{total}<span> / 700</span></div>
      <p className="dg-kicker">TOTAL SCORE</p>
      <div className="dg-score-stats"><span><Crosshair size={16}/> <strong>{hits}/7</strong> targets hit</span><span><strong>{accuracy}%</strong> target accuracy</span></div>
      <ol className="dg-score-attempts" aria-label="All seven shot results">
        {results.map((shot, i) => <li key={i} data-result={shot.kind} data-bullseye={shot.ring === 'Bullseye'} aria-label={`Shot ${i + 1}: ${shotLabel(shot)}, ${shot.points} points`}><small>0{i + 1}</small><span aria-hidden="true">{outcomeGlyph[shot.kind]}</span><strong>{shot.points}</strong></li>)}
      </ol>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className="dg-action" onClick={share}>
          {level ? <><Share2 size={16}/> Share score</> : copyStatus === 'copied' ? <><Check size={16}/> Copied!</> : <><Copy size={16}/> Copy score</>}
        </button>
        {practice && <button className="dg-outline" onClick={practice}><RotateCcw size={16}/> Play practice</button>}
      </div>
      <p className="dg-share-status" role="status">
        {copyStatus === 'copied' ? (level ? 'Score copied to clipboard.' : 'Score and game link copied.')
          : copyStatus === 'shared' ? 'Score shared.'
          : copyStatus === 'manual' ? 'Automatic copy wasn’t available. Select the text below to copy it.'
          : level ? 'Level scores are separate from the daily challenge.' : 'Copies your score and a link to play.'}
      </p>
      {copyStatus === 'manual' && <textarea className="dg-share-text" aria-label="Score to copy" readOnly value={shareText} onFocus={e => e.currentTarget.select()}/>}
      {!level && <div className="mx-auto mt-5 flex max-w-lg flex-wrap items-center justify-center gap-3 rounded-xl border border-[#517462] bg-[#224739] p-3 text-center sm:justify-between sm:text-left">
        <div><p className="text-sm font-extrabold">Up next: Levels</p><p className="mt-0.5 text-xs text-[#d2e6d7]">Work your way through {levelCount} levels while you wait for the next daily.</p></div>
        <Link to="/levels" className="dg-action">Play levels <ArrowRight size={15}/></Link>
      </div>}
    </section>
  );
}
