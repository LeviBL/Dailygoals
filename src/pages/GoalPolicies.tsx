import { Link } from 'react-router-dom';
import { GoalInfoPage } from '@/components/GoalInfoPage';

export function GoalTerms() {
  return (
    <GoalInfoPage section="Site information" title="Terms of service" intro="These terms cover playing Daily Goals and using this website.">
      <h2>Playing the game</h2>
      <p>Daily Goals is free to play as a guest. There’s one daily round per date, and practice doesn’t replace the daily score. In this version, progress lives in your browser. Clearing site data or using another browser can leave you without access to a saved card.</p>
      <h2>Fair play</h2>
      <p>Play your own shots. Don’t use scripts to manufacture a score, tamper with rankings, impersonate other players, or interfere with the site. You’re welcome to share your own scorecards and screenshots.</p>
      <h2>Changes and availability</h2>
      <p>The game, its rules, and its features may change as it’s developed. The site may be unavailable from time to time, and local scores aren’t backed up to an account. Nothing here limits rights you have under applicable law.</p>
      <h2>Questions</h2>
      <p>For questions about these terms, use the <Link to="/contact">Contact page</Link>. For how this version handles data, see the <Link to="/privacy">Privacy policy</Link>.</p>
    </GoalInfoPage>
  );
}

export function GoalPrivacy() {
  return (
    <GoalInfoPage section="Site information" title="Privacy policy" intro="Here’s what Daily Goals saves when you play, where it goes, and what you can remove.">
      <h2>Scores stay in your browser</h2>
      <p>The game uses browser storage to save each day’s shot results and points so you can resume a round or reopen a scorecard. The current guest game doesn’t send those results to a leaderboard or sync them to an account. There’s no working sign-in form collecting a name, email, or password.</p>
      <h2>Visiting the site</h2>
      <p>Our hosting provider may receive ordinary request information, such as your IP address and browser details, when it serves the site. The site also loads typefaces from Google Fonts, which receives the network request for those files.</p>
      <h2>Sharing and email</h2>
      <p>Share score uses your device’s share menu or copies the score to your clipboard. You decide where to post it. If you email us, we receive your email address and what you send so we can read and respond to your message.</p>
      <h2>Clear your saved data</h2>
      <p>You can remove saved cards by clearing this site’s data in your browser settings. This also removes any round in progress on that browser. For a privacy question, use the <Link to="/contact">Contact page</Link>.</p>
    </GoalInfoPage>
  );
}
