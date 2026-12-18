import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LaunchLayout } from './LaunchLayout';

export function GoalInfoPage({ section, title, intro, children, play = false }: {
  section?: string; title: string; intro?: string; children: ReactNode; play?: boolean;
}) {
  return (
    <LaunchLayout light>
      <main className="dg-launch-wrap dg-launch-main">
        <article className="dg-launch-document dg-info-document">
          <Link to="/" className="dg-launch-about"><ArrowLeft size={16}/> Back to welcome</Link>
          <header className="mb-6 mt-6">
            {section && <p className="dg-launch-kicker">{section}</p>}
            <h1>{title}</h1>
            {intro && <p className="dg-launch-lead">{intro}</p>}
          </header>
          <div className="dg-info-body">{children}</div>
          {play && <Link to="/play" className="dg-launch-play">Play Daily Goals <ArrowRight size={17}/></Link>}
        </article>
      </main>
    </LaunchLayout>
  );
}
