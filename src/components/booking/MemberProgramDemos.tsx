import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { useTrainingProfile } from '../../lib/trainingProfileContext';
import { categoryToTrackId } from '../../lib/bodyTypeMatching';
import {
  TRAINING_TRACKS,
  type TrackLevel,
  type TrainingTrack,
} from '../../lib/trainingTracks';
import type { ClassCategory } from '../../lib/types';
import { TrackWorkoutProgram } from '../landing/TrackWorkoutProgram';

export function MemberProgramDemos() {
  const { user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const { preferredFigure, recommendedLevel, recommendedTrackId } =
    useTrainingProfile();

  const [activeLevel, setActiveLevel] = useState<TrackLevel>(
    recommendedLevel ?? 'Beginner'
  );
  const [openExerciseIdx, setOpenExerciseIdx] = useState<number | null>(0);
  const [savingCategory, setSavingCategory] = useState<ClassCategory | null>(
    null
  );

  useEffect(() => {
    if (recommendedLevel) {
      setActiveLevel(recommendedLevel);
    }
  }, [recommendedLevel]);

  const activeTrack: TrainingTrack | null = useMemo(() => {
    const preferredCategory = profile?.preferred_category;
    if (preferredCategory) {
      const byId = TRAINING_TRACKS.find(
        (t) => t.id === categoryToTrackId(preferredCategory)
      );
      if (byId) return byId;
      const byName = TRAINING_TRACKS.find(
        (t) => t.category.toLowerCase() === preferredCategory.toLowerCase()
      );
      if (byName) return byName;
    }
    if (recommendedTrackId) {
      return TRAINING_TRACKS.find((t) => t.id === recommendedTrackId) ?? null;
    }
    return null;
  }, [profile?.preferred_category, recommendedTrackId]);

  useEffect(() => {
    setOpenExerciseIdx(0);
  }, [activeTrack?.id, activeLevel]);

  async function handleSelectProgram(category: ClassCategory) {
    if (!user || savingCategory) return;
    if (profile?.preferred_category === category) return;

    setSavingCategory(category);
    const { error } = await supabase
      .from('profiles')
      .update({ preferred_category: category })
      .eq('id', user.id);
    setSavingCategory(null);

    if (error) {
      showToast(error.message, 'error');
      return;
    }

    await refreshProfile();
    showToast(`Loaded ${category} demo animations on your dashboard.`, 'success');
  }

  return (
    <section className="mt-8" aria-labelledby="member-program-demos-heading">
      <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p
            className="text-[11px] font-medium uppercase tracking-[0.14em]"
            style={{ color: 'var(--accent-ink)' }}
          >
            {activeTrack
              ? `Program Demo Library · ${activeTrack.category}`
              : 'Program Demo Library'}
          </p>
          <h2
            id="member-program-demos-heading"
            className="font-editorial mt-1 text-xl font-normal sm:text-2xl"
          >
            {activeTrack
              ? `Your ${activeTrack.category} demo animations`
              : 'Choose a program to see its demo animations'}
          </h2>
        </div>

        <Link
          to="/app/plans"
          className="editorial-link inline-flex items-center gap-1.5 self-start text-xs font-medium sm:self-auto"
          style={{ color: 'var(--accent-ink)' }}
        >
          Manage in Plans &amp; Focus
          <ArrowRight size={13} />
        </Link>
      </div>

      {/* Quick discipline switcher so members can jump between programs directly */}
      <div className="mb-4 flex flex-wrap gap-2">
        {TRAINING_TRACKS.map((track) => {
          const isCurrent = activeTrack?.id === track.id;
          const isSaving = savingCategory === track.category;
          return (
            <button
              key={track.id}
              type="button"
              disabled={Boolean(savingCategory)}
              onClick={() => handleSelectProgram(track.category)}
              aria-pressed={isCurrent}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors"
              style={{
                backgroundColor: isCurrent
                  ? 'var(--accent-strong)'
                  : 'var(--surface)',
                borderColor: isCurrent ? 'var(--accent)' : 'var(--hairline)',
                color: isCurrent ? 'var(--accent-on-strong)' : 'var(--ink)',
                opacity: savingCategory && !isSaving ? 0.6 : 1,
              }}
            >
              <span>{track.category}</span>
              {isSaving && <span className="opacity-75">…</span>}
            </button>
          );
        })}
      </div>

      {!activeTrack ? (
        <div
          className="theme-surface flex flex-col items-center justify-center rounded-[var(--radius-card)] border px-6 py-10 text-center"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div
            className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--hairline)',
              color: 'var(--accent-ink)',
            }}
          >
            <Play size={18} />
          </div>
          <p className="font-editorial text-lg font-normal">
            No training program selected yet
          </p>
          <p
            className="mt-1 max-w-md text-xs leading-relaxed"
            style={{ color: 'var(--muted)' }}
          >
            Pick a program above — such as Calisthenics, Muscle Building, Yoga,
            or Pilates — or choose your exercise box in Plans &amp; Exercise Focus
            to unlock every animated movement demo here.
          </p>
        </div>
      ) : (
        <div
          className="theme-surface overflow-hidden rounded-[var(--radius-card)] border p-5 sm:p-6"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b pb-4"
            style={{ borderColor: 'var(--hairline)' }}
          >
            <div>
              <p
                className="text-[11px] font-medium uppercase tracking-[0.14em]"
                style={{ color: 'var(--accent-ink)' }}
              >
                {activeTrack.tagline}
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                {activeTrack.levels[activeLevel].exercises.length} exercises in{' '}
                {activeLevel} · Select any row to play its interactive 3D
                animation
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeTrack.focusTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--hairline)',
                    color: 'var(--accent-ink)',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <TrackWorkoutProgram
            track={activeTrack}
            activeLevel={activeLevel}
            onSelectLevel={(lvl) => {
              setActiveLevel(lvl);
              setOpenExerciseIdx(0);
            }}
            openExerciseIdx={openExerciseIdx}
            onToggleExercise={(idx) =>
              setOpenExerciseIdx((prev) => (prev === idx ? null : idx))
            }
            onNextExercise={setOpenExerciseIdx}
            preferredFigure={preferredFigure}
            layoutSuffix="member-dashboard"
            title={`${activeTrack.category} Exercise Demos`}
            topMarginClassName="mt-5"
          />
        </div>
      )}
    </section>
  );
}
