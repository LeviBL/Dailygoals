import { ArrowRight, RotateCcw, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { levelCount, levelGoal } from '@/lib/goal-levels';

export function GoalLevelResult({ level, total, retry }: { level: number; total: number; retry: () => void }) {
  const goal = levelGoal(level);
  const passed = total >= goal;
  return (
    <section className="dg-panel rounded-2xl" aria-labelledby="level-result">
      <p className="dg-kicker dg-panel-tag"><Trophy size={16}/> LEVEL {level} / {levelCount}</p>
      <h2 id="level-result">{passed ? level === levelCount ? 'Campaign cleared' : 'Level cleared' : 'Just short'}</h2>
      <p className="dg-panel-note">{passed ? `You hit the ${goal}-point target.${level < levelCount ? ` Level ${level + 1} is unlocked.` : ` You’ve beaten all ${levelCount} levels.`}` : `You needed ${goal} points. Find ${goal - total} more on your next attempt to clear this level.`}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {passed && level < levelCount && <Link className="dg-action" to={`/levels/${level + 1}`}>Next level <ArrowRight size={16}/></Link>}
        <button className={passed ? 'dg-outline' : 'dg-action'} onClick={retry}><RotateCcw size={16}/> {passed ? 'Replay level' : 'Try again'}</button>
        <Link className="dg-outline" to="/levels">All levels</Link>
      </div>
    </section>
  );
}
