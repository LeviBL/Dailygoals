import { ArrowLeft, ArrowRight, Crosshair, MoveHorizontal, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LaunchLayout } from '@/components/LaunchLayout';
import { targetRings } from '@/lib/daily-goals';

const howTo = [
  { icon: MoveHorizontal, title: 'Set your direction', text: 'Press Space or tap the shot button to lock the horizontal arrow. Aim into the wind; it bends the ball in flight.' },
  { icon: Crosshair, title: 'Choose your height', text: 'Lock the vertical arrow the same way. Aim a little higher when the spot is farther from goal.' },
  { icon: Zap, title: 'Time the strike', text: 'Hold to move the power meter. Release as it crosses the green zone. If you miss the first pass, catch it on the way back.' },
];

export default function AboutGoals() {
  return (
    <LaunchLayout>
      <main className="dg-launch-wrap dg-launch-main">
        <article className="dg-launch-document">
          <Link to="/" className="dg-launch-about"><ArrowLeft size={16}/> Back to welcome</Link>
          <p className="dg-launch-kicker mt-6">THE RULES</p>
          <h1>About <em>Daily Goals.</em></h1>
          <p className="dg-launch-lead">A daily soccer challenge built around seven penalties. Everyone gets the same wind, distances, and targets. Shot seven has a moving target.</p>
          <h2>How to play</h2>
          <ol className="dg-launch-instructions">
            {howTo.map(({ icon: Icon, title, text }) => <li key={title}><Icon size={19}/><div><strong>{title}</strong><p>{text}</p></div></li>)}
          </ol>
          <h2>Points</h2>
          <dl className="dg-launch-points">
            {[...targetRings, { label: 'Goal outside the target', points: 5 }, { label: 'Miss', points: 0 }].map(({ label, points }) => <div key={label}><dt>{label}</dt><dd>{points}</dd></div>)}
          </dl>
          <p className="dg-launch-lead">Your daily card stays in this browser. After you finish, keep playing in practice without changing your score. A new round starts at midnight Eastern Time.</p>
          <Link to="/play" className="dg-launch-play">Play Daily Goals <ArrowRight size={17}/></Link>
        </article>
      </main>
    </LaunchLayout>
  );
}
