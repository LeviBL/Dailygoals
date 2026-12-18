import type { CSSProperties } from 'react';
import type { Conditions, Phase, ShotResult } from '@/lib/daily-goals';
import { goal, horizontalRail, start, targetRings } from '@/lib/daily-goals';

type Point = { x: number; y: number; scale: number };
interface Props {
  conditions: Conditions;
  targetX: number;
  phase: Phase;
  horizontal: number;
  vertical: number;
  result: ShotResult | null;
  ball: Point;
  trail: Point[];
  charge: number;
  sweet: boolean;
}

export function GoalPitch({ conditions, targetX, phase, horizontal, vertical, result, ball, trail, charge, sweet }: Props) {
  const rail = horizontalRail(conditions);
  const landingX = rail.left + horizontal * (rail.right - rail.left);
  const verticalY = goal.top + vertical * (goal.bottom - goal.top);
  const impact = phase === 'result' && result;
  const bullseye = impact && result.points === 100;
  const hitRing = impact && targetRings.find(ring => ring.points === result.points);
  const liningUp = phase === 'horizontal' || phase === 'vertical' || phase === 'power';
  const aimColor = Math.abs(landingX - targetX) <= (phase === 'horizontal' ? 18 : 34) ? '#ddfb70' : '#f3fff2';
  return (
    <svg className="dg-pitch" data-bullseye={Boolean(bullseye)} viewBox="0 0 900 474" role="img" aria-label="Soccer pitch with a goal, scoring rings and timing indicators">
      <defs>
        <pattern id="dg-net" width="13" height="12" patternUnits="userSpaceOnUse"><path d="M13 0H0V12" fill="none" stroke="#c1dfc9" strokeOpacity=".54" strokeWidth="1"/></pattern>
        <pattern id="dg-crowd" width="34" height="15" patternUnits="userSpaceOnUse"><path d="M1 5h6m6 3h5m7-4h5M5 13h6m11-1h4" stroke="#88a392" strokeOpacity=".27" strokeWidth="2"/><path d="M9 3h2m9 3h3m8 6h2" stroke="#dce4b9" strokeOpacity=".48" strokeWidth="2"/></pattern>
        <pattern id="dg-grass" width="22" height="19" patternUnits="userSpaceOnUse"><path d="M2 5h3m6 8h4m4-11h2M5 17h2" stroke="#d4edaa" strokeOpacity=".16" strokeWidth="1"/></pattern>
        <radialGradient id="dg-ball" cx="33%" cy="28%" r="72%"><stop offset="0" stopColor="#fffdf4"/><stop offset=".7" stopColor="#e7ebdf"/><stop offset="1" stopColor="#9cae9e"/></radialGradient>
      </defs>
      <path fill="#203d35" d="M0 0h900v193H0z"/>
      <path fill="#18342e" d="M0 0h900v28H0zm0 75h900v12H0zm0 53h900v13H0z"/>
      <path fill="url(#dg-crowd)" d="M0 33h900v40H0zm0 57h900v36H0zm0 54h900v25H0z"/>
      <path d="M0 31h900M0 85h900M0 139h900" stroke="#658275" strokeWidth="2" opacity=".45"/>
      <path d="M116 28 65 171m210-143-34 143m143-143-13 143m145-143 13 143M625 28l34 143m125-143 51 143" stroke="#213f37" strokeWidth="13" opacity=".9"/>
      <path fill="#295244" d="M0 168h900v30H0z"/><path d="M0 170h900m0 23H0" stroke="#8cab86" opacity=".45"/>
      <g fill="#c1d7a8" opacity=".54" fontSize="10" fontFamily="monospace" fontWeight="700" letterSpacing="4"><text x="29" y="186">DAILY GOALS</text><text x="164" y="186">07 SHOTS</text><text x="676" y="186">PLAY DAILY</text><text x="809" y="186">DG / 07</text></g>
      <path fill="#327653" d="M0 195h900v279H0z"/>
      <path fill="#3a8358" d="M0 212h900v23H0zm0 54h900v36H0zm0 86h900v57H0z"/>
      <path fill="#438c5c" d="M0 409h900v65H0z"/><path fill="url(#dg-grass)" d="M0 196h900v278H0z"/>
      <g fill="none" stroke="#bcd9a6" strokeWidth="2" opacity=".69"><path d="M0 220h900M200 220 118 324h664l-82-104M292 220l-30 48h376l-30-48"/><path d="M365 324q85 79 170 0"/></g>
      <g fill="none" stroke="#ddf5d2" strokeLinecap="round" strokeWidth="1.4">
        {[[132, 234], [259, 325], [566, 295], [652, 352], [160, 396]].map(([x, y], i) => <path key={i} className="dg-wind-line" d={`M${x} ${y}h${14 + Math.abs(conditions.wind) * 1.7}`} style={{ '--dg-wind-speed': `${3.3 - Math.abs(conditions.wind) * .088}s`, '--dg-wind-delay': `${-i * .67}s`, '--dg-wind-travel': `${Math.sign(conditions.wind) * (24 + Math.abs(conditions.wind) * 3)}px` } as CSSProperties}/>)}
      </g>
      <ellipse cx="450" cy="259" rx="229" ry="18" fill="#173f2c" opacity=".44"/>
      <g className={impact && result.kind !== 'miss' ? 'dg-net-hit' : undefined}>
        <path d="M226 91h448l-46 30v125l46 34H226l46-34V121Z" fill="#142d26" opacity=".29"/>
        <path d="M226 91h448l-46 30H272Zm0 0 46 30v125l-46 34Zm448 0-46 30v125l46 34ZM272 121h356v125H272zm0 125h356l46 34H226Z" fill="url(#dg-net)" stroke="#bbd9c4" strokeOpacity=".58" strokeWidth="1.3"/>
        <path d="M226 280H674" stroke="#c9ead4" strokeWidth="2" strokeOpacity=".68"/>
      </g>
      <path d="M226 280V91h448v189" fill="none" stroke="#163d2d" strokeWidth="11" strokeLinejoin="round" opacity=".45" transform="translate(2 3)"/>
      <path d="M226 280V91h448v189" fill="none" stroke="#f3f9e9" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/>
      <g transform={`translate(${targetX} ${conditions.y})`}>
        <circle r="38" fill="#183625" fillOpacity=".78"/>
        {[...targetRings].reverse().map(ring => <circle key={ring.points} className={hitRing === ring ? 'dg-ring-hit' : undefined} r={ring.radius} fill={ring.color} fillOpacity={ring.points === 100 ? .82 : .28} stroke={ring.color} strokeWidth="2"/>)}
        <circle r="3" fill="#fff9dd"/>
      </g>
      {liningUp && <g fill="none" stroke={aimColor}>
        <path d={`M${landingX} 77V${phase === 'horizontal' ? 281 : Math.max(77, verticalY - 11)}`} strokeWidth="1.7" strokeDasharray="4 5" opacity=".75"/>
        {phase !== 'horizontal' && <>
          <path d={`M695 ${verticalY}H${landingX + 11}`} strokeWidth="1.4" strokeDasharray="4 5" opacity=".64"/>
          <circle cx={landingX} cy={verticalY} r="8" strokeWidth="2.4"/>
        </>}
      </g>}
      <g opacity={phase === 'horizontal' || phase === 'ready' ? 1 : .48}>
        <path d={`M${rail.left} 77H${rail.right}`} stroke="#c6dfbd" strokeOpacity=".65" strokeWidth="1.4"/>
        {[0, .25, .5, .75, 1].map(mark => <path key={mark} d={`M${rail.left + mark * (rail.right - rail.left)} 73v8`} stroke="#c6dfbd" strokeOpacity=".65" strokeWidth="1.4"/>)}
        <path d={`M${landingX-12} 62h24l-12 15Z`} fill={phase === 'horizontal' ? aimColor : '#dafa6b'} stroke="#18342e" strokeWidth="1.5"/>
      </g>
      <g opacity={phase === 'vertical' ? 1 : .47}>
        <path d="M700 91v189m-5-189h10m-9 47h8m-10 48h12m-10 47h8m-9 47h10" fill="none" stroke="#c6dfbd" strokeOpacity=".8" strokeWidth="1.4"/>
        <path d={`M719 ${verticalY-11}v22l-16-11Z`} fill="#dafa6b"/>
      </g>
      <ellipse cx={start.x} cy={start.y + 22} rx="28" ry="7" fill="#153f25" opacity=".62"/>
      {charge > 0 && <circle cx={start.x} cy={start.y} r={27 + charge * 8} fill="none" stroke={sweet ? '#dafa6b' : '#f1f7d5'} strokeWidth={sweet ? 4 : 2} opacity={.45 + charge * .5}/>}
      {trail.map((point, i) => <circle key={i} cx={point.x} cy={point.y} r={16 * point.scale * (1 - i * .14)} fill="#e9ffc6" opacity={.34 - i * .072}/>)}
      {impact && <g transform={`translate(${result.x} ${result.y})`}>
        <circle className="dg-impact" r={bullseye ? 43 : 24} fill="none" stroke={hitRing ? hitRing.color : '#fff7e6'} strokeWidth={bullseye ? 5 : 3}/>
        {hitRing && <g className="dg-impact-burst" fill="none" stroke={hitRing.color} strokeLinecap="round" strokeWidth={bullseye ? 4 : 2.5}>
          {Array.from({ length: bullseye ? 12 : 6 }, (_, i) => <path key={i} transform={`rotate(${i * (bullseye ? 30 : 60) + 10})`} d={`M${bullseye ? 25 : 16} 0h${i % 2 ? 11 : 19}`}/>)}
        </g>}
        <circle r="9" fill="none" stroke={hitRing ? hitRing.color : '#fff7e6'} strokeWidth="2"/>
      </g>}
      <g transform={`translate(${ball.x} ${ball.y}) scale(${ball.scale})`}>
        <g transform={`rotate(${phase === 'flight' ? (start.y-ball.y)*3.5 : 0})`}>
          <circle r="21" fill="url(#dg-ball)" stroke="#ffffff" strokeWidth=".7"/>
          <path d="m-4-7 10-3 7 8-5 10-11-1-5-7zm-14-4 6-7 7-2 1 5-6 7zm-3 15 5-2 6 8-2 7-5-4zm17 16 5-8 11 1 2 3-7 4zm22-30 3 8-1 8-5-2-1-10z" fill="#20342b"/>
          <path d="m-4-7 0-8m-4 15-8 2m13 5 4 5m7-4 4 5m1-15 2-4" fill="none" stroke="#6a7e70" strokeWidth=".9"/>
        </g>
      </g>
    </svg>
  );
}
