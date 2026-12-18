import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.js';
import { AppRoutes } from './App';

const pages = [
  ['/', 'Take your seven daily shots or work through 30 levels in this free browser soccer game.'],
  ['/play', 'Take today’s seven soccer penalty shots. Every player gets the same round.'],
  ['/about', 'Learn how the daily soccer penalty challenge works and who made it.'],
  ['/how-to-play', 'Learn how to aim, release the power meter, and score in Daily Goals.'],
  ['/guides', 'Read the wind, control your power, and lead moving targets.'],
  ['/strategy-guide', 'Get better at soccer penalties with practical tips on direction, height, and power.'],
  ['/faq', 'Answers to ten questions about daily shots, scoring, practice, and the midnight EST reset.'],
  ['/archive', 'Look up the seven daily shots and their conditions, starting December 17, 2026.'],
  ['/levels', 'Play 30 soccer levels with seven shots each. Clear the point target to unlock the next level.'],
  ['/contact', 'Contact the Daily Goals team with a question, score issue, or bug report.'],
  ['/terms', 'Read the terms for using the Daily Goals website and playing the game.'],
  ['/privacy', 'Learn how Daily Goals may collect and use information when you visit or play.'],
  ['/sign-in', 'Sign in or create a Daily Goals account with your email and password.'],
] as const;

const dist = resolve('dist');
const template = await readFile(join(dist, 'index.html'), 'utf8');
const root = '<div id="root"></div>';
if (!template.includes(root)) throw new Error('Could not find the app root in the built HTML');

await writeFile(join(dist, 'app.html'), template);

for (const [path, description] of pages) {
  const html = renderToString(<StaticRouter location={path}><AppRoutes/></StaticRouter>);
  if (!html.includes('<h1')) throw new Error(`No public page content rendered at ${path}`);
  const folder = join(dist, path.slice(1));
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, 'index.html'), template
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${description}">`)
    .replace(root, () => `<div id="root">${html}</div>`));
}

await rm(join(dist, '.prerender'), { force: true, recursive: true });
console.log(`Prerendered ${pages.length} public pages with readable HTML.`);
