import { Mail } from 'lucide-react';
import { GoalInfoPage } from '@/components/GoalInfoPage';

const email = 'contacthalftimer@gmail.com';

export default function GoalContact() {
  return (
    <GoalInfoPage section="Get in touch" title="Contact" intro="Send a note to the team.">
      <a href={`mailto:${email}?subject=Daily%20Goals`} className="dg-launch-play break-all"><Mail size={17} className="shrink-0"/> {email}</a>
      <h2>If you’re reporting a bug</h2>
      <p>Include the round date, shot number, and what happened. It helps to know your device and browser, and whether you were using Space or the on-screen button. A screenshot is welcome if it shows the problem.</p>
      <h2>If it’s about your score</h2>
      <p>Include the round date and the score you saw. If the scorecard is still visible, use Share score to copy it and include it in your email. Please don’t send passwords or other sensitive information.</p>
    </GoalInfoPage>
  );
}
