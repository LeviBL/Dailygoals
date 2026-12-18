import { Mail } from 'lucide-react';
import { GoalInfoPage } from '@/components/GoalInfoPage';

const email = 'contacthalftimer@gmail.com';

export default function GoalContact() {
  return (
    <GoalInfoPage section="Get in touch" title="Contact" intro="Found a bug, have a question, or noticed a shot that didn’t feel right? Send a note to Levi.">
      <a href={`mailto:${email}?subject=Daily%20Goals`} className="dg-launch-play break-all"><Mail size={17} className="shrink-0"/> {email}</a>
      <h2>If you’re reporting a bug</h2>
      <p>Include the round date, shot number, and what happened. It helps to know your device and browser, and whether you were using Space or the on-screen button. A screenshot is welcome if it shows the problem.</p>
      <h2>If it’s about your score</h2>
      <p>Scores are stored in your browser, so there isn’t an account record to recover if the data has been cleared. If your score is still visible, you can copy it from the scorecard and include it in your email. Please don’t send passwords or other sensitive information.</p>
    </GoalInfoPage>
  );
}
