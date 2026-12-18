import { useSearchParams } from 'react-router-dom';
import { GoalInfoPage } from '@/components/GoalInfoPage';
import { challengeDay, dailyShots, dayLabel, readScore } from '@/lib/daily-goals';

const firstCourse = '2026-12-17';

export default function GoalArchive() {
  const [params, setParams] = useSearchParams();
  const today = challengeDay();
  const daysSinceLaunch = Math.floor((Date.parse(today) - Date.parse(firstCourse)) / 86_400_000);
  const dates = Array.from({ length: Math.max(0, daysSinceLaunch + 1) }, (_, i) => new Date(Date.parse(today) - i * 86_400_000).toISOString().slice(0, 10));
  const requested = params.get('day');
  const day = requested && dates.includes(requested) ? requested : today;
  if (dates.length === 0) return <GoalInfoPage section="Since December 17, 2026" title="Daily course archive" intro="The course archive opens on December 17, 2026." play><p>Course dates follow the daily reset at midnight EST.</p></GoalInfoPage>;
  const shots = dailyShots(day);
  const score = readScore(day);
  return (
    <GoalInfoPage section="Since December 17, 2026" title="Daily course archive" intro="Look up the seven shots for a date: where the targets sit, how far out you start, and which way the wind blows." play>
      <label htmlFor="archive-date" className="mb-2 block text-sm font-bold">Course date</label>
      <select id="archive-date" value={day} onChange={e => setParams({ day: e.target.value })} className="w-full rounded-lg border border-[var(--dg-line)] bg-[var(--dg-card)] px-3 py-2.5 text-sm font-semibold sm:w-auto">
        {dates.map(date => <option value={date} key={date}>{dayLabel(date)}{date === today ? ' · Today' : ''}</option>)}
      </select>
      <h2>{dayLabel(day)}</h2>
      {score.length === 7 && <p>Your saved score: <strong>{score.reduce((sum, shot) => sum + shot.points, 0)} / 700</strong>.</p>}
      <div className="dg-info-table-wrap">
        <table className="dg-info-table" aria-label={`Shot conditions for ${dayLabel(day)}`}>
          <thead><tr><th scope="col">Shot</th><th scope="col">Distance</th><th scope="col">Wind</th><th scope="col">Target</th></tr></thead>
          <tbody>{shots.map(({ distance, wind, x, y, travel }, i) => {
            const horizontal = x < 395 ? 'left' : x > 505 ? 'right' : 'center';
            const vertical = y < 155 ? 'High' : y > 215 ? 'Low' : 'Mid';
            return <tr key={i}><th scope="row">{i + 1}</th><td>{distance} m</td><td>{Math.abs(wind).toFixed(1)} MPH {wind < 0 ? 'left' : 'right'}</td><td>{travel ? 'Moving' : `${vertical} ${horizontal}`}</td></tr>;
          })}</tbody>
        </table>
      </div>
      <p>Only today’s round is playable as the daily. Older layouts are rebuilt with the current rules, so a layout may look different from when you originally played it.</p>
    </GoalInfoPage>
  );
}
