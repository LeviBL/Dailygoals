import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownUp, ArrowLeft, ArrowRight, AudioLines, CalendarDays, CircleHelp, Crosshair, Goal, MoveHorizontal, Play, Ruler, Volume2, VolumeX, Wind, Zap } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { GoalPitch } from '@/components/GoalPitch';
import { GoalScorecard } from '@/components/GoalScorecard';
import { dailyShots, dayLabel, outcomeLabel, practiceShot, readScore, saveAttempt, utcDay, type Phase, type ShotResult } from '@/lib/daily-goals';
import { useGoalShot } from '@/lib/use-goal-shot';
import './daily-goals.css';

const steps = [
  { label: 'Horizontal', icon: MoveHorizontal, detail: 'Time the side-to-side arrow. Aim into the wind.' },
  { label: 'Vertical', icon: ArrowDownUp, detail: 'Lock the height as the arrow passes the target.' },
  { label: 'Power', icon: Zap, detail: 'Hold, then release near the lime mark to strike.' },
];
const phaseText: Record<Phase, string> = { ready: 'Start shot', horizontal: 'Lock horizontal', vertical: 'Lock vertical', power: 'Hold to shoot', flight: 'Shot in flight', result: 'Next shot' };
const pad = (n: number) => String(n).padStart(2, '0');

function Instructions() {
  return <ol className="dg-instructions">{steps.map((step, i) => <li key={step.label}><span className="dg-instruction-icon"><step.icon size={18}/></span><div><strong>{i + 1}. {step.label}</strong><p>{step.detail}</p></div></li>)}</ol>;
}

