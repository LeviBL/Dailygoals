import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { GoalBrand } from './GoalBrand';
import './launch-layout.css';

export function LaunchLayout({ children, light = false, footer }: { children: ReactNode; light?: boolean; footer?: ReactNode }) {
  return (
    <div className={light ? 'dg-launch dg-launch-light' : 'dg-launch'}>
      <header className="dg-launch-header">
        <div className="dg-launch-wrap flex items-center justify-between gap-3">
          <GoalBrand/>
          <nav aria-label="Main navigation" className="flex items-center gap-3 sm:gap-6">
            <Link to="/about" className="dg-launch-link">About</Link>
            <Link to="/sign-in" className="dg-launch-outline"><LogIn size={15}/> Sign in</Link>
          </nav>
        </div>
      </header>
      {children}
      {footer ?? <footer className="dg-launch-wrap dg-launch-footer flex flex-wrap items-center justify-between gap-2"><span>Daily Goals</span><span>A new round every day at midnight ET</span></footer>}
    </div>
  );
}
