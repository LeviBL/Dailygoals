import { ArrowRight, Check, LockKeyhole } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GoalInfoPage } from '@/components/GoalInfoPage';
import { levelBests, levelCount, levelGoal, levelNames, unlockedLevel } from '@/lib/goal-levels';

export default function GoalLevels() {
  const bests = levelBests();
  const unlocked = unlockedLevel(bests);
  const cleared = unlocked - 1 + (unlocked === levelCount && bests[levelCount] >= levelGoal(levelCount) ? 1 : 0);
  return (
    <GoalInfoPage section="Level mode" title="Levels" intro="Fifty levels. Seven shots a round. Hit the point target to unlock the next one.">
      <p>Start with bigger targets, slower aiming arrows, and light wind. As you climb, the shots get longer and moving targets turn up. Every player gets the same layouts. If you fall short, you can retry as often as you like without touching your daily score.</p>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--dg-line)] bg-[var(--dg-paper)] p-3">
        <strong>{cleared} / {levelCount} levels cleared</strong>
        <Link to={`/levels/${unlocked}`} className="dg-action">{cleared === levelCount ? 'Replay level 50' : `Play level ${unlocked}`} <ArrowRight size={15}/></Link>
      </div>
      {levelNames.map((name, group) => (
        <section key={name} aria-labelledby={`level-group-${group}`}>
          <h2 id={`level-group-${group}`}>{name}</h2>
          <ol start={group * 10 + 1} className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {Array.from({ length: 10 }, (_, i) => {
              const level = group * 10 + i + 1;
              const passed = level < unlocked || (level === levelCount && cleared === levelCount);
              const tile = <><span className="flex w-full items-center justify-between gap-1"><strong>Level {level}</strong>{passed ? <Check size={14} aria-label="Cleared"/> : level > unlocked ? <LockKeyhole size={13} aria-label="Locked"/> : <ArrowRight size={14} aria-hidden="true"/>}</span><span className="text-xs">{levelGoal(level)} pts to clear</span>{bests[level] !== undefined && <span className="text-xs">Best: {bests[level]}</span>}</>;
              const classes = 'flex h-full flex-col gap-1 rounded-lg border p-2.5 text-sm';
              return <li key={level}>{level <= unlocked ? <Link to={`/levels/${level}`} className={`${classes} border-[var(--dg-green)] bg-[var(--dg-paper)] hover:bg-[#e6efdb]`}>{tile}</Link> : <div className={`${classes} border-[var(--dg-line)]`}>{tile}</div>}</li>;
            })}
          </ol>
        </section>
      ))}
    </GoalInfoPage>
  );
}
