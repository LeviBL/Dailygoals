import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { GoalHomeFooter } from '@/components/GoalHomeFooter';
import { GoalLevelResult } from '@/components/GoalLevelResult';
import { levelCount, levelGoal, levelRoundId, levelShots, saveLevelBest, unlockedLevel } from '@/lib/goal-levels';
import { GoalBrand } from '@/components/GoalBrand';
import { ArrowDownUp, ArrowLeft, ArrowRight, AudioLines, CalendarDays, CircleHelp, CircleUserRound, Crosshair, MoveHorizontal, Play, Ruler, Sparkles, Volume2, VolumeX, Wind, Zap } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { GoalPitch } from '@/components/GoalPitch';
import { GoalScorecard } from '@/components/GoalScorecard';
import { GoalFirstShotDialog } from '@/components/GoalFirstShotDialog';
import { useSession } from '@/components/SessionContextProvider';
import { GoalLeaderboard } from '@/components/GoalLeaderboard';
import { challengeDay, clearRound, dailyShots, dayLabel, hasSavedShots, powerWindow, practiceShot, readScore, saveAttempt, shotLabel, targetRings, type Conditions, type Phase, type ShotResult } from '@/lib/daily-goals';
import { useGoalShot } from '@/lib/use-goal-shot';
import './daily-goals.css';

const tutorialKey = 'daily-goals:tutorial-seen';
const tutorialShot: Conditions = { distance: 12, wind: 1, travel: 0, x: 460, y: 185, timingScale: 1.25 };
let tutorialSeen = false;

function shouldShowTutorial() {
  if (typeof window === 'undefined' || tutorialSeen) return false;
  try { if (localStorage.getItem(tutorialKey)) return false; } catch { /* Use session state. */ }
  return !hasSavedShots();
}

const steps = [
  { label: 'Left / right', icon: MoveHorizontal, detail: 'Aim into the wind. The arrow shows your aim before the wind pushes the ball.' },
  { label: 'Up / down', icon: ArrowDownUp, detail: 'Aim a little higher for longer shots. The ball drops more over distance.' },
  { label: 'Power', icon: Zap, detail: 'Hold to sweep back and forth. Let go when the meter crosses the green zone.' },
];
const phaseText: Record<Phase, string> = { ready: 'Start shot', horizontal: 'Lock direction', vertical: 'Lock height', power: 'Hold to shoot', flight: 'In flight', result: 'Next shot' };
const pad = (n: number) => String(n).padStart(2, '0');

function Instructions() {
  return <ol className="dg-instructions">{steps.map((step, i) => <li key={step.label}><span className="dg-instruction-icon"><step.icon size={18}/></span><div><strong>{i + 1}. {step.label}</strong><p>{step.detail}</p></div></li>)}</ol>;
}

