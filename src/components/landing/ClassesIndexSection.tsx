import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  Compass,
  Dumbbell,
  Flower2,
  Repeat,
  StretchHorizontal,
  Wrench,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { STUDIO_IMAGES } from '../../lib/images';
import type { ClassCategory, StudioClass } from '../../lib/types';
import { EditorialImage } from '../ui/EditorialImage';

export type TrackLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface WorkoutExercise {
  name: string;
  prescription: string;
  rest: string;
  cue: string;
}

export interface TrackLevelProgram {
  summary: string;
  warmup?: string;
  cooldown?: string;
  exercises: WorkoutExercise[];
}

export interface TrainingTrack {
  id: string;
  category: ClassCategory;
  tagline: string;
  cardSummary: string;
  description: string;
  focusTags: string[];
  formatNote?: string;
  safetyNote?: string;
  subListTitle?: string;
  subListSteps?: string[];
  subListMeta?: string;
  sessionInfo: {
    duration: string;
    frequency: string;
    equipment: string;
  };
  levels: Record<TrackLevel, TrackLevelProgram>;
}

const TRACK_ICONS: Record<ClassCategory, typeof Dumbbell> = {
  'Muscle Building': Dumbbell,
  Yoga: Flower2,
  Calisthenics: Activity,
  Pilates: Compass,
  Strength: Dumbbell,
  HIIT: Zap,
  Mobility: StretchHorizontal,
};

/**
 * Editable training tracks data array.
 * To add or edit a track, copy an existing object below and update its fields.
 */
