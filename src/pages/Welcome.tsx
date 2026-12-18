import { ArrowRight, CalendarDays, CircleHelp, Crosshair, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LaunchLayout } from '@/components/LaunchLayout';
import { GoalPitch } from '@/components/GoalPitch';
import { challengeDay, dailyShots, dayLabel, readScore, start } from '@/lib/daily-goals';

export default function Welcome() {
  const day = challengeDay();
  const completed = readScore(day).length;
  const opener = dailyShots(day)[0];
  const playLabel = completed === 7 ? 'View today’s scorecard' : completed ? 'Resume today’s seven' : 'Play Daily Goals';
  return (
    <LaunchLayout light>
      <main className="dg-launch-wrap dg-launch-main">
        <section className="dg-launch-card" aria-labelledby="welcome-title">
          <div className="dg-launch-copy">
            <p className="dg-launch-kicker"><CalendarDays size={14}/> {dayLabel(day)}</p>
            <h1 id="welcome-title">Today’s <em>Seven.</em></h1>
            <p className="dg-launch-lead">Seven shots at goal. One round a day. Same conditions for everyone.</p>
            <Link to="/play" className="dg-launch-play"><Play size={16} fill="currentColor"/> {playLabel} <ArrowRight size={17}/></Link>
            <div className="mt-3"><Link to="/levels" className="dg-launch-outline"><Crosshair size={15}/> Play Levels <ArrowRight size={15}/></Link></div>
            <Link to="/about" className="dg-launch-about"><CircleHelp size={16}/> Learn about Daily Goals <ArrowRight size={14}/></Link>
            <p className="dg-launch-guest">{completed ? `${completed} of 7 shots saved on this device` : 'Free to play. No account required.'}</p>
          </div>
          <figure className="dg-launch-figure">
            <div className="dg-launch-scene">
              <GoalPitch conditions={opener} targetX={opener.x} phase="ready" horizontal={.5} vertical={.5} result={null} ball={{ ...start, scale: 1 }} trail={[]} charge={0} sweet={false}/>
            </div>
            <figcaption><span><Crosshair size={15}/> THE DAILY SOCCER GAME</span><span>7 SHOTS / 700 PTS</span></figcaption>
          </figure>
        </section>
        <div className="dg-launch-meta"><span><i/> Today’s round is open</span><span>One scorecard per day</span></div>
      </main>
    </LaunchLayout>
  );
}