function ShotRound({ day, level }: { day: string; level?: number }) {
  const roundId = level ? levelRoundId(level) : day;
  const [results, setResults] = useState(() => readScore(roundId));
  const [shotIndex, setShotIndex] = useState(results.length);
  const [mode, setMode] = useState<'round' | 'score' | 'practice' | 'tutorial'>(() => results.length >= 7 ? 'score' : 'round');
  const [showTutorial, setShowTutorial] = useState(() => !level && results.length === 0 && shouldShowTutorial());
  const [practiceConditions, setPracticeConditions] = useState(practiceShot);
  const [practiceIndex, setPracticeIndex] = useState(1);
  const [muted, setMuted] = useState(false);
  const [help, setHelp] = useState(false);
  const shots = useMemo(() => level ? levelShots(level) : dailyShots(day), [day, level]);
  const warmUp = mode === 'tutorial';
  const practicing = warmUp || mode === 'practice';
  const conditions = warmUp ? tutorialShot : mode === 'practice' ? practiceConditions : shots[Math.min(shotIndex, 6)];
  useEffect(() => {
    if (!showTutorial) return;
    tutorialSeen = true;
    try { localStorage.setItem(tutorialKey, '1'); } catch { /* Remember for this browser session. */ }
  }, [showTutorial]);
  const game = useGoalShot(conditions, muted, (shot: ShotResult) => {
    if (mode !== 'round') return;
    const saved = saveAttempt(roundId, results, shot);
    if (level) saveLevelBest(level, saved);
    setResults(saved);
  });
  const { phase } = game;
  const total = results.reduce((sum, shot) => sum + shot.points, 0);
  const earlyClear = level !== undefined && level < levelCount && results.length < 7 && total >= levelGoal(level);
  const last = shotIndex === 6 && mode === 'round';
  const retry = () => {
    clearRound(roundId);
    setResults([]);
    setShotIndex(0);
    setMode('round');
    game.reset();
  };
  const startDaily = () => {
    const saved = readScore(roundId);
    setResults(saved);
    setShotIndex(saved.length);
    setMode(saved.length >= 7 ? 'score' : 'round');
    game.reset();
  };
  const next = () => {
    if (warmUp) {
      startDaily();
      return;
    }
    if (mode === 'practice') {
      setPracticeConditions(practiceShot(practiceConditions));
      setPracticeIndex(i => i + 1);
    } else {
      const saved = readScore(roundId);
      const count = Math.max(saved.length, results.length);
      if (saved.length > results.length) setResults(saved);
      if (count >= 7) {
        game.reset();
        setMode('score');
        return;
      }
      setShotIndex(count);
    }
    game.reset(true);
  };
  const act = () => {
    if (phase === 'result') next();
    else if (mode === 'round' && phase === 'ready') {
      const saved = readScore(roundId);
      if (saved.length > results.length) {
        setResults(saved);
        setShotIndex(saved.length);
        if (saved.length >= 7) setMode('score');
      } else game.press();
    } else game.press();
  };
  const controlsEnabled = !help && !showTutorial && mode !== 'score';
  const input = useRef({ act, release: game.release, cancel: game.cancel, enabled: controlsEnabled });
  const control = useRef<HTMLButtonElement>(null);
  const lastPowerRelease = useRef(-Infinity);
  useEffect(() => { input.current = { act, release: game.release, cancel: game.cancel, enabled: controlsEnabled }; });
  useEffect(() => {
    let held = false;
    const down = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || !input.current.enabled || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof HTMLElement && event.target !== control.current && event.target.closest('button, a, input, textarea, select, [contenteditable]')) return;
      event.preventDefault();
      if (event.repeat) return;
      held = true;
      input.current.act();
    };
    const up = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || !held) return;
      held = false;
      event.preventDefault();
      if (input.current.enabled) input.current.release();
      else input.current.cancel();
    };
    const blur = () => { held = false; input.current.cancel(); };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur); };
  }, []);
  const stage = phase === 'vertical' ? 1 : ['power', 'flight', 'result'].includes(phase) ? 2 : 0;
  const displayShot = warmUp ? 1 : mode === 'practice' ? practiceIndex : shotIndex + 1;
  const buttonText = phase === 'result' && warmUp ? 'Start daily challenge' : phase === 'result' && last ? 'View scorecard' : phase === 'power' && game.charging ? 'Release to shoot' : phaseText[phase];
  const result = phase === 'result' ? game.result : null;
  const windText = `${Math.abs(conditions.wind).toFixed(1)} MPH`;
  const WindArrow = conditions.wind < 0 ? ArrowLeft : ArrowRight;
  const { session } = useSession();

  return (
    <div className="dg-shell">
      {!level && <GoalFirstShotDialog open={showTutorial} skip={() => setShowTutorial(false)} practice={() => { setMode('tutorial'); setShowTutorial(false); }} restoreFocus={() => control.current?.focus({ preventScroll: true })}/>}
      <header className="dg-header">
        <div className="dg-wrap flex items-center justify-between gap-3">
          <GoalBrand/>
          <div className="flex items-center gap-2">
            <Link to={session ? '/account' : '/sign-in'} className="dg-outline dg-sound" aria-label={session ? 'Account' : 'Sign in'} title={session ? 'Account' : 'Sign in'}><CircleUserRound size={18}/></Link>
            <Dialog open={help} onOpenChange={open => { if (open) game.cancel(); setHelp(open); }}>
              <DialogTrigger asChild><button className="dg-outline dg-header-help"><CircleHelp size={17}/><span>How to play</span></button></DialogTrigger>
              <DialogContent className="dg-dialog max-w-[calc(100%-2rem)] rounded-2xl sm:max-w-md">
                <DialogHeader><DialogTitle className="text-2xl font-black">How to play</DialogTitle><DialogDescription className="text-[#526658]">Seven shots. Aim for the center of the target: 100 for a bullseye, 65 for the inner ring, 20 for the outer rim, 5 for a goal, and 0 for a miss.</DialogDescription></DialogHeader>
                <Instructions/>
                <p className="text-sm text-[#526658]">Use the on-screen button or <kbd>Space</kbd>. {level ? `This level takes ${levelGoal(level)} points to clear.` : 'The daily challenge resets at midnight EST.'}</p>
              </DialogContent>
            </Dialog>
            <button className="dg-outline dg-sound" onClick={() => setMuted(!muted)} aria-label={muted ? 'Unmute sound' : 'Mute sound'} title={muted ? 'Unmute sound' : 'Mute sound'}>{muted ? <VolumeX size={18}/> : <Volume2 size={18}/>}</button>
          </div>
        </div>
      </header>
      <main className="dg-wrap dg-main">
        <div className="dg-intro flex flex-wrap items-end justify-between gap-4">
          {practicing ? (
            <div><p className="dg-kicker dg-edition"><i/> TRAINING GROUND</p><h1 className="dg-compact-heading">{warmUp ? 'Warm-up shot' : 'Practice'}</h1><p>{warmUp ? 'One shot. It won’t count toward today’s score.' : 'Try new conditions without changing your daily score.'}</p></div>
          ) : level ? (
            <div className="self-center"><Link to="/levels" className="dg-kicker dg-edition"><ArrowLeft size={13}/> All levels</Link><h1 className="dg-compact-heading">Level {level}</h1><p>Score {levelGoal(level)} points in up to seven shots to clear it.</p></div>
          ) : (
            <div className="self-center"><h1 className="sr-only">Daily Challenge</h1><p>Seven shots. Same conditions for everyone.</p></div>
          )}
          {warmUp ? (phase !== 'result' && <button type="button" className="dg-outline" onClick={startDaily}>Skip to daily <ArrowRight size={15}/></button>)
            : level ? <div className="ml-auto flex items-center gap-2"><div className="dg-date">LEVEL {level} / {levelCount}</div><button type="button" className="dg-outline" onClick={retry}>Restart level</button></div>
            : <div className="dg-date"><CalendarDays size={16}/>{dayLabel(day)}<span>EST</span></div>}
        </div>
        {mode === 'score' ? (
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            <GoalScorecard day={day} level={level} results={results} practice={level ? undefined : () => { setPracticeConditions(practiceShot()); setPracticeIndex(1); setMode('practice'); }}/>
            {level ? <GoalLevelResult level={level} total={total} retry={retry}/> : <GoalLeaderboard day={day} results={results}/>}
          </div>
        ) : (
          <div className="dg-layout grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
            <section className="dg-game rounded-2xl" aria-label="Shooting game">
              <div className="dg-pitch-wrap">
                <GoalPitch conditions={conditions} targetX={game.targetX} phase={phase} horizontal={game.horizontal} vertical={game.vertical} result={game.result} ball={game.ball} trail={game.trail} charge={game.charging ? game.power : 0} sweet={game.sweet}/>
                <div className="dg-field-hud"><span className="ml-auto">{practicing ? 'PRACTICE ' : ''}SHOT {pad(displayShot)}{warmUp ? ' / 01' : mode === 'round' ? ' / 07' : ''}</span></div>
                <div className="dg-field-hud dg-field-conditions"><span title="Distance"><Ruler size={14}/> {conditions.distance} m</span><span title={conditions.wind < 0 ? 'Wind blowing left' : 'Wind blowing right'}><Wind size={14}/> {windText} <WindArrow size={14}/></span></div>
                <div className="dg-result-area" aria-live="polite">{result && <div className="dg-result" data-result={result.kind} data-bullseye={result.points === 100}>{result.points === 100 && <Sparkles size={20} aria-hidden="true"/>}<strong>{shotLabel(result)}</strong><span>+{result.points} PTS</span></div>}</div>
              </div>
              <div className="dg-controls">
                <div className="dg-steps" aria-label="Aiming stages">{steps.map((step, i) => <div key={step.label} className="dg-step" data-active={stage === i} data-done={stage > i}><span>{pad(i + 1)}</span><step.icon size={15}/><strong>{step.label}</strong></div>)}</div>
                <div className="dg-control-row">
                  <div className="dg-control-copy">
                    {phase === 'power' || phase === 'flight' ? <><p>{phase === 'flight' ? 'Shot power' : game.charging && game.sweet ? 'Release now!' : 'Release in the green zone'}</p><div className="dg-meter" data-sweet={game.sweet} role="meter" aria-label="Shot power" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(game.power * 100)}><span style={{ width: `${game.power * 100}%` }}/><i style={{ left: `${(game.ideal - powerWindow) * 100}%`, width: `${powerWindow * 200}%` }}/></div></> : <><p>{phase === 'ready' ? (conditions.travel ? 'Final shot: moving target' : 'Aim for the bullseye') : phase === 'horizontal' ? 'Aim against the wind' : phase === 'vertical' ? 'Aim higher on longer shots' : warmUp ? 'Warm-up complete.' : 'Ready for the next shot?'}</p><small><kbd>Space</kbd> or tap the button</small></>}
                  </div>
                  <button ref={control} className="dg-action dg-shoot" data-sweet={game.charging && game.sweet} aria-disabled={phase === 'flight'}
                    onClick={event => {
                      if (phase === 'flight' || phase === 'power') return;
                      if (event.detail === 0 || ((phase === 'ready' || phase === 'result') && event.timeStamp - lastPowerRelease.current >= 250)) act();
                    }}
                    onPointerDown={event => {
                      if (!event.isPrimary || event.button !== 0) return;
                      if (phase === 'horizontal' || phase === 'vertical') act();
                      else if (phase === 'power') { event.currentTarget.setPointerCapture(event.pointerId); game.press(); }
                    }}
                    onPointerUp={event => { if (phase === 'power' && event.currentTarget.hasPointerCapture(event.pointerId)) { lastPowerRelease.current = event.timeStamp; game.release(); } }}
                    onLostPointerCapture={game.cancel} onPointerCancel={game.cancel}>{phase === 'ready' ? <Play size={15} fill="currentColor"/> : phase === 'power' ? <Zap size={16}/> : <ArrowRight size={17}/>} {buttonText}</button>
                </div>
                {earlyClear && (phase === 'ready' || phase === 'result') && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--dg-line)] bg-[var(--dg-paper)] p-3 text-[var(--dg-ink)]">
                    <p role="status" className="text-sm font-bold">Level cleared! Keep shooting or move on.</p>
                    <Link className="dg-action" to={`/levels/${level + 1}`}>Next level <ArrowRight size={16}/></Link>
                  </div>
                )}
              </div>
            </section>
            <aside className="dg-sidebar grid gap-4" aria-label="Match information">
              {!warmUp && <section className="dg-panel rounded-2xl">
                <p className="dg-kicker dg-panel-tag"><AudioLines size={15}/> MATCH TRACKER</p>
                <h2>{mode === 'practice' ? 'Practice run' : 'Your round'}</h2>
                <div className="dg-match-score"><strong>{total}</strong><span> / 700 PTS</span></div>
                <ol className="dg-round" aria-label="Round shot results">{Array.from({ length: 7 }, (_, i) => <li key={i} data-result={results[i]?.kind} data-bullseye={results[i]?.ring === 'Bullseye'} data-current={mode === 'round' && i === shotIndex && !results[i]} aria-label={`Shot ${i + 1}: ${results[i] ? `${shotLabel(results[i])}, ${results[i].points} points` : i === shotIndex && mode === 'round' ? 'Current' : 'Pending'}`}>{results[i]?.kind === 'target' ? <Crosshair size={15}/> : results[i]?.kind === 'goal' ? '✓' : results[i]?.kind === 'miss' ? '×' : i + 1}</li>)}</ol>
                <p className="dg-panel-note">{results.length} of 7 shots taken{level ? ` · Goal: ${levelGoal(level)} pts` : ''}</p>
                {mode === 'practice' && <button className="dg-outline mt-3" onClick={() => { game.reset(); setMode('score'); }}><ArrowLeft size={15}/> Daily scorecard</button>}
              </section>}
              <section className="dg-panel rounded-2xl">
                <p className="dg-kicker dg-panel-tag"><Crosshair size={15}/> TARGET POINTS</p>
                <ul className="dg-ring-key">{targetRings.map(ring => <li key={ring.points}><span><i style={{ backgroundColor: ring.color }}/>{ring.label}</span><strong>{ring.points}</strong></li>)}</ul>
                <p className="dg-panel-note">Goal: 5 pts · Miss: 0 pts</p>
              </section>
            </aside>
          </div>
        )}
      </main>
      <GoalHomeFooter/>
    </div>
  );
}

const Index = () => {
  const [day, setDay] = useState(challengeDay);
  useEffect(() => {
    const update = () => setDay(challengeDay());
    const timer = setInterval(update, 1000);
    window.addEventListener('focus', update);
    return () => { clearInterval(timer); window.removeEventListener('focus', update); };
  }, []);
  return <ShotRound key={day} day={day}/>;
};

export function LevelRound() {
  const { level: routeLevel } = useParams();
  const level = Number(routeLevel);
  if (!Number.isInteger(level) || level < 1 || level > unlockedLevel()) return <Navigate to="/levels" replace/>;
  return <ShotRound key={level} day={challengeDay()} level={level}/>;
}

export default Index;
