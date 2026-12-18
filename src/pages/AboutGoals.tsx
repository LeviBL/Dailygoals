import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { GoalInfoPage } from '@/components/GoalInfoPage';

export default function AboutGoals() {
  return (
    <GoalInfoPage section="The game" title="About Daily Goals" intro="Daily Goals is a free soccer game by Levi Brous-Light. It takes the one-round-a-day format of Daily Holes and puts the ball on a penalty spot." play>
      <h2>One card a day</h2>
      <p>Everyone plays the same seven shots. The distance, wind, and target change from one shot to the next, but they don’t change from one player to another. The last target moves. There’s no keeper: if a shot goes wrong, the impact tells you what to work on.</p>
      <h2>Built around the kick</h2>
      <p>The idea is to make a well-hit ball feel good before you even see the points. You set direction and height, then release the kick yourself. Getting the timing right is part of the game, not something an aim assist does for you.</p>
      <h2>Play on your own terms</h2>
      <p>There’s no download and no account needed to play. Your scorecard stays in your browser, and practice is there after you finish if seven shots weren’t enough. Come back after midnight Eastern Time for a new round.</p>
      <Link to="/how-to-play" className="dg-launch-about">Read the rules <ArrowRight size={15}/></Link>
    </GoalInfoPage>
  );
}
