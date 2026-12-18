import { GoalInfoPage } from '@/components/GoalInfoPage';

export default function AboutGoals() {
  return (
    <GoalInfoPage section="The game" title="About Daily Goals" intro="Daily Goals is a daily soccer penalty challenge where players compete to see who can hit the most targets. Each day, players take on seven shots, with different distances, wind conditions, and target positions. Every player receives the same seven shots, making it possible to compare scores on an even playing field." play>
      <p>Using a three-part aiming system, players choose the direction, height, and power of each shot. Wind and distance affect the ball’s trajectory, making every attempt a test of precision and control.</p>
      <p>After completing the challenge, players receive a scorecard with their results for all seven shots. Those who want to keep playing can take on additional shots in Practice Mode.</p>
      <p>Daily Goals was created to bring the fun and competition of soccer penalties into a quick, daily game that anyone can play.</p>
      <p><strong>Created and developed by Levi Brous-Light.</strong></p>
    </GoalInfoPage>
  );
}
