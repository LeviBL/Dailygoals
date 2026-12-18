import { Goal } from 'lucide-react';
import { Link } from 'react-router-dom';

export function GoalBrand() {
  return (
    <Link to="/" className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap" aria-label="Daily Goals home">
      <span className="grid size-9 place-items-center rounded-lg border border-[#648073] bg-[var(--dg-deep)] text-[var(--dg-lime)]" aria-hidden="true"><Goal size={22} strokeWidth={1.8}/></span>
      <span>
        <span className="block text-[clamp(20px,4.8vw,27px)] font-bold leading-none tracking-[-.045em] [font-family:Georgia,serif]">Daily Goals</span>
        <small className="mt-1 block font-mono text-[8px] font-bold leading-none tracking-[.105em]">THE DAILY SOCCER GAME</small>
      </span>
    </Link>
  );
}