function DailyGame({ day }: { day: string }) {
  const [results, setResults] = useState(() => readScore(day));
  const [shotIndex, setShotIndex] = useState(results.length);
  const [mode, setMode] = useState<'daily' | 'score' | 'practice'>(() => results.length >= 7 ? 'score' : 'daily');
  const [practiceConditions, setPracticeConditions] = useState(practiceShot);
  const [practiceIndex, setPracticeIndex] = useState(1);
  const [muted, setMuted] = useState(false);
  const [help, setHelp] = useState(false);
  const daily = useMemo(() => dailyShots(day), [day]);
  const conditions = mode === 'practice' ? practiceConditions : daily[Math.min(shotIndex, 6)];
  const game = useGoalShot(conditions, muted, (shot: ShotResult) => {
    if (mode === 'daily') setResults(saveAttempt(day, results, shot));
  });
  const { phase } = game;
  const total = results.reduce((sum, shot) => sum + shot.points, 0);
  const last = shotIndex === 6 && mode === 'daily';
  const next = () => {
    if (mode === 'practice') {
      setPracticeConditions(practiceShot());
      setPracticeIndex(i => i + 1);
    } else {
      const saved = readScore(day);
      const count = Math.max(saved.length, results.length);
      if (saved.length > results.length) setResults(saved);
      if (count >= 7) setMode('score');
      else setShotIndex(count);
    }
    game.reset();
  };
  const act = () => {
    if (phase === 'result') next();
    else if (mode === 'daily' && phase === 'ready') {
      const saved = readScore(day);
      if (saved.length > results.length) {
        setResults(saved);
        setShotIndex(saved.length);
        if (saved.length >= 7) setMode('score');
      } else game.press();
    } else game.press();
  };
  const input = useRef({ act, release: game.release, cancel: game.cancel, enabled: true });
  const control = useRef<HTMLButtonElement>(null);
  const lastPowerRelease = useRef(-Infinity);
  useEffect(() => { input.current = { act, release: game.release, cancel: game.cancel, enabled: !help && mode !== 'score' }; });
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
  const displayShot = mode === 'practice' ? practiceIndex : shotIndex + 1;
  const buttonText = phase === 'result' && last ? 'View scorecard' : phaseText[phase];
  const windText = `${Math.abs(conditions.wind)} km/h`;
  const WindArrow = conditions.wind < 0 ? ArrowLeft : ArrowRight;

  return (
    <div className="dg-shell">
      <header className="dg-header">
        <div className="dg-wrap flex items-center justify-between gap-3">
          <div className="dg-brand"><span className="dg-brand-mark"><Goal size={23} strokeWidth={2.2}/></span><span>DAILY<span className="dg-brand-accent">GOALS</span><small>THE DAILY PENALTY GAME</small></span></div>
          <div className="flex items-center gap-2">
            <Dialog open={help} onOpenChange={open => { if (open) game.cancel(); setHelp(open); }}>
              <DialogTrigger asChild><button className="dg-outline dg-header-help"><CircleHelp size={17}/><span>How to play</span></button></DialogTrigger>
              <DialogContent className="dg-dialog max-w-[calc(100%-2rem)] rounded-2xl sm:max-w-md">
                <DialogHeader><DialogTitle className="text-2xl font-black">How to play</DialogTitle><DialogDescription className="text-[#526658]">Seven shots. Hit the lime target for 100 points. A goal outside the target earns up to 72 points based on how close you land; a miss earns zero.</DialogDescription></DialogHeader>
                <Instructions/>
                <p className="text-sm text-[#526658]">Use the on-screen button or <kbd>Space</kbd>. Longer shots need more power and drift further. A new challenge starts at midnight UTC.</p>
              </DialogContent>
            </Dialog>
            <button className="dg-outline dg-sound" onClick={() => setMuted(!muted)} aria-label={muted ? 'Unmute sound' : 'Mute sound'} title={muted ? 'Unmute sound' : 'Mute sound'}>{muted ? <VolumeX size={18}/> : <Volume2 size={18}/>}</button>
          </div>
        </div>
      </header>
      <main className="dg-wrap dg-main">
        <div className="dg-intro flex flex-wrap items-end justify-between gap-4">
          <div><p className="dg-kicker dg-edition"><i/> {mode === 'practice' ? 'TRAINING GROUND' : 'THE DAILY CHALLENGE'}</p><h1>{mode === 'practice' ? 'Practice' : 'Daily Challenge'}<span>.</span></h1><p>{mode === 'practice' ? 'Try new conditions without changing your daily score.' : 'Seven shots. Same conditions for everyone.'}</p></div>
          <div className="dg-date"><CalendarDays size={16}/>{dayLabel(day)}<span>UTC</span></div>
        </div>
        {mode === 'score' ? <GoalScorecard day={day} results={results} practice={() => { setPracticeConditions(practiceShot()); setPracticeIndex(1); setMode('practice'); }}/> : (
          <div className="dg-layout grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
            <section className="dg-game rounded-2xl" aria-label="Shooting game">
              <div className="dg-pitch-wrap">
                <GoalPitch conditions={conditions} phase={phase} horizontal={game.horizontal} vertical={game.vertical} result={game.result} ball={game.ball}/>
                <div className="dg-field-hud"><span><i/> {mode === 'practice' ? 'PRACTICE' : 'MATCH LIVE'}</span><span>SHOT {pad(displayShot)}{mode === 'daily' && ' / 07'}</span></div>
                <div className="dg-field-hud dg-field-conditions lg:hidden"><span><Ruler size={12}/> {conditions.distance} m</span><span aria-label={`Wind blowing ${conditions.wind < 0 ? 'left' : 'right'} at ${windText}`}><WindArrow size={12}/> {windText}</span></div>
                <div className="dg-result-area" aria-live="polite">{phase === 'result' && game.result && <div className="dg-result" data-result={game.result.kind}><strong>{outcomeLabel[game.result.kind]}</strong><span>+{game.result.points} PTS</span></div>}</div>
              </div>
              <div className="dg-controls">
                <div className="dg-steps" aria-label="Aiming stages">{steps.map((step, i) => <div key={step.label} className="dg-step" data-active={stage === i} data-done={stage > i}><span>{pad(i + 1)}</span><step.icon size={15}/><strong>{step.label}</strong></div>)}</div>
                <div className="dg-control-row">
                  <div className="dg-control-copy">
                    {stage === 2 ? <><p>{phase === 'power' ? 'Release near the lime mark' : 'Shot power'}</p><div className="dg-meter" aria-label={`Shot power ${Math.round(game.power * 100)} percent, ideal ${Math.round(game.ideal * 100)} percent`}><span style={{ width: `${game.power * 100}%` }}/><i style={{ left: `${game.ideal * 100}%` }}/></div></> : <><p>{phase === 'ready' ? 'Ready to take the shot?' : phase === 'horizontal' ? 'Time the left / right arrow' : 'Time the up / down arrow'}</p><small>Use <kbd>Space</kbd> or the button.</small></>}
                  </div>
                  <button ref={control} className="dg-action dg-shoot" aria-disabled={phase === 'flight'}
                    onClick={event => { if (phase !== 'flight' && phase !== 'power' && !(event.detail > 0 && event.timeStamp - lastPowerRelease.current < 250)) act(); }}
                    onPointerDown={event => { if (phase === 'power' && event.isPrimary && event.button === 0) { event.currentTarget.setPointerCapture(event.pointerId); game.press(); } }}
                    onPointerUp={event => { if (phase === 'power' && event.currentTarget.hasPointerCapture(event.pointerId)) { lastPowerRelease.current = event.timeStamp; game.release(); } }}
                    onLostPointerCapture={game.cancel} onPointerCancel={game.cancel}>{phase === 'ready' ? <Play size={15} fill="currentColor"/> : phase === 'power' ? <Zap size={16}/> : <ArrowRight size={17}/>} {buttonText}</button>
                </div>
              </div>
            </section>
            <aside className="dg-sidebar grid gap-4" aria-label="Match information">
              <section className="dg-panel rounded-2xl">
                <p className="dg-kicker dg-panel-tag"><AudioLines size={15}/> MATCH TRACKER</p>
                <h2>{mode === 'practice' ? 'Practice run' : 'Your round'}</h2>
                <div className="dg-match-score"><strong>{total}</strong><span> / 700 PTS</span></div>
                <ol className="dg-round" aria-label="Daily shot results">{Array.from({ length: 7 }, (_, i) => <li key={i} data-result={results[i]?.kind} data-current={mode === 'daily' && i === shotIndex && !results[i]} aria-label={`Shot ${i + 1}: ${results[i] ? outcomeLabel[results[i].kind] : i === shotIndex && mode === 'daily' ? 'Current' : 'Pending'}`}>{results[i]?.kind === 'target' ? <Crosshair size={15}/> : results[i]?.kind === 'goal' ? '✓' : results[i]?.kind === 'miss' ? '×' : i + 1}</li>)}</ol>
                <p className="dg-panel-note">{results.length} of 7 daily shots taken</p>
                {mode === 'practice' && <button className="dg-outline mt-3" onClick={() => { game.reset(); setMode('score'); }}><ArrowLeft size={15}/> Daily scorecard</button>}
              </section>
              <section className="dg-panel rounded-2xl">
                <p className="dg-kicker dg-panel-tag"><Crosshair size={15}/> SHOT CONDITIONS</p>
                <div className="dg-condition"><span><Ruler size={17}/> Distance</span><strong>{conditions.distance} m</strong></div>
                <div className="dg-condition"><span><Wind size={17}/> Wind</span><strong><WindArrow size={15} aria-label={conditions.wind < 0 ? 'Blowing left' : 'Blowing right'}/> {windText}</strong></div>
              </section>
              <details className="dg-panel dg-tips rounded-2xl" open><summary><CircleHelp size={16}/> <span>Quick tips</span></summary><Instructions/></details>
            </aside>
          </div>
        )}
      </main>
      <footer className="dg-wrap dg-footer flex flex-wrap items-center justify-between gap-2"><span><Goal size={16}/> DAILY GOALS</span><span>One daily challenge · Resets at 00:00 UTC</span></footer>
    </div>
  );
}

const Index = () => {
  const [day, setDay] = useState(utcDay);
  useEffect(() => {
    const update = () => setDay(utcDay());
    const timer = setInterval(update, 1000);
    window.addEventListener('focus', update);
    return () => { clearInterval(timer); window.removeEventListener('focus', update); };
  }, []);
  return <DailyGame key={day} day={day}/>;
};

export default Index;
