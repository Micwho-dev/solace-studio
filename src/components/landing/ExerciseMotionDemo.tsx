import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AlertTriangle,
  Eye,
  Maximize2,
  Pause,
  Play,
  RotateCw,
  X,
} from 'lucide-react';
import type { WorkoutExercise } from '../../lib/trainingTracks';
import type { FigureBody } from './anatomyMeshBuilder';
import {
  classifyExercise,
  computePose3D,
  evaluateClock,
  getPhasesForExercise,
  type CameraPOV,
} from './exerciseRig3d';
import {
  ThreeStageCanvas,
  type ThreeStageHandle,
} from './ThreeStageCanvas';

export type { CameraPOV, FigureBody };

interface ExerciseMotionDemoProps {
  exercise: WorkoutExercise;
  figure?: FigureBody;
  onFigureChange?: (fig: FigureBody) => void;
}

const POV_BUTTONS: Array<{ id: CameraPOV; label: string }> = [
  { id: 'side', label: 'Side' },
  { id: 'threeQuarter', label: '3/4' },
  { id: 'front', label: 'Front' },
];

const FIGURE_BUTTONS: Array<{ id: FigureBody; label: string }> = [
  { id: 'male', label: 'Male' },
  { id: 'female', label: 'Female' },
];

export function ExerciseMotionDemo({
  exercise,
  figure: controlledFigure,
  onFigureChange,
}: ExerciseMotionDemoProps) {
  const kind = useMemo(() => classifyExercise(exercise), [exercise]);
  const phases = useMemo(
    () => getPhasesForExercise(exercise, kind),
    [exercise, kind]
  );
  const totalDur = useMemo(
    () => phases.reduce((sum, p) => sum + p.dur, 0),
    [phases]
  );

  const [reduceMotion, setReduceMotion] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [pov, setPov] = useState<CameraPOV>('side');
  const [internalFigure, setInternalFigure] = useState<FigureBody>('male');
  const figure = controlledFigure ?? internalFigure;
  const setFigure = useCallback(
    (next: FigureBody) => {
      if (onFigureChange) onFigureChange(next);
      else setInternalFigure(next);
    },
    [onFigureChange]
  );
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [showMistake, setShowMistake] = useState(false);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [theaterOpen, setTheaterOpen] = useState(false);

  // Single master clock & imperative 3D stage handles (zero frame desync, works while paused)
  const clockRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);

  const mainStageRef = useRef<ThreeStageHandle>(null);
  const modalSideRef = useRef<ThreeStageHandle>(null);
  const modalFrontRef = useRef<ThreeStageHandle>(null);

  const phaseNameRef = useRef<HTMLElement>(null);
  const phaseTimerRef = useRef<HTMLSpanElement>(null);
  const barFillRefs = useRef<Array<HTMLDivElement | null>>([]);
  const modalPhaseNameRef = useRef<HTMLElement>(null);
  const modalPhaseTimerRef = useRef<HTMLSpanElement>(null);
  const modalBarFillRefs = useRef<Array<HTMLDivElement | null>>([]);

  const syncAll = useCallback(
    (clock: number) => {
      const { phaseIdx, phase, localElapsed } = evaluateClock(clock, phases);
      const localPct = Math.min((localElapsed / phase.dur) * 100, 100);
      const timeStr = `${Math.min(localElapsed, phase.dur).toFixed(1)}s`;

      if (phaseNameRef.current) phaseNameRef.current.textContent = phase.name;
      if (phaseTimerRef.current) phaseTimerRef.current.textContent = timeStr;
      if (modalPhaseNameRef.current) modalPhaseNameRef.current.textContent = phase.name;
      if (modalPhaseTimerRef.current) modalPhaseTimerRef.current.textContent = timeStr;

      phases.forEach((_, i) => {
        const w = `${i < phaseIdx ? 100 : i === phaseIdx ? localPct : 0}%`;
        const el = barFillRefs.current[i];
        if (el) el.style.width = w;
        const mel = modalBarFillRefs.current[i];
        if (mel) mel.style.width = w;
      });

      mainStageRef.current?.renderAtClock(clock);
      modalSideRef.current?.renderAtClock(clock);
      modalFrontRef.current?.renderAtClock(clock);
    },
    [phases]
  );

  // Respect prefers-reduced-motion & reset cleanly on exercise change
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReduceMotion(mq.matches);
      if (mq.matches) {
        setPlaying(false);
        clockRef.current = phases[0]?.dur ?? 1.5;
      } else {
        setPlaying(true);
        clockRef.current = 0;
      }
      lastTimeRef.current = null;
      syncAll(clockRef.current);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [exercise.id, phases, syncAll]);

  // Unified single rAF loop driving HUD + 3D canvases synchronously
  useEffect(() => {
    syncAll(clockRef.current);
    if (!playing) {
      lastTimeRef.current = null;
      return;
    }
    let rafId = 0;
    const tick = (now: number) => {
      if (lastTimeRef.current !== null) {
        const dt = ((now - lastTimeRef.current) / 1000) * speed;
        clockRef.current = (clockRef.current + dt) % totalDur;
      }
      lastTimeRef.current = now;
      syncAll(clockRef.current);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed, totalDur, syncAll]);

  // Sync newly mounted Theater stages immediately on open
  useEffect(() => {
    if (!theaterOpen) return;
    const id = requestAnimationFrame(() => syncAll(clockRef.current));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTheaterOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [theaterOpen, syncAll]);

  function handleSelectPov(next: CameraPOV) {
    setPov(next);
    mainStageRef.current?.resetCameraToPov(next);
  }

  function jumpToPhase(phaseIdx: number) {
    let start = 0;
    for (let i = 0; i < phaseIdx; i++) start += phases[i].dur;
    clockRef.current = start + phases[phaseIdx].dur * 0.65;
    setPlaying(false);
    // Explicitly repaint all stages & HUD immediately even if already paused
    syncAll(clockRef.current);
  }

  const badgeText = `${exercise.name.split('(')[0].trim()} · ${exercise.tempo}`;
  const mistakeText = useMemo(() => {
    const sample = computePose3D(kind, 1, exercise, 0, figure);
    return sample.mistakeLabel ?? null;
  }, [kind, exercise, figure]);

  return (
    <>
      <div
        role="group"
        aria-label={`Animated 3D demonstration: ${exercise.name}, tempo ${exercise.tempo}`}
        className="relative min-w-0 max-w-full overflow-hidden rounded-2xl border"
        style={{
          backgroundColor: '#24211d',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          color: '#f3ede6',
        }}
      >
        {/* Dedicated Studio Control Bar (above 3D viewport so head/bar never overlap) */}
        <div
          className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-2.5"
          style={{
            backgroundColor: '#201d19',
            borderColor: 'rgba(255, 255, 255, 0.08)',
          }}
        >
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
            <span
              className="min-w-0 max-w-full truncate rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em]"
              style={{
                backgroundColor: 'rgba(28, 26, 23, 0.9)',
                borderColor: 'rgba(255, 255, 255, 0.14)',
                color: '#f3ede6',
              }}
            >
              {badgeText}
            </span>
            {exercise.womenVariation === null && (
              <span
                className="rounded-full border px-2 py-0.5 text-[10px]"
                style={{
                  backgroundColor: 'rgba(28, 26, 23, 0.72)',
                  borderColor: 'rgba(224, 123, 90, 0.3)',
                  color: '#cfc5ba',
                }}
              >
                Same technique for all athletes
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Male / Female Figure Switcher */}
            <div
              role="group"
              aria-label="Anatomy figure"
              className="inline-flex rounded-full border p-0.5 text-[10px] font-medium"
              style={{
                backgroundColor: 'rgba(28, 26, 23, 0.9)',
                borderColor: 'rgba(255, 255, 255, 0.16)',
              }}
            >
              {FIGURE_BUTTONS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setFigure(b.id)}
                  aria-pressed={figure === b.id}
                  className="min-h-[34px] rounded-full px-2.5 py-1 transition-colors sm:min-h-[28px] sm:px-2"
                  style={
                    figure === b.id
                      ? { backgroundColor: '#e07b5a', color: '#1c1a17' }
                      : { color: '#d9cfc5' }
                  }
                >
                  {b.label}
                </button>
              ))}
            </div>

            {/* Side / 3/4 / Front POV Switcher */}
            <div
              role="group"
              aria-label="3D Camera point of view"
              className="inline-flex rounded-full border p-0.5 text-[10px] font-medium"
              style={{
                backgroundColor: 'rgba(28, 26, 23, 0.9)',
                borderColor: 'rgba(255, 255, 255, 0.16)',
              }}
            >
              {POV_BUTTONS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleSelectPov(b.id)}
                  aria-pressed={pov === b.id}
                  className="min-h-[34px] rounded-full px-2.5 py-1 transition-colors sm:min-h-[28px] sm:px-2"
                  style={
                    pov === b.id
                      ? { backgroundColor: '#e07b5a', color: '#1c1a17' }
                      : { color: '#d9cfc5' }
                  }
                >
                  {b.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={!playing}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 text-[11px] font-semibold transition-transform hover:scale-[1.03] sm:min-h-[30px]"
              style={{ backgroundColor: '#e07b5a', color: '#1c1a17' }}
            >
              {playing ? <Pause size={11} /> : <Play size={11} />}
              {playing ? 'Pause' : 'Play'}
            </button>

            <button
              type="button"
              onClick={() => setTheaterOpen(true)}
              aria-label={`Open full-screen dual-angle demonstration for ${exercise.name}`}
              title="Full-screen dual-POV 3D viewer"
              className="inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full border transition-colors hover:border-[#e07b5a] sm:h-[30px] sm:w-[30px]"
              style={{
                backgroundColor: 'rgba(28, 26, 23, 0.9)',
                borderColor: 'rgba(255, 255, 255, 0.18)',
                color: '#f3ede6',
              }}
            >
              <Maximize2 size={13} />
            </button>
          </div>
        </div>

        {/* Interactive 3D WebGL Biomechanics Studio Stage */}
        <ThreeStageCanvas
          ref={mainStageRef}
          exercise={exercise}
          kind={kind}
          pov={pov}
          figure={figure}
          phases={phases}
          showMistake={showMistake}
          autoOrbit={autoOrbit && !reduceMotion}
        />

        {/* Secondary Controls: Slow-Mo + Auto-Orbit + Form Check + Click-to-Scrub Phase Bar */}
        <div className="px-3.5 pb-3.5 pt-2">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <strong
              ref={phaseNameRef}
              className="text-xs font-semibold text-[#f3ede6]"
            >
              {phases[0]?.name}
            </strong>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
                aria-pressed={speed === 0.5}
                className="min-h-[32px] rounded-full border px-2.5 py-1 text-[10px] font-medium transition-colors sm:min-h-0 sm:px-2 sm:py-0.5"
                style={{
                  borderColor:
                    speed === 0.5 ? '#e07b5a' : 'rgba(255,255,255,0.16)',
                  color: speed === 0.5 ? '#e07b5a' : '#9a928a',
                }}
              >
                {speed === 0.5 ? '0.5× Slow' : '1× Speed'}
              </button>

              <button
                type="button"
                onClick={() => setAutoOrbit((o) => !o)}
                aria-pressed={autoOrbit}
                title="Toggle slow 3D turntable orbit"
                className="inline-flex min-h-[32px] items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium transition-colors sm:min-h-0 sm:px-2 sm:py-0.5"
                style={{
                  borderColor: autoOrbit
                    ? '#e07b5a'
                    : 'rgba(255,255,255,0.16)',
                  color: autoOrbit ? '#e07b5a' : '#9a928a',
                }}
              >
                <RotateCw size={9} />
                Orbit
              </button>

              {mistakeText && (
                <button
                  type="button"
                  onClick={() => setShowMistake((m) => !m)}
                  aria-pressed={showMistake}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium transition-colors sm:min-h-0 sm:px-2 sm:py-0.5"
                  style={{
                    borderColor: showMistake
                      ? '#f87171'
                      : 'rgba(255,255,255,0.16)',
                    color: showMistake ? '#f87171' : '#9a928a',
                  }}
                >
                  <AlertTriangle size={10} />
                  {showMistake ? mistakeText : 'Form check'}
                </button>
              )}

              <span
                ref={phaseTimerRef}
                className="tabular-nums text-[11px] text-[#9a928a]"
              >
                {reduceMotion && !playing ? 'Static' : '0.0s'}
              </span>
            </div>
          </div>

          {/* Click-to-Scrub Phase Segments */}
          <div
            className="flex h-2 gap-1"
            role="group"
            aria-label="Jump to movement phase"
          >
            {phases.map((p, i) => (
              <button
                key={p.name}
                type="button"
                onClick={() => jumpToPhase(i)}
                title={`Jump to ${p.name}`}
                aria-label={`Jump to ${p.name} (${p.dur}s)`}
                className="h-full overflow-hidden rounded transition-opacity hover:opacity-90"
                style={{
                  flex: p.dur,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                }}
              >
                <div
                  ref={(el) => {
                    barFillRefs.current[i] = el;
                  }}
                  className="h-full"
                  style={{ width: '0%', backgroundColor: '#e07b5a' }}
                />
              </button>
            ))}
          </div>

          <div className="mt-1.5 flex justify-between text-[10px] text-[#9a928a]">
            {phases.map((p) => (
              <span key={p.name} className="tabular-nums">
                {p.dur}s
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Full-Screen Dual-POV 3D Studio Theater Modal */}
      {theaterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full-screen 3D exercise demonstration: ${exercise.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
        >
          <div
            className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-3xl border p-5 sm:p-7"
            style={{
              backgroundColor: '#1c1a17',
              borderColor: 'rgba(255,255,255,0.14)',
              color: '#f3ede6',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#e07b5a]">
                  Dual-POV 3D Studio Demonstration · {exercise.sets} x {exercise.reps} · Tempo {exercise.tempo}
                </p>
                <h3 className="font-editorial mt-1 text-2xl font-normal">
                  {exercise.name}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Full-screen anatomy figure"
                  className="inline-flex min-h-[38px] items-center rounded-full border border-white/20 p-1 text-xs font-medium"
                >
                  {FIGURE_BUTTONS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setFigure(b.id)}
                      aria-pressed={figure === b.id}
                      className="rounded-full px-3 py-1 transition-colors"
                      style={
                        figure === b.id
                          ? { backgroundColor: '#e07b5a', color: '#1c1a17' }
                          : { color: '#d9cfc5' }
                      }
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
                {mistakeText && (
                  <button
                    type="button"
                    onClick={() => setShowMistake((m) => !m)}
                    aria-pressed={showMistake}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors"
                    style={{
                      borderColor: showMistake
                        ? '#f87171'
                        : 'rgba(255,255,255,0.2)',
                      color: showMistake ? '#f87171' : '#f3ede6',
                    }}
                  >
                    <AlertTriangle size={12} />
                    {showMistake ? mistakeText : 'Form check'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
                  className="min-h-[38px] rounded-full border border-white/20 px-3.5 text-xs font-medium"
                >
                  {speed === 0.5 ? '0.5× Slow-Mo' : '1× Normal'}
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold"
                  style={{ backgroundColor: '#e07b5a', color: '#1c1a17' }}
                >
                  {playing ? <Pause size={13} /> : <Play size={13} />}
                  {playing ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => setTheaterOpen(false)}
                  aria-label="Close full-screen viewer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 hover:border-[#e07b5a]"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Dual Side-by-Side 3D Camera Angles (Side View + Front View) */}
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="overflow-hidden rounded-2xl border border-white/10">
                <div className="flex items-center justify-between bg-[#24211d] px-3.5 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Eye size={13} className="text-[#e07b5a]" /> Side View (Spine &amp; Depth)
                  </span>
                </div>
                <ThreeStageCanvas
                  ref={modalSideRef}
                  exercise={exercise}
                  kind={kind}
                  pov="side"
                  figure={figure}
                  phases={phases}
                  showMistake={showMistake}
                />
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/10">
                <div className="flex items-center justify-between bg-[#24211d] px-3.5 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Eye size={13} className="text-[#e07b5a]" /> Front View (Symmetry &amp; Tracking)
                  </span>
                </div>
                <ThreeStageCanvas
                  ref={modalFrontRef}
                  exercise={exercise}
                  kind={kind}
                  pov="front"
                  figure={figure}
                  phases={phases}
                  showMistake={showMistake}
                />
              </div>
            </div>

            {/* Theater Phase Scrubber */}
            <div className="mt-4 rounded-2xl border border-white/10 bg-[#24211d] p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <strong ref={modalPhaseNameRef}>{phases[0]?.name}</strong>
                <span
                  ref={modalPhaseTimerRef}
                  className="tabular-nums text-[#9a928a]"
                >
                  0.0s
                </span>
              </div>
              <div className="flex h-2.5 gap-1.5">
                {phases.map((p, i) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => jumpToPhase(i)}
                    title={`Jump to ${p.name}`}
                    className="h-full overflow-hidden rounded"
                    style={{
                      flex: p.dur,
                      backgroundColor: 'rgba(255,255,255,0.1)',
                    }}
                  >
                    <div
                      ref={(el) => {
                        modalBarFillRefs.current[i] = el;
                      }}
                      className="h-full"
                      style={{ width: '0%', backgroundColor: '#e07b5a' }}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#24211d] p-4">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#e07b5a]">
                  How to perform
                </p>
                <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#f3ede6]/90">
                  {exercise.steps.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="tabular-nums font-semibold text-[#e07b5a]">
                        {i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#24211d] p-4 text-xs">
                <p className="font-medium uppercase tracking-[0.14em] text-[#e07b5a]">
                  Coaching Cue &amp; Progression
                </p>
                <p className="mt-2 text-sm text-[#f3ede6]">{exercise.cue}</p>
                <p className="mt-3 text-[#9a928a]">
                  <strong className="text-[#f3ede6]">Easier:</strong>{' '}
                  {exercise.regression}
                </p>
                <p className="mt-1.5 text-[#9a928a]">
                  <strong className="text-[#f3ede6]">Harder:</strong>{' '}
                  {exercise.progression}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
