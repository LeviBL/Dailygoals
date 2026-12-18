import { ArrowRight, Crosshair, MoveHorizontal, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GoalInfoPage } from '@/components/GoalInfoPage';
import { targetRings } from '@/lib/daily-goals';

const steps = [
  { icon: MoveHorizontal, title: 'Lock your direction', text: 'Start the shot, then press Space or tap the shot button as the top arrow crosses your line. If the wind is blowing left, aim a little right of the target.' },
  { icon: Crosshair, title: 'Lock your height', text: 'Press Space or tap again to stop the arrow on the side of the goal. On longer shots, aim slightly above where you want the ball to land.' },
  { icon: Zap, title: 'Release in the green', text: 'Hold Space or hold the shot button to start the power meter. Release in the green zone. If you pass it, keep holding and catch it on the way back.' },
];

export function HowToPlay() {
  return (
    <GoalInfoPage section="The rules" title="How to play Daily Goals" intro="Seven shots, one scorecard. Get as close to the center of the target as you can." play>
      <h2>Take a shot</h2>
      <ol className="dg-launch-instructions">
        {steps.map(({ icon: Icon, title, text }, index) => <li key={title}><Icon size={19} aria-hidden="true"/><div><strong>{index + 1}. {title}</strong><p>{text}</p></div></li>)}
      </ol>
      <h2>What earns points?</h2>
      <dl className="dg-launch-points">
        {[...targetRings, { label: 'Goal outside the target', points: 5 }, { label: 'Miss', points: 0 }].map(({ label, points }) => <div key={label}><dt>{label}</dt><dd>{points} pts</dd></div>)}
      </dl>
      <p>A perfect card is 700 points. On shot seven, the target moves side to side. The game scores where it is when the ball arrives, not when you let go.</p>
      <h2>Finish the round</h2>
      <p>Choose Next shot to go straight back to aiming. After the seventh shot, open your scorecard to share it or unlock practice. If you leave partway through, you can resume on the same browser.</p>
    </GoalInfoPage>
  );
}

const guides = [
  { id: 'wind', title: 'Read the wind', blurb: 'Know which way to aim before you lock the first arrow.' },
  { id: 'power', title: 'Get the power right', blurb: 'Use both passes of the meter and learn what a long shot needs.' },
  { id: 'final-shot', title: 'Lead the moving target', blurb: 'Pick a spot the target is about to reach, not one it’s just left.' },
];

export function Guides() {
  return (
    <GoalInfoPage section="Training ground" title="Guides" intro="If a shot keeps going wrong, start with the one part you can change. These are the three worth learning first." play>
      <nav aria-label="Guide topics" className="grid gap-2 sm:grid-cols-3">
        {guides.map(guide => <a className="dg-info-jump" key={guide.id} href={`#${guide.id}`}><strong>{guide.title}</strong><span>{guide.blurb}</span></a>)}
      </nav>
      <section id="wind"><h2>Read the wind</h2><p>The arrow beside the MPH reading shows which way the ball will move. If it points right, start left. The top aiming arrow is your starting direction; it doesn’t correct for the wind. Start with a small offset on the early shots and leave more room as the wind picks up.</p></section>
      <section id="power"><h2>Get the power right</h2><p>The green band moves farther along the meter on longer shots. Watch the needle, not how long you’ve been holding. The return pass is just as good as the first. Too little power can leave you short; too much can send a well-aimed shot over the target.</p></section>
      <section id="final-shot"><h2>Lead the moving target</h2><p>Leave time for the kick to reach the net. A useful first try is to aim near one end of the target’s path, where it slows to turn. Use the power pass that puts the ball there around the same time. Don’t sacrifice a good release just to shoot sooner.</p></section>
      <Link to="/strategy-guide" className="dg-launch-about">Read the strategy guide <ArrowRight size={15}/></Link>
    </GoalInfoPage>
  );
}

export function StrategyGuide() {
  return (
    <GoalInfoPage section="Training ground" title="Strategy guide" intro="A ball that lands left and low tells you more than a score ever will. Look at the impact before you change how you shoot." play>
      <h2>Read the shot before pressing anything</h2>
      <p>Check the wind direction, distance, and where the target sits in the goal. A windy corner shot leaves less room for error than a target in the middle. If you’re not sure about the offset, favor the inside of the post. Five points for a goal is still better than zero.</p>
      <h2>Change one thing at a time</h2>
      <p>If your release was in the green but the impact was sideways, work on direction first. If it came in low on a long shot, aim higher. If you released outside the band, fix the release before drawing conclusions about either arrow.</p>
      <h2>Don’t chase the meter</h2>
      <p>Releasing late because you’re afraid to let the green band pass is a bad trade. Keep holding, watch it return, and release inside the band. Get comfortable hitting it from both directions so you have more options on the moving target.</p>
      <h2>Make practice count</h2>
      <p>After the daily, pick one thing to work on for a few shots. Get the height right on longer attempts, for example, before worrying about the bullseye. Practice uses fresh conditions and can’t change your daily score.</p>
      <Link to="/guides" className="dg-launch-about">Browse the individual guides <ArrowRight size={15}/></Link>
    </GoalInfoPage>
  );
}

const questions = [
  ['What is Daily Goals?', 'Daily Goals is a daily soccer penalty game. You get seven shots to hit seven targets inside the goal, with each shot presenting a different combination of distance, wind, and target placement.'],
  ['Do all players get the same daily challenge?', 'Yes! Every player gets the exact same seven shots each day, in the same order and under the same conditions. It’s all about skill.'],
  ['How many shots do I get each day?', 'You get seven shots per daily challenge. Choose carefully, because you only get one attempt at each shot.'],
  ['Can I replay the daily challenge?', 'No. Once you take a shot, that attempt is recorded. You can still play practice rounds after completing your daily challenge.'],
  ['How does aiming work?', 'You control your shot in three stages: horizontal direction, vertical direction, and power. Each stage gives you a chance to fine-tune your shot before kicking.'],
  ['Does wind affect my shots?', 'Yes. Every shot has its own wind direction and strength, which can push the ball off course. You’ll need to account for the conditions when aiming.'],
  ['How does scoring work?', 'Your score depends on how accurately you hit the target. Direct hits earn the most points, while shots that land close to the target can still earn partial credit.'],
  ['What happens after I finish all seven shots?', 'You’ll receive a scorecard showing your overall score, targets hit, accuracy, and the results of all seven attempts. You can share it with friends and compare results.'],
  ['What is Practice Mode?', 'Practice Mode lets you keep shooting after completing the daily challenge. You’ll face new combinations of distances, wind, and target positions, but practice scores won’t count toward the daily challenge.'],
  ['When does the daily challenge reset?', 'A new Daily Goals challenge becomes available every day at midnight EST. Everyone around the world gets the same new set of seven shots.'],
];

export function GoalFaq() {
  return (
    <GoalInfoPage section="Help" title="Frequently Asked Questions" intro="The rules, scoring, and daily reset at a glance.">
      {questions.map(([question, answer], index) => <section key={question}><h2>{index + 1}. {question}</h2><p>{answer}</p></section>)}
    </GoalInfoPage>
  );
}
