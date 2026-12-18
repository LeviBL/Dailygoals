import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CircleUserRound, LogIn } from 'lucide-react';
import { GoalBrand } from './GoalBrand';
import { GoalHomeFooter } from './GoalHomeFooter';
import { useSession } from './SessionContextProvider';
import './launch-layout.css';

export function LaunchLayout({ children, light = false }: { children: ReactNode; light?: boolean }) {
  const { session } = useSession();
  return (
    <div className={light ? 'dg-launch dg-launch-light' : 'dg-launch'}>
      <header className="dg-launch-header">
        <div className="dg-launch-wrap flex items-center justify-between gap-3">
          <GoalBrand/>
          <nav aria-label="Main navigation" className="flex items-center gap-3 sm:gap-6">
            <Link to="/about" className="dg-launch-link">About</Link>
            {session ? <Link to="/account" className="dg-launch-outline"><CircleUserRound size={15}/> Account</Link>
              : <Link to="/sign-in" className="dg-launch-outline"><LogIn size={15}/> Sign in</Link>}
          </nav>
        </div>
      </header>
      {children}
      <GoalHomeFooter/>
    </div>
  );
}
