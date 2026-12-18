import { ArrowLeft, ArrowRight, LockKeyhole } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { LaunchLayout } from '@/components/LaunchLayout';

export default function GoalSignIn() {
  const fromPlay = useLocation().state?.from === '/play';
  return (
    <LaunchLayout>
      <main className="dg-launch-wrap dg-launch-main">
        <article className="dg-launch-document dg-launch-account">
          <p className="dg-launch-kicker"><LockKeyhole size={15}/> ACCOUNT</p>
          <h1>Sign <em>in.</em></h1>
          <p className="dg-launch-lead">Accounts aren’t available yet. You can play as a guest, and today’s score stays in this browser.</p>
          <Link to="/play" className="dg-launch-play">{fromPlay ? 'Back to your scorecard' : 'Play as a guest'} <ArrowRight size={17}/></Link>
          <Link to="/" className="dg-launch-about"><ArrowLeft size={16}/> Back to welcome</Link>
        </article>
      </main>
    </LaunchLayout>
  );
}
