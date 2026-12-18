import { Link } from 'react-router-dom';
import { GoalInfoPage } from '@/components/GoalInfoPage';

const lastUpdated = 'Last Updated: December 17, 2026';

export function GoalTerms() {
  return (
    <GoalInfoPage section={lastUpdated} title="Terms and Conditions" intro="By using Daily Goals, you agree to the following terms.">
      <h2>Use of the Website</h2>
      <p>Daily Goals is a free online soccer game intended for personal entertainment. You agree not to misuse the website, interfere with its operation, or attempt to manipulate game results.</p>
      <h2>Gameplay and Scores</h2>
      <p>Every player receives the same seven daily shots. We aim to keep the challenge fair, but scores and gameplay may occasionally be affected by technical issues.</p>
      <p>We reserve the right to correct scoring errors, address cheating, and make changes to the game.</p>
      <h2>Ownership</h2>
      <p>All original content, branding, graphics, and software on Daily Goals belong to Daily Goals or their respective owners. You may not copy or commercially use this content without permission.</p>
      <h2>Availability</h2>
      <p>We do our best to keep Daily Goals running, but we cannot guarantee uninterrupted access. Features may change or become unavailable at any time.</p>
      <h2>Disclaimer</h2>
      <p>Daily Goals is provided as is, without guarantees that the website will always be available or error-free. We are not responsible for losses resulting from technical issues or interruptions, to the extent permitted by law.</p>
      <h2>Changes to These Terms</h2>
      <p>We may update these terms as the website evolves. Continued use of Daily Goals means you accept the updated terms.</p>
      <p>For questions, contact us on the <Link to="/contact">contact page</Link>.</p>
    </GoalInfoPage>
  );
}

export function GoalPrivacy() {
  return (
    <GoalInfoPage section={lastUpdated} title="Privacy Policy" intro="Daily Goals respects your privacy. This policy explains what information may be collected when you use our website.">
      <h2>Information We Collect</h2>
      <p>Daily Goals may collect basic technical information, including your IP address, browser type, device information, and website usage.</p>
      <p>If you create an account, Supabase handles your email address and credentials for account access and password resets, and stores the username you choose. You can play without creating an account, and you can delete your account from the Account page.</p>
      <p>Round history and level progress stay in your browser. If you’re signed in and have set a username, viewing today’s completed scorecard posts your total to the daily leaderboard. The leaderboard can show your username and score publicly, but never your email address.</p>
      <h2>How We Use Information</h2>
      <p>We use collected information to:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>Operate and improve Daily Goals.</li><li>Save gameplay progress and scores.</li><li>Monitor website performance.</li><li>Fix technical issues.</li>
      </ul>
      <h2>Cookies</h2>
      <p>Daily Goals may use cookies or browser storage to remember preferences and gameplay progress. You can manage these through your browser settings.</p>
      <h2>Third-Party Services</h2>
      <p>We may use third-party services to host the website, store data, or analyze website traffic. These services may collect information as part of their operation.</p>
      <p>We do not sell your personal information.</p>
      <h2>Changes and Contact</h2>
      <p>This policy may be updated as Daily Goals develops.</p>
      <p>If you have questions about your privacy, contact us on the <Link to="/contact">contact page</Link>.</p>
    </GoalInfoPage>
  );
}
