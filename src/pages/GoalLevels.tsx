import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GoalInfoPage } from '@/components/GoalInfoPage';
import { levelBests, levelCount, levelGoal, unlockedLevel } from '@/lib/goal-levels';

export default function GoalLevels() {
  const bests = levelBests();
  const unlocked = unlockedLevel(bests);
  const levels = Array.from({ length: levelCount }, (_, i) => i + 1);
  const cleared = levels.filter(level => bests[level] >= levelGoal(level)).length;
  return (
    <GoalInfoPage title="Levels">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--dg-line)] bg-[var(--dg-paper)] p-3">
        <strong>{cleared} / {levelCount} levels cleared</strong>
        <Link to={`/levels/${unlocked}`} className="dg-action">{cleared === levelCount ? `Replay level ${levelCount}` : `Play level ${unlocked}`} <ArrowRight size={15}/></Link>
      </div>
      <ol aria-label="Campaign levels" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {levels.map(level => (
          <li key={level}>
            <Link to={`/levels/${level}`} className="flex h-full flex-col gap-1 rounded-lg border border-[var(--dg-green)] bg-[var(--dg-paper)] p-2.5 text-sm hover:bg-[#e6efdb]">
              <span className="flex w-full items-center justify-between gap-1"><strong>Level {level}</strong>{bests[level] >= levelGoal(level) ? <Check size={14} aria-label="Cleared"/> : <ArrowRight size={14} aria-hidden="true"/>}</span>
              <span className="text-xs">{levelGoal(level)} pts to clear</span>
              {bests[level] !== undefined && <span className="text-xs">Best: {bests[level]}</span>}
            </Link>
          </li>
        ))}
      </ol>
    </GoalInfoPage>
  );
}