export const TRAINING_TRACKS: TrainingTrack[] = [
  {
    id: 'muscle-building',
    category: 'Muscle Building',
    tagline: 'HYPERTROPHY & TEMPO',
    cardSummary:
      'Progressive compound lifts, controlled eccentrics, and structured strength volume.',
    description:
      'Structured resistance training built around mechanical tension and controlled eccentrics (3-1-1-0 tempo) across a Push / Pull / Legs weekly split. Add 1-2 reps or 2.5 kg once you hit the top of your rep range at target RPE/RIR.',
    focusTags: ['Hypertrophy', 'Tempo Control', 'Progressive Overload'],
    formatNote: 'Example weekly split: Push / Pull / Legs · Target 1-3 RIR (RPE 7-9).',
    sessionInfo: {
      duration: '50-60 min',
      frequency: '3-5x / week',
      equipment: 'Barbell, dumbbells, bench, pull-up bar, plates/bands',
    },
    levels: {
      Beginner: {
        summary: 'Learn crisp bracing and 3-1-1-0 eccentric control at 2-3 RIR.',
        exercises: [
          {
            name: 'Goblet / Back Squat',
            prescription: '3 x 8-10 (3-1-1-0)',
            rest: '120s',
            cue: 'Brace ribs down, track knees over mid-foot, pause 1s at depth.',
          },
          {
            name: 'Dumbbell Romanian Deadlift',
            prescription: '3 x 8-10 (3-1-1-0)',
            rest: '90s',
            cue: 'Push hips straight back while keeping bells shaved along thighs.',
          },
          {
            name: 'Flat Dumbbell / Bench Press',
            prescription: '3 x 8-12 (3-1-1-0)',
            rest: '90s',
            cue: 'Pin shoulder blades down and back; lower for 3 full seconds.',
          },
          {
            name: 'Seated Overhead Press',
            prescription: '3 x 8-10 (3-1-1-0)',
            rest: '90s',
            cue: 'Squeeze glutes, keep wrists stacked over elbows, press vertically.',
          },
          {
            name: 'Chest-Supported / Barbell Row',
            prescription: '3 x 8-12 (3-1-1-0)',
            rest: '90s',
            cue: 'Pull elbows toward hips and pause briefly before lowering.',
          },
          {
            name: 'Weighted Push-Up / Assisted Dip',
            prescription: '3 x 8-12 (3-1-1-0)',
            rest: '75s',
            cue: 'Keep ribs tucked, elbows ~45 degrees, full lockout each rep.',
          },
        ],
      },
      Intermediate: {
        summary: 'Push / Pull / Legs volume blocks working at 1-2 RIR (RPE 8-8.5).',
        exercises: [
          {
            name: 'Barbell Back Squat',
            prescription: '4 x 6-10 (3-1-1-0)',
            rest: '150s',
            cue: '360-degree breath brace before descent; drive evenly through mid-foot.',
          },
          {
            name: 'Barbell Romanian Deadlift',
            prescription: '4 x 6-10 (3-1-1-0)',
            rest: '120s',
            cue: 'Stop hinge as soon as hips stop traveling back; lats stay tight.',
          },
          {
            name: 'Barbell Bench Press',
            prescription: '4 x 6-10 (3-1-1-0)',
            rest: '120s',
            cue: 'Touch lower sternum softly for 1s; press back toward the rack.',
          },
          {
            name: 'Standing Barbell Overhead Press',
            prescription: '3 x 6-10 (3-1-1-0)',
            rest: '120s',
            cue: 'Lock quads and abs; move head through the window at lockout.',
          },
          {
            name: 'Bent-Over Barbell Row & Weighted Pull-Up',
            prescription: '3 x 8-10 each (3-1-1-0)',
            rest: '120s',
            cue: 'Initiate pull by depressing scapulae; avoid torso heave.',
          },
          {
            name: 'Plate/Band Weighted Push-Up & Parallel Dips',
            prescription: '3 x 8-12 (3-1-1-0)',
            rest: '90s',
            cue: 'Control the 3s descent into full stretch; drive cleanly without flare.',
          },
        ],
      },
      Advanced: {
        summary: 'High-tension mechanical overload (RPE 8.5-9.5 / 0-1 RIR).',
        exercises: [
          {
            name: 'High-Bar / Pause Squat',
            prescription: '4 x 6-8 (3-1-1-0)',
            rest: '180s',
            cue: 'Dead-stop pause in the hole without losing spinal stiffness.',
          },
          {
            name: 'Heavy Barbell Romanian Deadlift',
            prescription: '4 x 6-8 (3-1-1-0)',
            rest: '150s',
            cue: 'Maintain neutral neck and hamstring tension through entire eccentric.',
          },
          {
            name: 'Bench Press + Weighted Dips Superset',
            prescription: '4 x 6-8 / 3 x 8-12 (3-1-1-0)',
            rest: '150s',
            cue: 'Slight forward lean on dips; keep shoulders packed away from ears.',
          },
          {
            name: 'Strict Overhead Press',
            prescription: '4 x 6-8 (3-1-1-0)',
            rest: '120s',
            cue: 'Zero leg drive; stack bar directly over mid-foot and crown.',
          },
          {
            name: 'Weighted Pull-Up + Pendlay Barbell Row',
            prescription: '4 x 6-8 / 3 x 8-10',
            rest: '120s',
            cue: 'Chest to bar on pull-ups; reset every Pendlay rep flat on floor.',
          },
          {
            name: 'Band/Plate Weighted Push-Up (Finisher)',
            prescription: '3 x 8-12 (3-1-1-0)',
            rest: '90s',
            cue: 'Maintain rigid plank line under load; protract scapulae at top.',
          },
        ],
      },
    },
  },
  {
    id: 'yoga',
    category: 'Yoga',
    tagline: 'BREATH & ALIGNMENT',
    cardSummary:
      'Unhurried vinyasa sequences and candlelit yin recovery for nervous-system balance.',
    description:
      'Alignment-led Vinyasa flows paired with evening Candlelit Yin holds. Every sequence anchors movement to steady ujjayi and nasal breathing so joints open safely without forcing end range.',
    focusTags: ['Breathwork', 'Alignment', 'Nervous System'],
    formatNote: 'Breath cue: continuous nasal breathing or soft oceanic ujjayi throughout.',
    sessionInfo: {
      duration: '60 min',
      frequency: '2-5x / week',
      equipment: 'Yoga mat, 2 blocks, bolster or folded blanket',
    },
    levels: {
      Beginner: {
        summary: 'Foundational standing shapes, gentle transitions, and supported yin.',
        exercises: [
          {
            name: 'Sun Salutation A (Surya Namaskar A)',
            prescription: '4 rounds · 1 breath / move',
            rest: '30s Child’s Pose',
            cue: 'Soften knees on forward folds; inhale lengthen spine, exhale step back.',
          },
          {
            name: 'Downward-Facing Dog & Chair Pose',
            prescription: '3 x 5 nasal breaths each',
            rest: '20s',
            cue: 'Press thumb and index knuckles into mat; draw ribs toward thighs.',
          },
          {
            name: 'Warrior I & Warrior II',
            prescription: '45s per side',
            rest: '15s',
            cue: 'Track front knee over second toe; soften shoulders away from neck.',
          },
          {
            name: 'Supported Child’s Pose & Sphinx (Yin)',
            prescription: '3 min hold each',
            rest: 'Slow transition',
            cue: 'Unclench jaw on every exhale; let belly rest softly over bolster.',
          },
          {
            name: 'Savasana',
            prescription: '5-7 min',
            rest: '—',
            cue: 'Return to effortless nasal breathing; allow heels and palms to drop heavy.',
          },
        ],
      },
      Intermediate: {
        summary: 'Continuous Sun A/B linking, longer Triangle alignment, and 4-min yin.',
        exercises: [
          {
            name: 'Sun Salutation A & B',
            prescription: '3 A + 3 B rounds',
            rest: '30s',
            cue: 'Link ujjayi inhale to upward lift and exhale to controlled chaturanga.',
          },
          {
            name: 'Warrior I -> Warrior II -> Triangle (Trikonasana)',
            prescription: '5 ujjayi breaths per shape',
            rest: '20s',
            cue: 'Lengthen both sides of waist equally in Triangle; rest hand on shin or block.',
          },
          {
            name: 'Chair Pose (Utkatasana) Twist',
            prescription: '3 x 5 breaths per side',
            rest: '30s',
            cue: 'Keep knees level and weight in heels; rotate from thoracic spine.',
          },
          {
            name: 'Pigeon Pose (Eka Pada Rajakapotasana)',
            prescription: '2-3 min per side',
            rest: '30s',
            cue: 'Square pelvis over a block if hip floats; breathe slowly into outer glute.',
          },
          {
            name: 'Candlelit Yin: Butterfly & Dragon -> Savasana',
            prescription: '4 min holds + 6 min Savasana',
            rest: 'Slow transition',
            cue: 'Zero muscular gripping; lengthen exhale to 6 counts.',
          },
        ],
      },
      Advanced: {
        summary: 'Fluid breath-synchronized vinyasa stamina and deep 5-minute yin stillness.',
        exercises: [
          {
            name: 'Sun Salutation B (Slow Eccentric Flow)',
            prescription: '5 continuous rounds',
            rest: 'None between rounds',
            cue: 'Hover 2 seconds in chaturanga; float lightly from Downward Dog.',
          },
          {
            name: 'Warrior II -> Extended Triangle -> Half-Breath Flow',
            prescription: '8 ujjayi breaths per side',
            rest: '15s',
            cue: 'Micro-bend standing knee to keep hamstrings active, not locked.',
          },
          {
            name: 'Chair Pose Endurance Hold',
            prescription: '2 x 8 deep nasal breaths',
            rest: '30s',
            cue: 'Draw lower belly inward while keeping chest lifted and neck relaxed.',
          },
          {
            name: 'Candlelit Yin: Dragon, Butterfly & Sphinx',
            prescription: '4-5 min hold each',
            rest: '30s rebound',
            cue: 'Observe edge sensation calmly via ujjayi without fidgeting.',
          },
          {
            name: 'Deep Pigeon & Savasana',
            prescription: '4 min/side + 8 min Savasana',
            rest: '—',
            cue: 'Complete stillness; let heart rate settle below baseline.',
          },
        ],
      },
    },
  },
  {
    id: 'calisthenics',
    category: 'Calisthenics',
    tagline: 'RINGS & BODYWEIGHT',
    cardSummary:
      'Relative strength on gymnastic rings, bars, and floor progressions.',
    description:
      'Skill-first bodyweight training on gymnastic rings, pull-up bars, and floor. Sessions always open with fresh nervous-system skill holds (planche, front lever, L-sit, handstand) before push-up ladders and compound strength work.',
    focusTags: ['Skill Mastery', 'Relative Strength', 'Scapular Control'],
    formatNote: 'Format: Skill holds first (5 x 10-15s), then push-up ladder & strength base (4 x 8-15).',
    subListTitle: 'Push-up progression ladder & cues',
    subListSteps: [
      'Wall push-up',
      'Incline push-up',
      'Knee push-up',
      'Standard push-up',
      'Diamond (close-grip) push-up',
      'Decline push-up',
      'Archer push-up',
      'Pseudo planche push-up',
      'Ring push-up',
      'One-arm push-up progression',
    ],
    subListMeta:
      'Variations: wide-grip, hand-release, pike push-up (shoulders), explosive/clap push-up · Cues: rigid plank line, elbows at ~45 degrees, full ROM, protract scapulae at top.',
    sessionInfo: {
      duration: '50-60 min',
      frequency: '3-4x / week',
      equipment: 'Gymnastic rings, pull-up bar, parallettes, floor mat',
    },
    levels: {
      Beginner: {
        summary: 'Foundational skill balance, incline/knee push-ups, and core hollowing.',
        exercises: [
          {
            name: 'Skill: Frog Stand & Wall-Assisted Handstand Hold',
            prescription: '5 x 10-15s each',
            rest: '75s',
            cue: 'Grip floor with fingertips; push tall through shoulders and ribs.',
          },
          {
            name: 'Skill: Tuck L-Sit (Parallettes / Floor)',
            prescription: '4 x 10-15s',
            rest: '60s',
            cue: 'Depress shoulders away from ears; lock elbows completely straight.',
          },
          {
            name: 'Push-Up Ladder: Incline / Knee Push-Up',
            prescription: '4 x 8-15 reps',
            rest: '90s',
            cue: 'Rigid plank line, elbows ~45 deg, full ROM, protract scapulae at top.',
          },
          {
            name: 'Pike Push-Up (Shoulders) & Hand-Release Option',
            prescription: '3 x 6-10 reps',
            rest: '90s',
            cue: 'Send head forward past hands to form a tripod; press overhead.',
          },
          {
            name: 'Strength Base: Scapular / Band Pull-Ups & Hollow Body Hold',
            prescription: '3 x 8-10 / 4 x 20-30s',
            rest: '75s',
            cue: 'Glue lower back into the mat during hollow holds; never arch.',
          },
          {
            name: 'Strength Base: Bulgarian Split Squats',
            prescription: '3 x 8-10 per leg',
            rest: '75s',
            cue: 'Keep torso steady and drive through full front foot.',
          },
        ],
      },
      Intermediate: {
        summary: 'Tuck planche/lever holds, standard/diamond/decline push-ups, and ring dips.',
        exercises: [
          {
            name: 'Skill: Tuck Planche -> Adv. Tuck Prep & Tuck Front Lever',
            prescription: '5 x 10-15s each',
            rest: '90s',
            cue: 'Lean shoulders past wrists on planche; depress lats flat on lever.',
          },
          {
            name: 'Skill: Full L-Sit & Chest-to-Wall Handstand',
            prescription: '4 x 12-20s / 4 x 25-35s',
            rest: '75s',
            cue: 'Point toes and squeeze quads on L-sit; stack ribs over pelvis.',
          },
          {
            name: 'Push-Up Ladder: Standard, Diamond & Decline Push-Ups',
            prescription: '4 x 8-15 reps',
            rest: '90s',
            cue: 'Rigid plank line, elbows ~45 deg, full ROM, protract scapulae at top.',
          },
          {
            name: 'Pike Push-Up (Elevated) or Wide-Grip Variation',
            prescription: '3 x 8-12 reps',
            rest: '90s',
            cue: 'Lower crown cleanly between hands before pressing straight up.',
          },
          {
            name: 'Strength Base: Strict Pull-Ups & Ring Dips',
            prescription: '4 x 6-10 each',
            rest: '120s',
            cue: 'Turn rings out slightly at top of dips; zero kipping on pull-ups.',
          },
          {
            name: 'Strength Base: Hollow Body Hold & Bulgarian Split Squats',
            prescription: '3 x 30-40s / 3 x 10 per leg',
            rest: '75s',
            cue: 'Keep lower ribs anchored down and knees tracking smoothly.',
          },
        ],
      },
      Advanced: {
        summary: 'Straddle planche/one-leg lever work, muscle-ups, and archer/ring push-ups.',
        exercises: [
          {
            name: 'Skill: Adv. Tuck -> Straddle Planche & One-Leg Front Lever',
            prescription: '5 x 10-15s each',
            rest: '120s',
            cue: 'Protract hard with locked elbows; keep hips level with shoulders.',
          },
          {
            name: 'Skill: Freestanding Handstand & Bar / Ring Muscle-Up',
            prescription: '5 x 15-25s / 4 x 2-5 reps',
            rest: '120s',
            cue: 'Pull explosively to sternum then fast false-grip transition over bar/rings.',
          },
          {
            name: 'Push-Up Ladder: Archer, Pseudo Planche & Ring Push-Ups',
            prescription: '4 x 8-12 (or 4 x 4-6 One-Arm Prog.)',
            rest: '120s',
            cue: 'Rigid plank line, elbows ~45 deg, full ROM, protract scapulae at top.',
          },
          {
            name: 'Explosive / Clap Push-Ups (Power Variation)',
            prescription: '3 x 5-8 reps',
            rest: '90s',
            cue: 'Generate maximal drive from floor; absorb landing softly into plank.',
          },
          {
            name: 'Strength Base: Weighted Pull-Ups & Deep Ring Dips',
            prescription: '4 x 5-8 each',
            rest: '120s',
            cue: 'Pause 1s in full bottom stretch on rings; control every inch.',
          },
          {
            name: 'Strength Base: Dragon Flag / Hollow Hold & Weighted Split Squats',
            prescription: '3 x 30s / 3 x 8 per leg',
            rest: '90s',
            cue: 'Brace entire anterior chain as one rigid lever.',
          },
        ],
      },
    },
  },
  {
    id: 'pilates',
    category: 'Pilates',
    tagline: 'CORE & POSTURE',
    cardSummary:
      'Precision mat control and deep stabilizer endurance with light resistance.',
    description:
      'Controlled mat repertoire building spinal articulation, pelvic stability, and postural endurance. Every repetition starts with pelvic-floor lift and transverse abdominis wrapping while preserving a neutral spine.',
    focusTags: ['Deep Core', 'Posture', 'Pelvic Stability'],
    formatNote: 'Cue: Gentle pelvic-floor lift + transverse abdominis wrap ("zip up" low belly) with neutral pelvis.',
    sessionInfo: {
      duration: '50 min',
      frequency: '2-4x / week',
      equipment: 'Thick Pilates mat, optional resistance ring or light ball',
    },
    levels: {
      Beginner: {
        summary: 'Neutral pelvis awareness, bent-knee tabletop control, and spinal mobility.',
        exercises: [
          {
            name: 'The Hundred (Tabletop Knees)',
            prescription: '100 pumps (10 sets of 5 in / 5 out)',
            rest: '30s',
            cue: 'Keep ribs knitted down and low back neutral; pump vigorously from shoulders.',
          },
          {
            name: 'Half Roll-Back -> Roll-Up Prep',
            prescription: '2 x 6-8 slow reps',
            rest: '30s',
            cue: 'Articulate vertebra by vertebra; keep pelvic floor engaged without hip gripping.',
          },
          {
            name: 'Single-Leg Circles (Bent Support Leg)',
            prescription: '6 circles each way / leg',
            rest: '20s',
            cue: 'Anchor opposite hip bone steady to mat; draw small controlled circles.',
          },
          {
            name: 'Single-Leg Stretch & Swan Prep',
            prescription: '8 pairs / 3 x 6 Swan',
            rest: '30s',
            cue: 'Slide shoulder blades down back in Swan; lengthen crown rather than crunching neck.',
          },
          {
            name: 'Side-Lying Series (Clamshells & Leg Lifts)',
            prescription: '10-12 reps per side',
            rest: '20s',
            cue: 'Lift bottom waist slightly off mat to hold neutral spinal alignment.',
          },
        ],
      },
      Intermediate: {
        summary: 'Full classical mat sequence integrating Criss-Cross and Plank to Pike.',
        exercises: [
          {
            name: 'The Hundred (45-deg Legs)',
            prescription: '100 pumps (5 in / 5 out)',
            rest: '30s',
            cue: 'Draw transverse abdominis inward so lower belly never domes.',
          },
          {
            name: 'Full Roll-Up',
            prescription: '2 x 8 controlled reps',
            rest: '30s',
            cue: 'Exhale through sticking point; keep heels anchored gently into mat.',
          },
          {
            name: 'Single-Leg Circles & Single-Leg Stretch',
            prescription: '8 circles/side · 10 pairs',
            rest: '20s',
            cue: 'Maintain steady pelvis like a level spirit bubble on every sweep.',
          },
          {
            name: 'Criss-Cross & Swan Prep',
            prescription: '10 slow pairs / 3 x 8 Swan',
            rest: '30s',
            cue: 'Rotate armpit toward opposite knee in Criss-Cross; avoid pulling on neck.',
          },
          {
            name: 'Side-Lying Series & Plank to Pike',
            prescription: '12 reps/side · 3 x 8 Pikes',
            rest: '45s',
            cue: 'Draw deep core upward to float hips into Pike, then glide back to long plank.',
          },
        ],
      },
      Advanced: {
        summary: 'Continuous flow transitions, lower leg angles, and sustained tempo control.',
        exercises: [
          {
            name: 'The Hundred (Low Hover)',
            prescription: '100 pumps continuous',
            rest: '15s',
            cue: 'Hold neutral pelvis and transverse brace even as legs hover low.',
          },
          {
            name: 'Roll-Up (Slow 5-Second Descent)',
            prescription: '3 x 6 reps',
            rest: '20s',
            cue: 'Peel spine off and lay down one segment at a time with zero momentum.',
          },
          {
            name: 'Single-Leg Stretch -> Criss-Cross Combo',
            prescription: '12 pairs each continuous',
            rest: '30s',
            cue: 'Keep shoulder tips lifted off mat and pelvic floor engaged throughout.',
          },
          {
            name: 'Single-Leg Circles (Full Amplitude) & Swan Dive Prep',
            prescription: '8/direction · 3 x 8 Swan',
            rest: '30s',
            cue: 'Keep ribcage and pelvis unified through extension.',
          },
          {
            name: 'Side-Lying Leg Circles & Slow Plank to Pike',
            prescription: '12/side · 3 x 12 Pikes',
            rest: '40s',
            cue: 'Pause 2s at peak Pike; return slowly without dropping lumbar spine.',
          },
        ],
      },
    },
  },
  {
    id: 'hiit',
    category: 'HIIT',
    tagline: 'CONDITIONING BLOCKS',
    cardSummary:
      'Low-impact interval rounds designed to elevate conditioning safely.',
    description:
      'Joint-friendly conditioning intervals using structured work-to-rest ratios (30:30, 40:20, and Tabata 20:10 x 8). High cardiovascular output without plyometric impact or uncontrolled landings.',
    focusTags: ['Aerobic Power', 'Low-Impact', 'Work Capacity'],
    formatNote: 'Protocols: 30:30 (1:1), 40:20 (2:1), or Tabata 20:10 x 8 · Always include 5-min warm-up & 5-min cool-down.',
    safetyNote: 'Safety: Keep breathing rhythmic, scale push-ups as needed, and stop immediately if dizzy, lightheaded, or experiencing chest pain.',
    sessionInfo: {
      duration: '40-45 min',
      frequency: '2-3x / week',
      equipment: 'Mat, stationary bike or rower (optional), timer',
    },
    levels: {
      Beginner: {
        summary: '30s work : 30s rest intervals prioritizing rhythm and low-impact pacing.',
        warmup: '5 min: shoulder circles, marching in place, bodyweight squats, cat-cow.',
        cooldown: '5 min: slow nasal walking recovery, standing quad & calf stretches.',
        exercises: [
          {
            name: 'Marching High Knees (30:30)',
            prescription: '4 rounds · 30s on / 30s off',
            rest: '30s between rounds',
            cue: 'Drive knee above hip at brisk cadence with soft, quiet footfalls.',
          },
          {
            name: 'Step-Back Lunges & Squat to Reach (30:30)',
            prescription: '4 rounds · 30s on / 30s off',
            rest: '30s',
            cue: 'Step back quietly; reach arms tall as hips extend on squats.',
          },
          {
            name: 'Push-Up Intervals (Incline or Knee Option)',
            prescription: '4 rounds · 30s on / 30s off',
            rest: '30s',
            cue: 'Pick incline or knee scaling to maintain clean plank and steady tempo.',
          },
          {
            name: 'Shadow Boxing & Slow Mountain Climbers (30:30)',
            prescription: '4 rounds · 30s on / 30s off',
            rest: '30s',
            cue: 'Pivot rear foot on crosses; keep hips level during slow climbers.',
          },
        ],
      },
      Intermediate: {
        summary: '40s work : 20s rest blocks mixing erg sprints and plank-to-push-up transitions.',
        warmup: '5 min: brisk bike/march, world’s greatest stretch, scapular push-ups.',
        cooldown: '5 min: easy spin/walk, child’s pose, box breathing (4-4-4-4).',
        exercises: [
          {
            name: 'Bike or Rower Sprints (40:20)',
            prescription: '4 rounds · 40s hard / 20s easy',
            rest: '20s spin/paddle',
            cue: 'Hold smooth high cadence without bouncing in saddle or rounding back.',
          },
          {
            name: 'Push-Up Intervals + Plank-to-Push-Up Transitions',
            prescription: '4 rounds · 30s on / 30s off',
            rest: '30s',
            cue: 'Alternate elbows/hands cleanly; drop to knees before form breaks.',
          },
          {
            name: 'Alternating Step-Back Lunges -> Squat to Reach (40:20)',
            prescription: '4 rounds · 40s on / 20s off',
            rest: '20s',
            cue: 'Keep chest proud and exhale forcefully on each drive up.',
          },
          {
            name: 'Shadow Boxing -> Slow Mountain Climbers (Tabata 20:10 x 8)',
            prescription: '8 x 20s on / 10s off',
            rest: '10s',
            cue: 'Snap punches crisply for 4 rounds, then crisp climber knee drives for 4.',
          },
        ],
      },
      Advanced: {
        summary: 'High-output 40:20 & double Tabata 20:10 x 8 conditioning blocks.',
        warmup: '6 min: progressive bike/rower build, hip openers, 10 clean incline push-ups.',
        cooldown: '6 min: slow walk/spin until HR drops <110 bpm, supine twists, nasal breathing.',
        exercises: [
          {
            name: 'Bike / Rower Maximal Repeats (40:20)',
            prescription: '6 rounds · 40s on / 20s off',
            rest: '20s',
            cue: 'Maintain target watts across all 6 rounds; do not sprint round 1 too hard.',
          },
          {
            name: 'Push-Up & Plank-to-Push-Up Density Block',
            prescription: 'Tabata 20:10 x 8 (4 push-up / 4 transition)',
            rest: '10s',
            cue: 'Zero hip sway on transitions; scale to incline if speed drops.',
          },
          {
            name: 'Continuous Squat to Reach + Brisk Step-Back Lunges (40:20)',
            prescription: '4 rounds · 40s on / 20s off',
            rest: '20s',
            cue: 'Quiet rhythmic landings; keep ribs stacked over pelvis.',
          },
          {
            name: 'Shadow Boxing & Controlled Mountain Climbers (Tabata 20:10 x 8)',
            prescription: '8 x 20s on / 10s off',
            rest: '10s',
            cue: 'Exhale sharply with every strike; keep shoulders stacked over wrists.',
          },
        ],
      },
    },
  },
  {
    id: 'mobility',
    category: 'Mobility',
    tagline: 'JOINTS & RESET',
    cardSummary:
      'End-range articular rotations and fascia release for longevity.',
    description:
      'Joint-by-joint mobility training combining Controlled Articular Rotations (CARs), end-range flow drills, and isometric PAILs/RAILs contractions so you actually own strength in the flexibility you build.',
    focusTags: ['Joint Health', 'CARs', 'End-Range Strength'],
    formatNote: 'Rule: Move slowly through smooth, pain-free outer edges; never force sharp joint pinching.',
    sessionInfo: {
      duration: '45 min',
      frequency: '3-7x / week',
      equipment: 'Mat, wall space, yoga block or cushion',
    },
    levels: {
      Beginner: {
        summary: 'Daily joint hygiene using slow CARs, Cat-Cow, and supported stretches.',
        exercises: [
          {
            name: 'Full-Body CARs (Neck, Thoracic Spine, Shoulder, Hip)',
            prescription: '3 slow circles per direction / joint',
            rest: 'Continuous',
            cue: 'Irradiate 30% body tension so only the target joint capsule moves.',
          },
          {
            name: 'Cat-Cow & Thoracic Windmill',
            prescription: '8 slow cycles / 6 per side',
            rest: '15s',
            cue: 'Keep knees pinned together on Windmill; follow open hand with eyes.',
          },
          {
            name: 'World’s Greatest Stretch',
            prescription: '5 slow reps per side',
            rest: '20s',
            cue: 'Drop forearm toward instep, then rotate chest smoothly toward ceiling.',
          },
          {
            name: 'Wall Ankle Rocks & Deep Squat Hold (Heel-Elevated Option)',
            prescription: '12 rocks/side · 2 x 45s hold',
            rest: '30s',
            cue: 'Drive knee directly over toes while keeping heel glued to floor.',
          },
          {
            name: '90/90 Hip Switches & Couch Stretch (Gentle)',
            prescription: '8 switches · 45s/side',
            rest: '20s',
            cue: 'Squeeze rear glute gently in Couch Stretch instead of arching low back.',
          },
        ],
      },
      Intermediate: {
        summary: 'Unassisted 90/90 transitions, deeper ankle/hip holds, and intro PAILs.',
        exercises: [
          {
            name: 'High-Tension CARs (Neck, Thoracic, Shoulder, Hip)',
            prescription: '4 slow circles/direction (50% tension)',
            rest: 'Continuous',
            cue: 'Paint the largest pain-free circle possible without torso compensation.',
          },
          {
            name: '90/90 Hip Switches (Hands-Free) & World’s Greatest Stretch',
            prescription: '10 switches · 6/side with 3s pause',
            rest: '20s',
            cue: 'Open trail knee first before rotating lead leg across.',
          },
          {
            name: 'Cat-Cow + Thoracic Windmill',
            prescription: '10 cycles / 8/side (3s end-range breath)',
            rest: '15s',
            cue: 'Exhale deeply at end rotation to soften ribcage toward floor.',
          },
          {
            name: 'Deep Squat Hold (Flat Feet) & Wall Ankle Rocks',
            prescription: '2 x 60-90s hold · 15 rocks/side',
            rest: '30s',
            cue: 'Keep chest tall and actively pry knees wide with elbows.',
          },
          {
            name: 'Couch Stretch (Vertical Torso)',
            prescription: '2 x 60s per side',
            rest: '20s',
            cue: 'Posteriorly tilt pelvis ("tuck tail") to target rectus femoris cleanly.',
          },
        ],
      },
      Advanced: {
        summary: 'End-range PAILs/RAILs isometric loading to expand active usable range.',
        exercises: [
          {
            name: 'Full-Tension CARs Sequence (Neck, Thoracic, Shoulder, Hip)',
            prescription: '4 max-control circles/direction',
            rest: 'Continuous',
            cue: 'Treat every CAR like a 70%-effort strength rep inside the joint capsule.',
          },
          {
            name: '90/90 Hip PAILs & RAILs (Front & Back Hip)',
            prescription: '2 min passive -> 2 x (15s PAILs + 15s RAILs)',
            rest: '30s',
            cue: 'PAILs: drive front shin down into floor; RAILs: try lifting ankle into deeper flexion.',
          },
          {
            name: 'Couch Stretch PAILs & RAILs',
            prescription: '90s passive -> 2 x (15s kick into wall + 15s pull heel to glute)',
            rest: '30s',
            cue: 'Ramp isometric effort safely 20% -> 50% -> 80% without lumbar extension.',
          },
          {
            name: 'Wall Ankle Rocks + Soleus PAILs/RAILs',
            prescription: '15 rocks -> 2 x (12s gas-pedal push + 12s shin pull)',
            rest: '20s',
            cue: 'Keep heel planted firmly while loading end-range dorsiflexion.',
          },
          {
            name: 'Deep Squat Hold with Thoracic Windmill & World’s Greatest Stretch',
            prescription: '90s active squat + 6/side',
            rest: '—',
            cue: 'Lift chest and rotate cleanly from mid-back in bottom squat position.',
          },
        ],
      },
    },
  },
];

