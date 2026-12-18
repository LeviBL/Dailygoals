import { Link } from 'react-router-dom';

const footerLinks = [
  [
    ['/how-to-play', 'How to play Daily Goals'], ['/guides', 'Guides'], ['/archive', 'Daily course archive'], ['/levels', 'Levels'], ['/faq', 'FAQ'], ['/strategy-guide', 'Strategy guide'],
  ],
  [
    ['/about', 'About Daily Goals'], ['/contact', 'Contact'], ['/terms', 'Terms of service'], ['/privacy', 'Privacy policy'],
  ],
];

export function GoalHomeFooter() {
  return (
    <footer className="dg-launch-wrap dg-home-footer border-t border-[var(--dg-line)] pb-6 pt-6">
      <nav aria-label="Daily Goals resources" className="grid gap-3">
        {footerLinks.map(row => (
          <ul className="flex flex-wrap gap-x-6 gap-y-2" key={row[0][0]}>
            {row.map(([path, label]) => <li key={path}><Link className="text-sm font-medium text-[var(--dg-muted)] underline underline-offset-4 hover:text-[var(--dg-green)]" to={path}>{label}</Link></li>)}
          </ul>
        ))}
      </nav>
      <p className="mt-6 border-t border-[var(--dg-line)] pt-4 text-xs text-[var(--dg-muted)]">Made by Levi Brous-Light</p>
    </footer>
  );
}