const LEVELS: TrackLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

interface ClassesIndexSectionProps {
  classes: StudioClass[];
  loading: boolean;
}

export function ClassesIndexSection({
  classes,
  loading,
}: ClassesIndexSectionProps) {
  const { user, isAdmin } = useAuth();
  const [selectedId, setSelectedId] = useState<string>('muscle-building');
  const [activeLevel, setActiveLevel] = useState<TrackLevel>('Beginner');
  const reduced = useReducedMotion();

  const selectedTrack =
    TRAINING_TRACKS.find((t) => t.id === selectedId) ?? TRAINING_TRACKS[0];

  function handleSelectTrack(track: TrainingTrack) {
    setSelectedId(track.id);
  }

  const matchingLiveClasses = classes.filter(
    (c) => c.category === selectedTrack.category
  );

  const targetHref = user
    ? isAdmin
      ? '/admin/classes'
      : `/app/timetable?category=${encodeURIComponent(selectedTrack.category)}`
    : '/signup';

  const renderDetailPanel = (track: TrainingTrack, suffix: string): ReactNode => {
    const levelData = track.levels[activeLevel];
    const previewImage =
      STUDIO_IMAGES.classes[track.category] ?? STUDIO_IMAGES.studio;

    return (
      <motion.div
        id={`track-panel-${track.id}-${suffix}`}
        role="region"
        aria-labelledby={`track-card-${track.id}-${suffix}`}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="theme-surface mt-5 overflow-hidden rounded-[var(--radius-card)] border p-5 sm:p-8"
        style={{ boxShadow: 'var(--shadow-soft)' }}
      >
        {/* Top Track Overview + Studio Image */}
        <div className="grid gap-6 border-b pb-6 lg:grid-cols-12 lg:items-center" style={{ borderColor: 'var(--hairline)' }}>
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-xs font-medium uppercase tracking-[0.16em]"
                style={{ color: 'var(--accent-ink)' }}
              >
                {track.tagline}
              </span>
              {track.focusTags.map((tag) => (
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

            <h3 className="font-editorial mt-2 text-2xl font-normal sm:text-3xl">
              {track.category}
            </h3>
            <p
              className="mt-2.5 text-sm leading-relaxed"
              style={{ color: 'var(--muted)' }}
            >
              {track.description}
            </p>

            {/* Session Info Strip */}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div
                className="rounded-xl border px-3.5 py-2.5"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
              >
                <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                  <Clock size={12} /> Duration
                </p>
                <p className="tabular-nums mt-0.5 text-xs font-medium">
                  {track.sessionInfo.duration}
                </p>
              </div>
              <div
                className="rounded-xl border px-3.5 py-2.5"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
              >
                <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                  <Repeat size={12} /> Frequency
                </p>
                <p className="tabular-nums mt-0.5 text-xs font-medium">
                  {track.sessionInfo.frequency}
                </p>
              </div>
              <div
                className="rounded-xl border px-3.5 py-2.5"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
              >
                <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                  <Wrench size={12} /> Equipment
                </p>
                <p className="mt-0.5 text-xs font-medium">
                  {track.sessionInfo.equipment}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <EditorialImage
              key={track.category}
              image={previewImage}
              aspectClassName="aspect-[4/3]"
              fallbackLabel={track.category}
            />
          </div>
        </div>

        {/* Level Tabs + Format / Safety Notes */}
        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h4 className="font-editorial text-xl font-normal">
              Workout Program
            </h4>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
              {levelData.summary}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Difficulty level"
            className="inline-flex self-start rounded-full border p-1 sm:self-auto"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
            }}
          >
            {LEVELS.map((lvl) => {
              const active = activeLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveLevel(lvl)}
                  className="relative min-h-[38px] rounded-full px-3.5 text-xs font-medium transition-colors"
                  style={{
                    color: active ? 'var(--accent-on-strong)' : 'var(--ink)',
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId={`level-tab-${suffix}`}
                      transition={
                        reduced
                          ? { duration: 0.12 }
                          : { type: 'spring', stiffness: 380, damping: 32 }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: 'var(--accent-strong)' }}
                    />
                  )}
                  <span className="relative z-10">{lvl}</span>
                </button>
              );
            })}
          </div>
        </div>

        {(track.formatNote || levelData.warmup) && (
          <div
            className="mt-4 space-y-1 rounded-xl border px-4 py-3 text-xs"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--hairline)',
              color: 'var(--muted)',
            }}
          >
            {track.formatNote && (
              <p>
                <strong style={{ color: 'var(--ink)' }}>Structure:</strong>{' '}
                {track.formatNote}
              </p>
            )}
            {levelData.warmup && (
              <p>
                <strong style={{ color: 'var(--ink)' }}>Warm-up:</strong>{' '}
                {levelData.warmup}
              </p>
            )}
            {levelData.cooldown && (
              <p>
                <strong style={{ color: 'var(--ink)' }}>Cool-down:</strong>{' '}
                {levelData.cooldown}
              </p>
            )}
          </div>
        )}

        {track.safetyNote && (
          <div
            role="note"
            className="mt-3 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs"
            style={{
              backgroundColor: 'var(--warning-soft)',
              borderColor: 'var(--warning)',
              color: 'var(--warning)',
            }}
          >
            <AlertTriangle size={15} className="mt-0.5 shrink-0" />
            <span>{track.safetyNote}</span>
          </div>
        )}

        {/* Workout Exercise Rows */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${track.id}-${activeLevel}`}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="mt-4 divide-y rounded-2xl border"
            style={{ borderColor: 'var(--hairline)' }}
          >
            {levelData.exercises.map((ex) => (
              <div
                key={ex.name}
                className="flex flex-col justify-between gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-6"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">{ex.name}</p>
                  <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
                    Cue: {ex.cue}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs sm:justify-end">
                  <span
                    className="tabular-nums rounded-full px-3 py-1 font-medium"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent-ink)',
                    }}
                  >
                    {ex.prescription}
                  </span>
                  <span
                    className="tabular-nums rounded-full border px-2.5 py-1"
                    style={{
                      borderColor: 'var(--hairline)',
                      color: 'var(--muted)',
                    }}
                  >
                    Rest {ex.rest}
                  </span>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Sub-list (e.g. Calisthenics Push-Up Progression Ladder) */}
        {track.subListSteps && (
          <div
            className="mt-5 rounded-2xl border p-4 sm:p-5"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--hairline)',
            }}
          >
            <p className="text-xs font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent-ink)' }}>
              {track.subListTitle}
            </p>
            <ol className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
              {track.subListSteps.map((step, i) => (
                <li key={step} className="inline-flex items-center gap-1.5">
                  <span
                    className="rounded-full border px-2.5 py-1 font-medium"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                      color: 'var(--ink)',
                    }}
                  >
                    <span className="tabular-nums mr-1 opacity-60">{i + 1}.</span>
                    {step}
                  </span>
                  {i < track.subListSteps!.length - 1 && (
                    <span aria-hidden="true" style={{ color: 'var(--muted)' }}>
                      →
                    </span>
                  )}
                </li>
              ))}
            </ol>
            {track.subListMeta && (
              <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                {track.subListMeta}
              </p>
            )}
          </div>
        )}

        {/* Live Studio Classes + CTA */}
        <div
          className="mt-6 flex flex-col justify-between gap-4 border-t pt-5 sm:flex-row sm:items-center"
          style={{ borderColor: 'var(--hairline)' }}
        >
          <div className="text-xs" style={{ color: 'var(--muted)' }}>
            {loading ? (
              <span>Checking live studio classes…</span>
            ) : matchingLiveClasses.length > 0 ? (
              <span>
                <strong style={{ color: 'var(--ink)' }}>
                  Studio classes in {track.category}:
                </strong>{' '}
                {matchingLiveClasses.map((c) => `${c.title} (${c.duration_minutes}m)`).join(' · ')}
              </span>
            ) : (
              <span>
                New {track.category} sessions are scheduled weekly by SOLACE coaches.
              </span>
            )}
          </div>

          <Link
            to={targetHref}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full px-6 text-xs font-medium transition-transform hover:scale-[1.02]"
            style={{
              backgroundColor: 'var(--accent-strong)',
              color: 'var(--accent-on-strong)',
            }}
          >
            {user
              ? `Browse ${track.category} schedule`
              : `Start ${track.category} plan`}
            <ArrowRight size={14} strokeWidth={1.6} />
          </Link>
        </div>
      </motion.div>
    );
  };

  return (
    <section
      id="classes"
      className="border-b py-16 sm:py-24"
      style={{ borderColor: 'var(--hairline)' }}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p
              className="text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: 'var(--accent-ink)' }}
            >
              Programs &amp; Exercise Tracks
            </p>
            <h2
              className="font-editorial mt-2 font-normal"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Choose your training discipline.
            </h2>
          </div>
          <p className="max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
            Select any track card to inspect level-by-level workout programs,
            coaching cues, and live studio sessions.
          </p>
        </div>

        {/* 6 Interactive Track Cards (3 cols desktop, 2 cols tablet, 1 col mobile) */}
        <div className="mt-8 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {TRAINING_TRACKS.map((track, idx) => {
            const Icon = TRACK_ICONS[track.category];
            const isSelected = selectedTrack.id === track.id;

            return (
              <div key={track.id} className="contents md:block">
                <motion.button
                  id={`track-card-${track.id}-grid`}
                  type="button"
                  onClick={() => handleSelectTrack(track)}
                  aria-expanded={isSelected}
                  aria-controls={`track-panel-${track.id}-desktop`}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-20px' }}
                  whileHover={reduced ? undefined : { y: -3 }}
                  whileTap={reduced ? undefined : { scale: 0.99 }}
                  transition={{
                    duration: 0.3,
                    delay: idx * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group relative flex h-full min-h-[172px] w-full flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border p-5 text-left transition-colors"
                  style={{
                    backgroundColor: isSelected ? 'transparent' : 'var(--surface)',
                    borderColor: isSelected
                      ? 'var(--accent-strong)'
                      : 'var(--hairline)',
                    color: isSelected ? 'var(--accent-on-strong)' : 'var(--ink)',
                    boxShadow: isSelected
                      ? 'var(--shadow-soft)'
                      : 'var(--shadow-card)',
                  }}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="landing-track-card-bg"
                      transition={
                        reduced
                          ? { duration: 0.15 }
                          : { type: 'spring', stiffness: 360, damping: 32 }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 -z-0"
                      style={{
                        background:
                          'linear-gradient(135deg, var(--accent-strong) 0%, var(--accent) 100%)',
                      }}
                    />
                  )}

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors"
                        style={{
                          backgroundColor: isSelected
                            ? 'rgba(255, 255, 255, 0.18)'
                            : 'var(--accent-soft)',
                          color: isSelected
                            ? 'var(--accent-on-strong)'
                            : 'var(--accent-ink)',
                        }}
                      >
                        <Icon size={19} strokeWidth={1.6} />
                      </span>
                      <span
                        className="text-[11px] font-medium uppercase tracking-[0.14em]"
                        style={{
                          color: isSelected
                            ? 'var(--accent-on-strong)'
                            : 'var(--muted)',
                          opacity: isSelected ? 0.92 : 1,
                        }}
                      >
                        {track.tagline}
                      </span>
                    </div>

                    <h3 className="font-editorial mt-4 text-xl font-normal">
                      {track.category}
                    </h3>
                    <p
                      className="mt-1.5 text-xs leading-relaxed"
                      style={{
                        color: isSelected
                          ? 'var(--accent-on-strong)'
                          : 'var(--muted)',
                        opacity: isSelected ? 0.92 : 1,
                      }}
                    >
                      {track.cardSummary}
                    </p>
                  </div>

                  <div className="relative z-10 mt-4 flex items-center gap-1.5 text-xs font-medium">
                    {isSelected ? (
                      <>
                        <Check size={14} strokeWidth={2} />
                        <span>Selected track</span>
                      </>
                    ) : (
                      <>
                        <span>Choose track</span>
                        <ArrowRight
                          size={13}
                          strokeWidth={1.6}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </div>
                </motion.button>

                {/* Mobile (< 768px): detail panel opens directly beneath the selected card */}
                <div className="md:hidden">
                  <AnimatePresence mode="wait">
                    {isSelected && renderDetailPanel(track, 'mobile')}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tablet & Desktop (>= 768px): detail panel renders smoothly below the 2/3-col grid */}
        <div className="hidden md:block">
          <AnimatePresence mode="wait">
            {renderDetailPanel(selectedTrack, 'desktop')}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
