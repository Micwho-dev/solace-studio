import type { ClassCategory } from './types';
import { images } from './images';

export type TrackLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface ExerciseMedia {
  type: 'video' | 'youtube' | 'gif' | 'placeholder';
  url: string;
  poster?: string;
  label?: string;
}

export interface WomenExecutionVariation {
  summary: string;
  steps: string[];
  cues: string[];
  mistakes: string[];
  regression: string;
  progression: string;
  notes: string;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  cue: string;
  sets: string;
  reps: string;
  tempo: string;
  rest: string;
  media: ExerciseMedia;
  steps: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  mistakes: string[];
  regression: string;
  progression: string;
  womenVariation: WomenExecutionVariation | null;
}

export type RawWorkoutExercise = Omit<WorkoutExercise, 'womenVariation'> & {
  womenVariation?: WomenExecutionVariation | null;
};

export interface TrackLevelProgram {
  summary: string;
  warmup?: string;
  cooldown?: string;
  exercises: WorkoutExercise[];
}

type RawTrackLevelProgram = Omit<TrackLevelProgram, 'exercises'> & {
  exercises: RawWorkoutExercise[];
};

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

type RawTrainingTrack = Omit<TrainingTrack, 'levels'> & {
  levels: Record<TrackLevel, RawTrackLevelProgram>;
};

const ph = (
  trackKey: keyof typeof images,
  label: string
): ExerciseMedia => ({
  type: 'placeholder',
  url: '',
  poster: images[trackKey].src,
  label,
});

/**
 * Editable training tracks & exercise demonstration database.
 * To add or edit an exercise, modify any object inside `levels.<Level>.exercises`.
 * To swap placeholder media for a real clip, set `media: { type: 'video', url: '/videos/your-clip.mp4', poster: '...' }`
 * or `media: { type: 'youtube', url: 'https://www.youtube-nocookie.com/embed/VIDEO_ID' }`.
 */
const RAW_TRAINING_TRACKS: RawTrainingTrack[] = [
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
            id: 'mb-beg-squat',
            name: 'Goblet Squat',
            cue: 'Brace ribs down, track knees over mid-foot, pause 1s at depth.',
            sets: '3',
            reps: '8-10',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Goblet Squat — 3-1-1-0 tempo demo'),
            steps: [
              'Hold the dumbbell vertically at chest height, feet shoulder-width apart, toes slightly turned out.',
              'Take a 360-degree breath into your core and descend with a neutral spine for 3 full seconds.',
              'Pause for 1 second at bottom depth with knees tracking over your mid-foot.',
              'Drive evenly through the full foot to stand tall without locking hips aggressively.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
            secondaryMuscles: ['Core', 'Upper Back', 'Adductors'],
            mistakes: [
              'Heels lifting off the floor at the bottom of the squat.',
              'Knees caving inward during the ascent.',
              'Dropping the chest forward and losing upper-back tension.',
            ],
            regression: 'Box Goblet Squat to a bench at parallel depth',
            progression: 'High-Bar Barbell Back Squat',
          },
          {
            id: 'mb-beg-rdl',
            name: 'Dumbbell Romanian Deadlift',
            cue: 'Push hips straight back while keeping bells shaved along thighs.',
            sets: '3',
            reps: '8-10',
            tempo: '3-1-1-0',
            rest: '90s',
            media: ph('muscle-building', 'Dumbbell RDL — hip hinge mechanics'),
            steps: [
              'Stand tall with feet hip-width apart and dumbbells resting smoothly against your front thighs.',
              'Unlock knees slightly (10-15 degrees) and keep that knee angle fixed.',
              'Push hips straight backward for 3 seconds until dumbbells reach mid-shin or hamstrings hit full stretch.',
              'Pause 1 second, then drive hips forward by squeezing glutes to return upright.',
            ],
            primaryMuscles: ['Hamstrings', 'Gluteus Maximus'],
            secondaryMuscles: ['Erector Spinae', 'Latissimus Dorsi', 'Forearms'],
            mistakes: [
              'Turning the hinge into a squat by bending knees too much.',
              'Rounding the lower back to chase extra range of motion.',
              'Letting the dumbbells drift forward away from the legs.',
            ],
            regression: 'Bodyweight Dowel Hip Hinge',
            progression: 'Barbell Romanian Deadlift',
          },
          {
            id: 'mb-beg-bench',
            name: 'Flat Dumbbell Bench Press',
            cue: 'Pin shoulder blades down and back; lower for 3 full seconds.',
            sets: '3',
            reps: '8-12',
            tempo: '3-1-1-0',
            rest: '90s',
            media: ph('muscle-building', 'Flat Dumbbell Press — chest hypertrophy'),
            steps: [
              'Lie flat on the bench with feet planted firmly and shoulder blades tucked down and together.',
              'Hold dumbbells over chest with wrists stacked directly above elbows.',
              'Lower bells at a 45-degree elbow angle for 3 seconds until handles reach chest level.',
              'Pause 1 second at the bottom stretch, then press smoothly back over the chest.',
            ],
            primaryMuscles: ['Pectoralis Major'],
            secondaryMuscles: ['Anterior Deltoids', 'Triceps Brachii'],
            mistakes: [
              'Flaring elbows to 90 degrees away from the torso.',
              'Bouncing weights off the bottom without pausing.',
              'Lifting heels or hips off the bench during hard reps.',
            ],
            regression: 'Floor Dumbbell Press (limited bottom range)',
            progression: 'Barbell Bench Press',
          },
          {
            id: 'mb-beg-ohp',
            name: 'Seated Dumbbell Overhead Press',
            cue: 'Squeeze glutes, keep wrists stacked over elbows, press vertically.',
            sets: '3',
            reps: '8-10',
            tempo: '3-1-1-0',
            rest: '90s',
            media: ph('muscle-building', 'Seated Overhead Press — shoulder stack'),
            steps: [
              'Sit upright on a high-back bench with feet flat and ribcage stacked over pelvis.',
              'Start with dumbbells just above shoulders, elbows tucked slightly forward of the torso.',
              'Press vertically until biceps frame your ears without flaring ribs.',
              'Lower under a 3-second count back to shoulder height.',
            ],
            primaryMuscles: ['Anterior Deltoids', 'Lateral Deltoids'],
            secondaryMuscles: ['Triceps Brachii', 'Upper Trapezius', 'Core'],
            mistakes: [
              'Over-arching the lower back to turn it into an incline press.',
              'Shrugging shoulders up toward the ears at lockout.',
            ],
            regression: 'Half-Kneeling Single-Arm Landmine Press',
            progression: 'Standing Barbell Overhead Press',
          },
          {
            id: 'mb-beg-row',
            name: 'Chest-Supported Dumbbell Row',
            cue: 'Pull elbows toward hips and pause briefly before lowering.',
            sets: '3',
            reps: '8-12',
            tempo: '3-1-1-0',
            rest: '90s',
            media: ph('muscle-building', 'Chest-Supported Row — mid-back control'),
            steps: [
              'Set an incline bench to 30-45 degrees and rest chest firmly against the pad.',
              'Allow dumbbells to hang directly under shoulders with slight scapular protraction.',
              'Drive elbows backward toward your pockets and squeeze shoulder blades for 1 second.',
              'Lower the weights smoothly for 3 full seconds into a controlled stretch.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Rhomboids', 'Mid Trapezius'],
            secondaryMuscles: ['Posterior Deltoids', 'Biceps Brachii'],
            mistakes: [
              'Pulling hands toward the armpits instead of hips (overusing upper traps).',
              'Lifting chest off the pad to jerk the weight up.',
            ],
            regression: 'TRX / Ring Inverted Row (High Angle)',
            progression: 'Bent-Over Barbell Row',
          },
          {
            id: 'mb-beg-pushdip',
            name: 'Incline Push-Up / Assisted Dip',
            cue: 'Keep ribs tucked, elbows ~45 degrees, full lockout each rep.',
            sets: '3',
            reps: '8-12',
            tempo: '3-1-1-0',
            rest: '75s',
            media: ph('muscle-building', 'Push-Up & Dip — accessory lockout'),
            steps: [
              'Set hands shoulder-width apart on a secure bench or parallel bars with a rigid plank line.',
              'Lower torso for 3 seconds until chest nears hands or upper arms reach parallel.',
              'Pause 1 second at bottom tension without letting shoulders roll forward.',
              'Press cleanly to full elbow lockout and protract shoulder blades lightly.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Serratus Anterior', 'Core'],
            mistakes: [
              'Letting hips sag or Pike upward during fatigue.',
              'Cutting bottom depth short before chest approaches support.',
            ],
            regression: 'Wall or High-Box Push-Up',
            progression: 'Plate or Band-Resisted Weighted Push-Up',
          },
        ],
      },
      Intermediate: {
        summary: 'Push / Pull / Legs volume blocks working at 1-2 RIR (RPE 8-8.5).',
        exercises: [
          {
            id: 'mb-int-squat',
            name: 'Barbell Back Squat',
            cue: '360-degree breath brace before descent; drive evenly through mid-foot.',
            sets: '4',
            reps: '6-10',
            tempo: '3-1-1-0',
            rest: '150s',
            media: ph('muscle-building', 'Barbell Back Squat — compound lower'),
            steps: [
              'Set bar securely across upper traps, grip narrow enough to lock lats down.',
              'Step back into a shoulder-width stance and take a deep braced breath.',
              'Lower for 3 seconds by breaking at hips and knees simultaneously until crease passes parallel.',
              'Pause 1 second without relaxing tension, then drive straight up.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
            secondaryMuscles: ['Adductors', 'Erector Spinae', 'Core'],
            mistakes: [
              'Hips shooting up faster than shoulders out of the bottom.',
              'Rushing the descent and losing bracing tightness.',
            ],
            regression: 'Heavy Goblet Squat',
            progression: 'Paused Barbell Back Squat',
          },
          {
            id: 'mb-int-rdl',
            name: 'Barbell Romanian Deadlift',
            cue: 'Stop hinge as soon as hips stop traveling back; lats stay tight.',
            sets: '4',
            reps: '6-10',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Barbell RDL — posterior chain load'),
            steps: [
              'Unrack barbell at hip height with overhand grip just outside thighs.',
              'Pack lats down and push hips straight backward while barbell grazes thighs.',
              'Descend for 3 seconds until barbell sits just below kneecaps at maximal hamstring stretch.',
              'Pause 1 second, then drive hips forward forcefully to lockout.',
            ],
            primaryMuscles: ['Hamstrings', 'Gluteus Maximus'],
            secondaryMuscles: ['Erector Spinae', 'Latissimus Dorsi', 'Forearms'],
            mistakes: [
              'Barbell drifting away from the shins, overloading the lower back.',
              'Hyperextending the lumbar spine at the top of the rep.',
            ],
            regression: 'Dumbbell Romanian Deadlift',
            progression: 'Deficit or Snatch-Grip RDL',
          },
          {
            id: 'mb-int-bench',
            name: 'Barbell Bench Press',
            cue: 'Touch lower sternum softly for 1s; press back toward the rack.',
            sets: '4',
            reps: '6-10',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Barbell Bench Press — horizontal push'),
            steps: [
              'Align eyes under bar, create a natural upper-back arch, and plant feet firmly.',
              'Unrack bar over shoulder joint with straight wrists and tight lats.',
              'Lower over a 3-second count to touch lower sternum softly.',
              'Pause 1 second on chest without sinking, then drive bar up and slightly back.',
            ],
            primaryMuscles: ['Pectoralis Major'],
            secondaryMuscles: ['Triceps Brachii', 'Anterior Deltoids'],
            mistakes: [
              'Touching too high near the collarbone with flared elbows.',
              'Letting wrists collapse backward under load.',
            ],
            regression: 'Flat Dumbbell Bench Press',
            progression: 'Competition Pause Bench + Weighted Dips',
          },
          {
            id: 'mb-int-ohp',
            name: 'Standing Barbell Overhead Press',
            cue: 'Lock quads and abs; move head through the window at lockout.',
            sets: '3',
            reps: '6-10',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Standing Barbell OHP — vertical push'),
            steps: [
              'Rack bar across front delts with forearms vertical and grip just outside shoulders.',
              'Squeeze glutes, quads, and abs tight to build a rigid pillar.',
              'Press straight upward, tucking chin slightly until bar clears crown, then push head through.',
              'Lower under 3-second control back to the collarbone.',
            ],
            primaryMuscles: ['Anterior Deltoids', 'Lateral Deltoids'],
            secondaryMuscles: ['Triceps Brachii', 'Upper Chest', 'Core'],
            mistakes: [
              'Using knee bounce (turning strict press into push press).',
              'Pressing bar in an arc forward around the face.',
            ],
            regression: 'Seated Dumbbell Overhead Press',
            progression: 'Heavy Strict Barbell Press (4 x 6-8)',
          },
          {
            id: 'mb-int-pull',
            name: 'Bent-Over Barbell Row & Weighted Pull-Up',
            cue: 'Initiate pull by depressing scapulae; avoid torso heave.',
            sets: '3',
            reps: '8-10',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Barbell Row & Pull-Up — upper back'),
            steps: [
              'Hinge torso to ~45 degrees for Barbell Rows with neutral spine and overhand grip.',
              'Pull bar smoothly into lower ribs, pause 1 second, and lower for 3 seconds.',
              'For Pull-Ups, begin from a dead hang, pull collarbones toward bar, and control the descent.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Rhomboids', 'Mid Trapezius'],
            secondaryMuscles: ['Biceps Brachii', 'Rear Deltoids', 'Forearms'],
            mistakes: [
              'Standing up upright during heavy barbell rows.',
              'Half-repping pull-ups without reaching full elbow extension.',
            ],
            regression: 'Chest-Supported Row + Band-Assisted Pull-Up',
            progression: 'Pendlay Row + Heavy Dip-Belt Pull-Ups',
          },
          {
            id: 'mb-int-acc',
            name: 'Weighted Push-Up (Plate/Band) & Dips',
            cue: 'Control the 3s descent into full stretch; drive cleanly without flare.',
            sets: '3',
            reps: '8-12',
            tempo: '3-1-1-0',
            rest: '90s',
            media: ph('muscle-building', 'Weighted Push-Up & Dips — hypertrophy accessory'),
            steps: [
              'Anchor a light resistance band across upper back/palms or place a plate cleanly over shoulder blades.',
              'Lower in a rigid plank for 3 seconds until chest brushes floor.',
              'Pause 1 second at the bottom, then press firmly to full lockout; pair with controlled parallel dips.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Core', 'Serratus Anterior'],
            mistakes: [
              'Placing weight plate on the lower back instead of upper thoracic back.',
              'Dropping shoulders forward at the bottom of dips.',
            ],
            regression: 'Bodyweight Standard Push-Up & Bench Dip',
            progression: 'Heavy Dip-Belt Parallel Dips',
          },
        ],
      },
      Advanced: {
        summary: 'High-tension mechanical overload (RPE 8.5-9.5 / 0-1 RIR).',
        exercises: [
          {
            id: 'mb-adv-squat',
            name: 'Paused Barbell Back Squat',
            cue: 'Dead-stop pause in the hole without losing spinal stiffness.',
            sets: '4',
            reps: '6-8',
            tempo: '3-2-1-0',
            rest: '180s',
            media: ph('muscle-building', 'Paused Back Squat — maximal leg tension'),
            steps: [
              'Brace tightly under the bar and descend smoothly for 3 full seconds.',
              'Hold a deliberate 2-second dead stop just below parallel while staying tight.',
              'Drive explosively out of the bottom without letting knees cave.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
            secondaryMuscles: ['Adductors', 'Core', 'Erector Spinae'],
            mistakes: [
              'Relaxing hip/core tension during the 2-second pause.',
              'Bouncing out of the bottom before the pause finishes.',
            ],
            regression: 'Standard Tempo Barbell Back Squat',
            progression: 'Front-Foot Elevated / Tempo Belt Squat Load Increase',
          },
          {
            id: 'mb-adv-rdl',
            name: 'Heavy Barbell Romanian Deadlift',
            cue: 'Maintain neutral neck and hamstring tension through entire eccentric.',
            sets: '4',
            reps: '6-8',
            tempo: '3-1-1-0',
            rest: '150s',
            media: ph('muscle-building', 'Heavy Barbell RDL — posterior overload'),
            steps: [
              'Set hook grip or lifting straps so grip never limits hamstring loading.',
              'Hinge slowly for 3 seconds keeping barbell pinned along legs.',
              'Pause 1 second at max stretch without spinal flexion, then lock hips smoothly.',
            ],
            primaryMuscles: ['Hamstrings', 'Gluteus Maximus'],
            secondaryMuscles: ['Erector Spinae', 'Trapezius', 'Forearms'],
            mistakes: [
              'Cranking neck upward to stare into a mirror.',
              'Letting barbell drift forward past mid-foot.',
            ],
            regression: 'Lighter 3-1-1-0 Barbell RDL',
            progression: 'Deficit Barbell RDL (1-2 inch plate elevation)',
          },
          {
            id: 'mb-adv-benchdip',
            name: 'Barbell Bench Press + Weighted Dips',
            cue: 'Slight forward lean on dips; keep shoulders packed away from ears.',
            sets: '4 / 3',
            reps: '6-8 / 8-12',
            tempo: '3-1-1-0',
            rest: '150s',
            media: ph('muscle-building', 'Bench & Weighted Dips — chest overload'),
            steps: [
              'Complete 4 sets of 6-8 strict Bench Press reps at 3-1-1-0 tempo (1 RIR).',
              'Follow with 3 sets of 8-12 Weighted Dips on parallel bars with a 15-degree forward torso lean.',
              'Lower for 3 seconds until biceps meet forearms, pause 1s, then press to lockout.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Serratus Anterior'],
            mistakes: [
              'Cutting dip depth short to add heavier belt plates.',
              'Swinging legs during hard dip reps.',
            ],
            regression: 'Bodyweight Parallel Bar Dips',
            progression: 'Ring Weighted Dips',
          },
          {
            id: 'mb-adv-ohp',
            name: 'Strict Barbell Overhead Press',
            cue: 'Zero leg drive; stack bar directly over mid-foot and crown.',
            sets: '4',
            reps: '6-8',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Strict Barbell OHP — overhead strength'),
            steps: [
              'Lock knees and squeeze glutes before initiating press.',
              'Drive bar vertically past forehead, finishing with active shoulder elevation at top.',
              'Control the bar down for 3 full seconds to upper chest.',
            ],
            primaryMuscles: ['Anterior Deltoids', 'Lateral Deltoids'],
            secondaryMuscles: ['Triceps Brachii', 'Upper Trapezius', 'Core'],
            mistakes: [
              'Bending knees on fatigue reps.',
              'Losing forearm verticality at the start position.',
            ],
            regression: 'Seated Dumbbell Press',
            progression: 'Z-Press (Seated Floor Barbell Press)',
          },
          {
            id: 'mb-adv-pullrow',
            name: 'Weighted Pull-Up + Pendlay Row',
            cue: 'Chest to bar on pull-ups; reset every Pendlay rep flat on floor.',
            sets: '4 / 3',
            reps: '6-8 / 8-10',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Weighted Pull-Up & Pendlay Row — back thickness'),
            steps: [
              'Hang with dip-belt load and pull chest cleanly to the bar without chin craning.',
              'Control a 3-second eccentric back to dead hang.',
              'On Pendlay Rows, keep torso parallel to floor and row explosively from dead stop.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Rhomboids', 'Mid Trapezius'],
            secondaryMuscles: ['Biceps Brachii', 'Rear Deltoids', 'Core'],
            mistakes: [
              'Shortening bottom dead-hang stretch on weighted pull-ups.',
              'Heaving torso upward above parallel on Pendlay Rows.',
            ],
            regression: 'Bodyweight Pull-Up + Chest-Supported Row',
            progression: 'Higher dip-belt load or Chest-to-Bar Ring Pull-Up',
          },
          {
            id: 'mb-adv-wpush',
            name: 'Weighted Push-Up (Plate / Band)',
            cue: 'Maintain rigid plank line under load; protract scapulae at top.',
            sets: '3',
            reps: '8-12',
            tempo: '3-1-1-0',
            rest: '90s',
            media: ph('muscle-building', 'Weighted Push-Up — chest/triceps finisher'),
            steps: [
              'Secure a heavy band across upper back or load a 10-20 kg plate cleanly with a partner.',
              'Hold a rigid plank line and lower chest toward floor for 3 seconds.',
              'Pause 1 second at bottom depth, press strongly to lockout, and protract scapulae.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Serratus Anterior', 'Core'],
            mistakes: [
              'Letting lower back arch under plate weight.',
              'Flaring elbows wide past 45-60 degrees.',
            ],
            regression: 'Standard Deficit Push-Up',
            progression: 'Deficit Weighted Ring Push-Up',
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
            id: 'yoga-beg-suna',
            name: 'Sun Salutation A (Surya Namaskar A)',
            cue: 'Soften knees on forward folds; inhale lengthen spine, exhale step back.',
            sets: '4 rounds',
            reps: '1 breath / move',
            tempo: 'Nasal rhythmic',
            rest: '30s Child’s Pose',
            media: ph('yoga', 'Sun Salutation A — breath-led vinyasa'),
            steps: [
              'Stand rooted in Mountain Pose; inhale sweep arms overhead, exhale hinge softly into Forward Fold.',
              'Inhale lift halfway with flat back; exhale plant palms and step back to knees-down plank.',
              'Lower smoothly to belly, inhale Cobra pose, exhale press back to Downward-Facing Dog for 5 breaths.',
              'Step forward to top of mat and rise cleanly on a full nasal inhale.',
            ],
            primaryMuscles: ['Spinal Erectors', 'Shoulders', 'Hamstrings'],
            secondaryMuscles: ['Core', 'Calves', 'Chest'],
            mistakes: [
              'Holding breath while stepping back or lowering.',
              'Rounding lower back in Forward Fold with locked knees.',
            ],
            regression: 'Hands on two yoga blocks during Forward Fold & Half Lift',
            progression: 'Continuous Sun A with Chaturanga transition',
          },
          {
            id: 'yoga-beg-downdog',
            name: 'Downward-Facing Dog & Chair Pose',
            cue: 'Press thumb and index knuckles into mat; draw ribs toward thighs.',
            sets: '3',
            reps: '5 nasal breaths',
            tempo: '4s in / 4s out',
            rest: '20s',
            media: ph('yoga', 'Downward Dog & Chair — shoulder/hip line'),
            steps: [
              'In Downward Dog, spread fingers wide, bend knees generously, and lift sit bones high.',
              'Pedal heels gently while keeping spine long from wrists to tailbone.',
              'Step forward, sink hips back into Chair Pose with weight in heels and arms lifted.',
              'Hold steady nasal inhales and exhales without tensing neck.',
            ],
            primaryMuscles: ['Quadriceps', 'Shoulders', 'Calves'],
            secondaryMuscles: ['Hamstrings', 'Latissimus Dorsi', 'Core'],
            mistakes: [
              'Forcing heels to floor at the cost of a rounded upper back.',
              'Allowing knees to knock together in Chair Pose.',
            ],
            regression: 'Puppy Pose or High Chair depth',
            progression: 'Heels-down Downward Dog + Twisted Chair',
          },
          {
            id: 'yoga-beg-warriors',
            name: 'Warrior I & Warrior II',
            cue: 'Track front knee over second toe; soften shoulders away from neck.',
            sets: '2',
            reps: '45s / side',
            tempo: 'Slow ujjayi',
            rest: '15s',
            media: ph('yoga', 'Warrior I & II — grounded leg alignment'),
            steps: [
              'Step right foot forward, angle back heel down at 45 degrees, and square hips gently forward for Warrior I.',
              'Bend front knee directly over ankle and reach arms overhead on an inhale.',
              'Open hips and shoulders to the side wall for Warrior II, extending arms evenly.',
              'Gaze softly over front middle finger while maintaining steady nasal breath.',
            ],
            primaryMuscles: ['Quadriceps', 'Glutes', 'Hip Flexors'],
            secondaryMuscles: ['Deltoids', 'Core', 'Ankle Stabilizers'],
            mistakes: [
              'Front knee drifting inward past the big toe.',
              'Leaning torso forward over the front thigh.',
            ],
            regression: 'Shorten stance length and rest hands on hips',
            progression: 'Deep 90-degree front thigh Warrior II -> Triangle',
          },
          {
            id: 'yoga-beg-yin',
            name: 'Supported Child’s Pose & Sphinx (Yin)',
            cue: 'Unclench jaw on every exhale; let belly rest softly over bolster.',
            sets: '1',
            reps: '3 min hold each',
            tempo: 'Passive 4-6 breath',
            rest: 'Slow transition',
            media: ph('yoga', 'Candlelit Yin — Supported Child’s & Sphinx'),
            steps: [
              'Place a bolster lengthwise between wide knees and fold torso forward into Supported Child’s Pose for 3 minutes.',
              'Transition slowly onto belly, prop forearms under shoulders for Sphinx Pose.',
              'Soften glutes completely and direct slow 6-second exhales into the lower back.',
            ],
            primaryMuscles: ['Hips', 'Lumbar Fascia', 'Thoracic Spine'],
            secondaryMuscles: ['Ankles', 'Shoulders'],
            mistakes: [
              'Clenching glutes during Sphinx Pose instead of relaxing.',
              'Shrugging shoulders up while resting on forearms.',
            ],
            regression: 'Place folded blanket beneath ankles or slide elbows farther forward',
            progression: 'Seal Pose or 4-5 minute holds',
          },
          {
            id: 'yoga-beg-savasana',
            name: 'Savasana',
            cue: 'Return to effortless nasal breathing; allow heels and palms to drop heavy.',
            sets: '1',
            reps: '5-7 min hold',
            tempo: 'Natural breath',
            rest: '—',
            media: ph('yoga', 'Savasana — nervous system reset'),
            steps: [
              'Lie supine with bolster under knees if lower back feels tender.',
              'Let feet fall open naturally and turn palms upward beside hips.',
              'Scan body from forehead to toes, releasing tension on each unforced exhale.',
            ],
            primaryMuscles: ['Parasympathetic Recovery'],
            secondaryMuscles: ['Full-Body Release'],
            mistakes: [
              'Fidgeting or checking time instead of allowing stillness.',
            ],
            regression: 'Constructive Rest (knees bent, feet wide)',
            progression: '8-10 min silent Savasana after full practice',
          },
        ],
      },
      Intermediate: {
        summary: 'Continuous Sun A/B linking, longer Triangle alignment, and 4-min yin.',
        exercises: [
          {
            id: 'yoga-int-sunab',
            name: 'Sun Salutation A & B',
            cue: 'Link ujjayi inhale to upward lift and exhale to controlled chaturanga.',
            sets: '3 A + 3 B',
            reps: 'Continuous flow',
            tempo: 'Ujjayi breath',
            rest: '30s',
            media: ph('yoga', 'Sun Salutation A & B — rhythmic vinyasa'),
            steps: [
              'Flow through 3 Sun A sequences connecting breath to every transition.',
              'Begin Sun B in Chair Pose, step back through controlled Chaturanga to Upward-Facing Dog.',
              'Step smoothly into Warrior I right and left before returning to Downward Dog for 5 ujjayi breaths.',
            ],
            primaryMuscles: ['Shoulders', 'Quadriceps', 'Core'],
            secondaryMuscles: ['Triceps', 'Hamstrings', 'Spinal Erectors'],
            mistakes: [
              'Dipping shoulders below elbows in Chaturanga.',
              'Holding breath when stepping foot forward between hands.',
            ],
            regression: 'Lower knees before Chaturanga',
            progression: 'Slow eccentric Chaturanga + float forward',
          },
          {
            id: 'yoga-int-triangle',
            name: 'Warrior II -> Triangle (Trikonasana)',
            cue: 'Lengthen both sides of waist equally in Triangle; rest hand on shin or block.',
            sets: '2',
            reps: '5 ujjayi breaths / side',
            tempo: 'Steady ujjayi',
            rest: '20s',
            media: ph('yoga', 'Triangle Pose — lateral torso extension'),
            steps: [
              'From Warrior II, straighten front leg cleanly without locking the knee.',
              'Reach forward strongly through front fingertips as back hip shifts back.',
              'Tip into Trikonasana placing lower hand on shin or block; stack top shoulder over bottom shoulder.',
              'Hold 5 steady ujjayi breaths, keeping both sides of waist long.',
            ],
            primaryMuscles: ['Hamstrings', 'Adductors', 'Obliques'],
            secondaryMuscles: ['Shoulders', 'Spinal Rotators'],
            mistakes: [
              'Collapsing bottom ribcage just to touch the floor.',
              'Hyperextending front knee joint.',
            ],
            regression: 'Place hand high on a tall yoga block inside shin',
            progression: '8-breath hold + Extended Side Angle flow',
          },
          {
            id: 'yoga-int-chair',
            name: 'Twisted Chair Pose (Parivrtta Utkatasana)',
            cue: 'Keep knees level and weight in heels; rotate from thoracic spine.',
            sets: '3',
            reps: '5 breaths / side',
            tempo: 'Steady nasal',
            rest: '30s',
            media: ph('yoga', 'Twisted Chair — thoracic rotation'),
            steps: [
              'Sink into Chair Pose with thighs parallel and palms pressed at heart center.',
              'Inhale lengthen spine; exhale hook left elbow outside right thigh.',
              'Check that left knee has not slid forward past right knee and broaden collarbones.',
            ],
            primaryMuscles: ['Quadriceps', 'Glutes', 'Thoracic Rotators'],
            secondaryMuscles: ['Obliques', 'Core'],
            mistakes: [
              'Letting opposite hip shift backward causing uneven knees.',
            ],
            regression: 'Open-arm upright twist in Chair Pose',
            progression: 'Open-wing arms with sustained 8-breath hold',
          },
          {
            id: 'yoga-int-pigeon',
            name: 'Pigeon Pose (Eka Pada Rajakapotasana)',
            cue: 'Square pelvis over a block if hip floats; breathe slowly into outer glute.',
            sets: '1',
            reps: '2-3 min / side',
            tempo: 'Long exhale',
            rest: '30s',
            media: ph('yoga', 'Pigeon Pose — external hip opener'),
            steps: [
              'From Downward Dog, bring right knee behind right wrist and shin diagonally across mat.',
              'Slide back leg straight behind you and support right sit bone with a block if elevated.',
              'Fold onto forearms and stay present with slow nasal exhales for 2-3 minutes.',
            ],
            primaryMuscles: ['Piriformis', 'Gluteus Medius', 'Hip Flexors'],
            secondaryMuscles: ['Lower Back'],
            mistakes: [
              'Twisting front knee joint when hips are tight.',
            ],
            regression: 'Figure-Four Reclined Pigeon on your back',
            progression: '4-minute Yin Dragon + Pigeon sequence',
          },
          {
            id: 'yoga-int-yin',
            name: 'Candlelit Yin: Butterfly & Dragon -> Savasana',
            cue: 'Zero muscular gripping; lengthen exhale to 6 counts.',
            sets: '1',
            reps: '4 min holds + 6 min Savasana',
            tempo: 'Slow 4-6 breath',
            rest: 'Slow rebound',
            media: ph('yoga', 'Candlelit Yin — Butterfly & Dragon holds'),
            steps: [
              'Sit with soles of feet together in Butterfly and let spine round gently forward for 4 minutes.',
              'Step into low lunge Dragon Pose for deep hip-flexor decompression (3-4 minutes per side).',
              'Unwind slowly onto back into 6-minute Savasana.',
            ],
            primaryMuscles: ['Adductors', 'Psoas', 'Deep Fascia'],
            secondaryMuscles: ['Lower Back'],
            mistakes: [
              'Pulling forcibly on feet in Butterfly instead of letting gravity work.',
            ],
            regression: 'Sit on folded blanket edge and prop knees with blocks',
            progression: '4-5 minute stillness holds without props',
          },
        ],
      },
      Advanced: {
        summary: 'Fluid breath-synchronized vinyasa stamina and deep 5-minute yin stillness.',
        exercises: [
          {
            id: 'yoga-adv-sunb',
            name: 'Sun Salutation B (Slow Eccentric Flow)',
            cue: 'Hover 2 seconds in chaturanga; float lightly from Downward Dog.',
            sets: '5 rounds',
            reps: 'Continuous',
            tempo: 'Slow ujjayi',
            rest: 'None',
            media: ph('yoga', 'Advanced Sun B — controlled transitions'),
            steps: [
              'Link 5 continuous rounds of Sun B with zero extra steps between transitions.',
              'Pause 2 full seconds in Chaturanga before rolling cleanly over toes into Upward Dog.',
              'Keep ujjayi breath audible, calm, and even across all 5 rounds.',
            ],
            primaryMuscles: ['Shoulders', 'Core', 'Quadriceps'],
            secondaryMuscles: ['Triceps', 'Serratus Anterior', 'Hip Flexors'],
            mistakes: [
              'Slamming feet forward loudly on jump-throughs.',
            ],
            regression: 'Step forward smoothly instead of floating',
            progression: 'Press-handstand lift transitions',
          },
          {
            id: 'yoga-adv-tri',
            name: 'Warrior II -> Extended Triangle Flow',
            cue: 'Micro-bend standing knee to keep hamstrings active, not locked.',
            sets: '2',
            reps: '8 ujjayi breaths / side',
            tempo: 'Deep ujjayi',
            rest: '15s',
            media: ph('yoga', 'Extended Triangle — open-chain endurance'),
            steps: [
              'Hold deep Warrior II for 8 slow ujjayi breaths without shifting hip height.',
              'Flow directly into Extended Triangle extending top arm past ear for 8 breaths.',
              'Keep obliques engaged so torso floats lightly without dumping weight into bottom hand.',
            ],
            primaryMuscles: ['Hamstrings', 'Quadriceps', 'Obliques'],
            secondaryMuscles: ['Shoulders', 'Spinal Stabilizers'],
            mistakes: [
              'Holding breath during the 8-breath endurance count.',
            ],
            regression: '5-breath holds with hand supported on shin',
            progression: 'Bound Triangle -> Half Moon transition',
          },
          {
            id: 'yoga-adv-chair',
            name: 'Chair Pose Endurance Hold',
            cue: 'Draw lower belly inward while keeping chest lifted and neck relaxed.',
            sets: '2',
            reps: '8 nasal breaths',
            tempo: 'Slow 5-5 breath',
            rest: '30s',
            media: ph('yoga', 'Chair Endurance — isometric lower stamina'),
            steps: [
              'Sit hips low until thighs approach parallel with ankles stacked softly.',
              'Reach arms inline with ears while keeping ribs softly knitted.',
              'Hold 8 full 5-second nasal breaths without trembling shoulders.',
            ],
            primaryMuscles: ['Quadriceps', 'Glutes'],
            secondaryMuscles: ['Upper Back', 'Core'],
            mistakes: [
              'Allowing lower back to sway deeply forward.',
            ],
            regression: 'Higher hip angle with hands at heart center',
            progression: 'Toe-balance Chair (heels lifted)',
          },
          {
            id: 'yoga-adv-yin',
            name: 'Candlelit Yin: Dragon, Butterfly & Sphinx',
            cue: 'Observe edge sensation calmly via ujjayi without fidgeting.',
            sets: '1',
            reps: '4-5 min hold each',
            tempo: 'Slow nasal',
            rest: '30s rebound',
            media: ph('yoga', 'Deep Yin Sequence — 4-5 minute holds'),
            steps: [
              'Settle into 4-5 minute stillness in Dragon (each side), Butterfly, and Sphinx/Seal.',
              'Maintain steady ujjayi resonance whenever the mind wants to rush out.',
              'Take a 30-second flat rebound between poses to let tissue recoil gently.',
            ],
            primaryMuscles: ['Hip Joint Capsule', 'Psoas', 'Lumbar Fascia'],
            secondaryMuscles: ['Parasympathetic Nervous System'],
            mistakes: [
              'Pushing to sharp tingling or numbness (back off immediately to mild stretch).',
            ],
            regression: '3-minute holds with bolsters',
            progression: '5-minute silent meditative holds',
          },
          {
            id: 'yoga-adv-pigeonsav',
            name: 'Deep Pigeon & Extended Savasana',
            cue: 'Complete stillness; let heart rate settle below baseline.',
            sets: '1',
            reps: '4 min/side + 8 min Savasana',
            tempo: 'Natural breath',
            rest: '—',
            media: ph('yoga', 'Deep Pigeon & Savasana — closing rest'),
            steps: [
              'Hold Pigeon for 4 unhurried minutes per side with forehead resting on stacked hands or block.',
              'Extend directly into 8 minutes of quiet Savasana in dim light.',
            ],
            primaryMuscles: ['Deep Hip Rotators', 'Nervous System'],
            secondaryMuscles: ['Full-Body Fascia'],
            mistakes: [
              'Skipping Savasana rebound after deep hip openers.',
            ],
            regression: '2-minute Pigeon + 5-minute Savasana',
            progression: 'Seated meditation follow-up',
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
    formatNote:
      'Format: Skill holds first (5 x 10-15s), then push-up ladder & strength base (4 x 8-15).',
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
            id: 'cal-beg-frog',
            name: 'Skill: Frog Stand & Wall-Assisted Handstand',
            cue: 'Grip floor with fingertips; push tall through shoulders and ribs.',
            sets: '5',
            reps: '10-15s hold',
            tempo: 'Static hold',
            rest: '75s',
            media: ph('calisthenics', 'Frog Stand & Wall Handstand — balance skill'),
            steps: [
              'Plant hands shoulder-width apart with fingers spread and slightly turned out.',
              'Rest knees gently against backs of triceps and lean forward until toes float in Frog Stand.',
              'On wall holds, walk feet partway up wall and push floor away tall through shoulders.',
            ],
            primaryMuscles: ['Anterior Deltoids', 'Wrists', 'Serratus Anterior'],
            secondaryMuscles: ['Triceps', 'Core'],
            mistakes: [
              'Bending elbows excessively or collapsing shoulder blades together.',
              'Looking straight forward and cranking the neck.',
            ],
            regression: 'Crow Toe-Taps (1 foot lifted at a time) & Wall Plank',
            progression: 'Chest-to-Wall Straight Handstand & Tuck Planche',
          },
          {
            id: 'cal-beg-lsit',
            name: 'Skill: Tuck L-Sit (Parallettes / Floor)',
            cue: 'Depress shoulders away from ears; lock elbows completely straight.',
            sets: '4',
            reps: '10-15s hold',
            tempo: 'Static hold',
            rest: '60s',
            media: ph('calisthenics', 'Tuck L-Sit — straight-arm depression'),
            steps: [
              'Grip parallettes firmly beside hips with arms completely straight.',
              'Push shoulders downward hard away from your ears before lifting feet.',
              'Tuck knees tightly toward chest and hold for 10-15 seconds without rounding.',
            ],
            primaryMuscles: ['Rectus Abdominis', 'Hip Flexors', 'Triceps'],
            secondaryMuscles: ['Lower Trapezius', 'Latissimus Dorsi'],
            mistakes: [
              'Shrugging shoulders up into the neck.',
              'Bending elbows to fake lift height.',
            ],
            regression: 'One-Leg Extended / Heel-Tap Support Hold',
            progression: 'Full Straight-Leg L-Sit',
          },
          {
            id: 'cal-beg-pushup',
            name: 'Push-Up Ladder: Incline / Knee Push-Up',
            cue: 'Rigid plank line, elbows ~45 deg, full ROM, protract scapulae at top.',
            sets: '4',
            reps: '8-15',
            tempo: '2-1-1-0',
            rest: '90s',
            media: ph('calisthenics', 'Incline & Knee Push-Up — clean pressing mechanics'),
            steps: [
              'Set hands shoulder-width on a sturdy box/bench (incline) or floor (knees) with glutes squeezed.',
              'Hold a rigid plank line from crown to heels/knees and lower chest cleanly to touch support.',
              'Keep elbows tucked at ~45 degrees from torso throughout descent and press.',
              'Lock elbows smoothly and protract shoulder blades apart at the top.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Serratus Anterior', 'Core'],
            mistakes: [
              'Dropping hips ahead of the chest or flaring elbows to 90 degrees.',
              'Stopping halfway down without achieving full range of motion.',
            ],
            regression: 'Wall Push-Up',
            progression: 'Standard Floor Push-Up',
          },
          {
            id: 'cal-beg-pike',
            name: 'Pike Push-Up & Hand-Release Option',
            cue: 'Send head forward past hands to form a tripod; press overhead.',
            sets: '3',
            reps: '6-10',
            tempo: '2-1-1-0',
            rest: '90s',
            media: ph('calisthenics', 'Pike Push-Up — vertical overhead strength'),
            steps: [
              'Hike hips high into an inverted V (pike) with hands shoulder-width apart.',
              'Bend elbows back at 45 degrees and lean crown forward in front of hands.',
              'Press back strongly until ears sit right between biceps.',
            ],
            primaryMuscles: ['Anterior Deltoids', 'Upper Trapezius'],
            secondaryMuscles: ['Triceps Brachii', 'Core'],
            mistakes: [
              'Lowering forehead straight down between thumbs instead of forward.',
            ],
            regression: 'High-Hip Pike Eccentric / Hand-Release Floor Push-Up',
            progression: 'Box-Elevated Pike Push-Up',
          },
          {
            id: 'cal-beg-base',
            name: 'Scapular / Band Pull-Ups & Hollow Body Hold',
            cue: 'Glue lower back into the mat during hollow holds; never arch.',
            sets: '3 / 4',
            reps: '8-10 / 20-30s',
            tempo: 'Controlled',
            rest: '75s',
            media: ph('calisthenics', 'Scapular Pull-Ups & Hollow Body — core tension'),
            steps: [
              'Hang from pull-up bar and pull shoulder blades down 2 inches without bending elbows (scap pull-up).',
              'On mat, press lower back flat into floor, lift shoulder blades and legs to form a clean banana curve.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Rectus Abdominis'],
            secondaryMuscles: ['Lower Trapezius', 'Hip Flexors', 'Forearms'],
            mistakes: [
              'Lower back peeling off the floor during Hollow Hold.',
            ],
            regression: 'Tucked Hollow Hold (knees bent at 90 degrees)',
            progression: 'Strict Bodyweight Pull-Ups & Straight-Leg Hollow Rocks',
          },
          {
            id: 'cal-beg-legs',
            name: 'Bulgarian Split Squats',
            cue: 'Keep torso steady and drive through full front foot.',
            sets: '3',
            reps: '8-10 / leg',
            tempo: '2-1-1-0',
            rest: '75s',
            media: ph('calisthenics', 'Bulgarian Split Squat — single-leg base'),
            steps: [
              'Place top of rear foot on a low bench behind you and step front foot comfortably forward.',
              'Lower back knee toward floor until front thigh is parallel.',
              'Drive cleanly through front heel and mid-foot to stand.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
            secondaryMuscles: ['Adductors', 'Core'],
            mistakes: [
              'Standing on a tightrope (widen stance to hip-width for balance).',
            ],
            regression: 'Split Squat with both feet on floor',
            progression: 'Tempo Weighted Bulgarian Split Squat',
          },
        ],
      },
      Intermediate: {
        summary: 'Tuck planche/lever holds, standard/diamond/decline push-ups, and ring dips.',
        exercises: [
          {
            id: 'cal-int-planchelever',
            name: 'Skill: Tuck Planche & Tuck Front Lever',
            cue: 'Lean shoulders past wrists on planche; depress lats flat on lever.',
            sets: '5',
            reps: '10-15s each',
            tempo: 'Static hold',
            rest: '90s',
            media: ph('calisthenics', 'Tuck Planche & Front Lever — straight-arm skill'),
            steps: [
              'On floor/parallettes, protract scapulae, lock elbows, and lean forward until knees tuck off floor (Tuck Planche).',
              'On bar/rings, invert briefly then lower to horizontal back with arms straight and knees tucked (Front Lever).',
              'Hold clean 10-15 second sets while skill freshness is highest.',
            ],
            primaryMuscles: ['Anterior Deltoids', 'Latissimus Dorsi', 'Core'],
            secondaryMuscles: ['Serratus Anterior', 'Biceps Tendon', 'Forearms'],
            mistakes: [
              'Bending elbows slightly to cheat hold time.',
              'Dropping hips below shoulder height on Tuck Front Lever.',
            ],
            regression: 'Planche Leans & Tuck Ice Cream Makers',
            progression: 'Advanced Tuck Planche & One-Leg Front Lever',
          },
          {
            id: 'cal-int-lsit',
            name: 'Skill: Full L-Sit & Chest-to-Wall Handstand',
            cue: 'Point toes and squeeze quads on L-sit; stack ribs over pelvis.',
            sets: '4',
            reps: '12-20s / 25-35s',
            tempo: 'Static hold',
            rest: '75s',
            media: ph('calisthenics', 'Full L-Sit & Wall Handstand — core & balance'),
            steps: [
              'Lock knees straight, point toes, and hold legs horizontally on parallettes for 12-20s.',
              'Walk hands close to wall facing wall, point toes gently against wall, and balance stack.',
            ],
            primaryMuscles: ['Hip Flexors', 'Rectus Abdominis', 'Deltoids'],
            secondaryMuscles: ['Triceps', 'Quadriceps', 'Serratus'],
            mistakes: [
              'Banana-arching lower back against the wall.',
            ],
            regression: 'Single-Leg Extended L-Sit',
            progression: 'Floor V-Sit & Freestanding Handstand Balance',
          },
          {
            id: 'cal-int-pushup',
            name: 'Push-Up Ladder: Standard, Diamond & Decline',
            cue: 'Rigid plank line, elbows ~45 deg, full ROM, protract scapulae at top.',
            sets: '4',
            reps: '8-15',
            tempo: '2-1-1-0',
            rest: '90s',
            media: ph('calisthenics', 'Standard, Diamond & Decline Push-Ups — ladder'),
            steps: [
              'Perform clean Standard Push-Ups, progress to Diamond (thumbs/index near together) or Decline (feet on box).',
              'Keep a rigid plank line, elbows angled ~45 degrees, and lower chest all the way down.',
              'Finish every rep by pushing floor away to protract scapulae at top.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Serratus Anterior', 'Core'],
            mistakes: [
              'Elbows flaring outward on Diamond Push-Ups.',
              'Arching lower back on Decline Push-Ups.',
            ],
            regression: 'Standard Floor Push-Ups',
            progression: 'Archer & Pseudo Planche Push-Ups',
          },
          {
            id: 'cal-int-var',
            name: 'Elevated Pike Push-Up / Wide-Grip Variation',
            cue: 'Lower crown cleanly between hands before pressing straight up.',
            sets: '3',
            reps: '8-12',
            tempo: '2-1-1-0',
            rest: '90s',
            media: ph('calisthenics', 'Elevated Pike Push-Up — overhead pressing'),
            steps: [
              'Elevate toes on a low box with torso stacked nearly vertical over hands.',
              'Lower crown forward in front of hands under 2-second control.',
              'Press straight through full shoulder flexion.',
            ],
            primaryMuscles: ['Anterior Deltoids', 'Triceps Brachii'],
            secondaryMuscles: ['Upper Trapezius', 'Core'],
            mistakes: [
              'Allowing torso to flatten out into a decline push-up.',
            ],
            regression: 'Floor Pike Push-Up',
            progression: 'Wall Handstand Push-Up Negatives',
          },
          {
            id: 'cal-int-pullring',
            name: 'Strict Pull-Ups & Ring Dips',
            cue: 'Turn rings out slightly at top of dips; zero kipping on pull-ups.',
            sets: '4',
            reps: '6-10 each',
            tempo: '2-1-1-0',
            rest: '120s',
            media: ph('calisthenics', 'Ring Dips & Strict Pull-Ups — ring mastery'),
            steps: [
              'On Pull-Ups, initiate with scapular depression and pull chin cleanly above bar.',
              'On Ring Dips, stabilize rings close to ribs, lower shoulder below elbow, then press up and turn rings out.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Pectoralis Major', 'Triceps'],
            secondaryMuscles: ['Biceps', 'Deltoids', 'Core'],
            mistakes: [
              'Rings flaring wide away from hips during dip ascent.',
            ],
            regression: 'Parallel Bar Dips & Banded Pull-Ups',
            progression: 'Weighted Pull-Ups & Deep Ring Bulgarian Dips',
          },
          {
            id: 'cal-int-corelegs',
            name: 'Hollow Body Hold & Bulgarian Split Squats',
            cue: 'Keep lower ribs anchored down and knees tracking smoothly.',
            sets: '3',
            reps: '30-40s / 10 per leg',
            tempo: 'Controlled',
            rest: '75s',
            media: ph('calisthenics', 'Hollow Body & Split Squat — base conditioning'),
            steps: [
              'Extend arms overhead in Hollow Hold while gluing lower lumbar spine to mat.',
              'Follow with slow 3-second eccentric Bulgarian Split Squats on each leg.',
            ],
            primaryMuscles: ['Core', 'Quadriceps', 'Glutes'],
            secondaryMuscles: ['Hip Flexors', 'Adductors'],
            mistakes: [
              'Allowing ribcage to flare up when extending arms overhead.',
            ],
            regression: 'Arms at sides Hollow Hold',
            progression: 'Hollow Body Rocks & Weighted Split Squats',
          },
        ],
      },
      Advanced: {
        summary: 'Straddle planche/one-leg lever work, muscle-ups, and archer/ring push-ups.',
        exercises: [
          {
            id: 'cal-adv-planchelever',
            name: 'Skill: Adv. Tuck -> Straddle Planche & One-Leg Lever',
            cue: 'Protract hard with locked elbows; keep hips level with shoulders.',
            sets: '5',
            reps: '10-15s each',
            tempo: 'Static hold',
            rest: '120s',
            media: ph('calisthenics', 'Straddle Planche & One-Leg Lever — elite statics'),
            steps: [
              'Open hips from Tuck into Advanced Tuck or Straddle Planche with flat back and locked elbows.',
              'Extend one leg straight out from Tuck Front Lever keeping torso horizontal.',
              'Maintain strict 10-15s clean holds; stop set immediately if elbows bend.',
            ],
            primaryMuscles: ['Anterior Deltoids', 'Latissimus Dorsi', 'Core'],
            secondaryMuscles: ['Serratus Anterior', 'Biceps', 'Glutes'],
            mistakes: [
              'Hips dropping or piking up to reduce lever arm.',
            ],
            regression: 'Tuck Planche & Tuck Front Lever',
            progression: 'Full Planche & Full Front Lever',
          },
          {
            id: 'cal-adv-hsmu',
            name: 'Skill: Freestanding Handstand & Bar/Ring Muscle-Up',
            cue: 'Pull explosively to sternum then fast false-grip transition over bar/rings.',
            sets: '5 / 4',
            reps: '15-25s / 2-5 reps',
            tempo: 'Controlled / Explosive',
            rest: '120s',
            media: ph('calisthenics', 'Freestanding Handstand & Muscle-Up — mastery'),
            steps: [
              'Kick lightly to freestanding handstand; balance via subtle finger/palm pressure.',
              'On Ring/Bar Muscle-Ups, pull explosively high to chest/ribs, roll shoulders rapidly forward into dip bottom, and press out.',
            ],
            primaryMuscles: ['Deltoids', 'Latissimus Dorsi', 'Triceps'],
            secondaryMuscles: ['Pectorals', 'Forearms', 'Core'],
            mistakes: [
              'Chicken-winging one elbow over the bar before the other.',
            ],
            regression: 'Wall Heel-Pull Handstands & Banded Ring Muscle-Up Transitions',
            progression: 'Strict Slow False-Grip Muscle-Up & Handstand Push-Ups',
          },
          {
            id: 'cal-adv-pushup',
            name: 'Push-Up Ladder: Archer, Pseudo Planche & Ring',
            cue: 'Rigid plank line, elbows ~45 deg, full ROM, protract scapulae at top.',
            sets: '4',
            reps: '8-12 (4-6 One-Arm Prog.)',
            tempo: '2-1-1-0',
            rest: '120s',
            media: ph('calisthenics', 'Archer, Pseudo Planche & Ring Push-Ups'),
            steps: [
              'Choose Archer (straight assisting arm), Pseudo Planche (fingers turned out, shoulders past wrists), or Ring Push-Ups.',
              'Keep plank rigid and elbows tracking ~45 degrees down to full bottom stretch.',
              'Protract scapulae forcefully at top; turn rings out at lockout on ring sets.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Anterior Deltoids', 'Triceps'],
            secondaryMuscles: ['Serratus Anterior', 'Core', 'Biceps Tendon'],
            mistakes: [
              'Bending the straight assisting arm during Archer Push-Ups.',
            ],
            regression: 'Decline & Diamond Push-Ups',
            progression: 'Full Unassisted One-Arm Push-Up',
          },
          {
            id: 'cal-adv-clap',
            name: 'Explosive / Clap Push-Up (Power Variation)',
            cue: 'Generate maximal drive from floor; absorb landing softly into plank.',
            sets: '3',
            reps: '5-8',
            tempo: 'X-0-1-0',
            rest: '90s',
            media: ph('calisthenics', 'Explosive Clap Push-Up — upper-body power'),
            steps: [
              'Descend cleanly into standard bottom position, then drive through floor explosively.',
              'Clap crisply under chest and land with soft, spring-loaded elbows.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Core'],
            mistakes: [
              'Piking hips high to gain airtime.',
            ],
            regression: 'Plyometric Box Push-Up',
            progression: 'Chest-Tap or Superman Push-Up',
          },
          {
            id: 'cal-adv-pullring',
            name: 'Weighted Pull-Ups & Deep Ring Dips',
            cue: 'Pause 1s in full bottom stretch on rings; control every inch.',
            sets: '4',
            reps: '5-8 each',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('calisthenics', 'Weighted Pull-Ups & Deep Ring Dips'),
            steps: [
              'Perform heavy Pull-Ups pulling chest toward bar with 3-second eccentric.',
              'On Ring Dips, sink deep until biceps meet rings, pause 1s, then press to full ring turn-out.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Pectoralis Major', 'Triceps'],
            secondaryMuscles: ['Biceps', 'Deltoids', 'Core'],
            mistakes: [
              'Cutting bottom stretch short on heavy sets.',
            ],
            regression: 'Bodyweight Pull-Ups & Parallel Dips',
            progression: 'Higher load or Ring Bulgarian Dips',
          },
          {
            id: 'cal-adv-corelegs',
            name: 'Hollow Rock / Dragon Flag & Weighted Split Squat',
            cue: 'Brace entire anterior chain as one rigid lever.',
            sets: '3',
            reps: '30s / 8 per leg',
            tempo: 'Controlled',
            rest: '90s',
            media: ph('calisthenics', 'Dragon Flag & Weighted Split Squat'),
            steps: [
              'Hold bench behind head and lower rigid body slowly from vertical without bending hips.',
              'Follow with heavy single-leg Bulgarian Split Squats.',
            ],
            primaryMuscles: ['Rectus Abdominis', 'Quadriceps', 'Glutes'],
            secondaryMuscles: ['Latissimus Dorsi', 'Hip Flexors'],
            mistakes: [
              'Folding at the hips instead of moving from the shoulders.',
            ],
            regression: 'Tucked Dragon Flag Negatives',
            progression: 'Full Slow Straddle / Straight Dragon Flag Reps',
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
    formatNote:
      'Cue: Gentle pelvic-floor lift + transverse abdominis wrap ("zip up" low belly) with neutral pelvis.',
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
            id: 'pil-beg-hundred',
            name: 'The Hundred (Tabletop Knees)',
            cue: 'Keep ribs knitted down and low back neutral; pump vigorously from shoulders.',
            sets: '1',
            reps: '100 pumps (10 x 5 in/5 out)',
            tempo: 'Percussive breath',
            rest: '30s',
            media: ph('pilates', 'The Hundred — breath & deep core endurance'),
            steps: [
              'Lie supine with knees stacked over hips in tabletop (90/90) and neutral pelvis.',
              'Curl head and upper shoulder tips off mat, arms hovering beside hips.',
              'Pump arms crisply while inhaling 5 counts and exhaling 5 counts for 10 full cycles.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Rectus Abdominis'],
            secondaryMuscles: ['Neck Flexors', 'Shoulders'],
            mistakes: [
              'Tucking chin tightly into chest or letting belly dome upward.',
            ],
            regression: 'Keep head down on a folded towel with feet flat',
            progression: 'Extend legs to 45 degrees',
          },
          {
            id: 'pil-beg-rollup',
            name: 'Half Roll-Back -> Roll-Up Prep',
            cue: 'Articulate vertebra by vertebra; keep pelvic floor engaged without hip gripping.',
            sets: '2',
            reps: '6-8 slow reps',
            tempo: '4-1-4-0',
            rest: '30s',
            media: ph('pilates', 'Half Roll-Back — spinal articulation'),
            steps: [
              'Sit tall with knees bent, feet flat, arms reaching softly forward.',
              'Exhale, draw pelvic floor upward, and curl tailbone back halfway down to mat.',
              'Inhale pause, exhale scoop belly deeper to roll smoothly upright.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Spinal Flexors'],
            secondaryMuscles: ['Pelvic Floor', 'Hip Flexors'],
            mistakes: [
              'Pulling upward with shoulders/neck instead of abdominal scoop.',
            ],
            regression: 'Lightly hold backs of thighs for assistance',
            progression: 'Full Straight-Leg Roll-Up',
          },
          {
            id: 'pil-beg-circles',
            name: 'Single-Leg Circles (Bent Support Leg)',
            cue: 'Anchor opposite hip bone steady to mat; draw small controlled circles.',
            sets: '1',
            reps: '6 each way / leg',
            tempo: 'Smooth controlled',
            rest: '20s',
            media: ph('pilates', 'Single-Leg Circles — pelvic stability'),
            steps: [
              'Keep one foot planted flat to stabilize neutral pelvis; extend working leg toward ceiling.',
              'Trace small dinner-plate circles across centerline, down, and around without rocking hips.',
            ],
            primaryMuscles: ['Hip Flexors', 'Pelvic Stabilizers'],
            secondaryMuscles: ['Transverse Abdominis', 'Adductors'],
            mistakes: [
              'Opposite buttock lifting off mat as leg circles wide.',
            ],
            regression: 'Bend working knee slightly to ease hamstring tension',
            progression: 'Full straight support leg on mat',
          },
          {
            id: 'pil-beg-stretchswan',
            name: 'Single-Leg Stretch & Swan Prep',
            cue: 'Slide shoulder blades down back in Swan; lengthen crown rather than crunching neck.',
            sets: '1 / 3',
            reps: '8 pairs / 6 Swan',
            tempo: 'Controlled',
            rest: '30s',
            media: ph('pilates', 'Single-Leg Stretch & Swan Prep'),
            steps: [
              'Curl upper chest off mat, draw one knee in while extending opposite leg softly.',
              'Flip onto belly for Swan Prep: engage transverse abdominis off mat and lift chest cleanly.',
            ],
            primaryMuscles: ['Core', 'Thoracic Extensors'],
            secondaryMuscles: ['Glutes', 'Hip Flexors'],
            mistakes: [
              'Pushing heavily into hands to force lumbar extension in Swan.',
            ],
            regression: 'Keep chest resting low in Single-Leg Stretch',
            progression: 'Add Criss-Cross oblique rotation',
          },
          {
            id: 'pil-beg-sidelying',
            name: 'Side-Lying Series (Clamshells & Leg Lifts)',
            cue: 'Lift bottom waist slightly off mat to hold neutral spinal alignment.',
            sets: '1',
            reps: '10-12 / side',
            tempo: '2-1-2-0',
            rest: '20s',
            media: ph('pilates', 'Side-Lying Series — lateral hip & core'),
            steps: [
              'Lie cleanly on one side with ribs stacked, creating a tiny "mouse house" gap under lower waist.',
              'Perform controlled Clamshells and straight Leg Lifts without rolling top hip backward.',
            ],
            primaryMuscles: ['Gluteus Medius', 'Obliques'],
            secondaryMuscles: ['Transverse Abdominis', 'Adductors'],
            mistakes: [
              'Rolling top hip backward to lift the leg higher.',
            ],
            regression: 'Keep both knees bent throughout',
            progression: 'Long-lever Side-Lying Leg Circles + Plank to Pike',
          },
        ],
      },
      Intermediate: {
        summary: 'Full classical mat sequence integrating Criss-Cross and Plank to Pike.',
        exercises: [
          {
            id: 'pil-int-hundred',
            name: 'The Hundred (45-deg Legs)',
            cue: 'Draw transverse abdominis inward so lower belly never domes.',
            sets: '1',
            reps: '100 pumps (5 in / 5 out)',
            tempo: 'Percussive breath',
            rest: '30s',
            media: ph('pilates', 'The Hundred — 45-degree leg extension'),
            steps: [
              'Zip inner thighs together and extend legs out to 45 degrees keeping lower back anchored.',
              'Pump arms strongly for 10 full 10-count breath cycles.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Rectus Abdominis'],
            secondaryMuscles: ['Hip Flexors', 'Adductors'],
            mistakes: [
              'Dropping legs lower than abdominal brace can support.',
            ],
            regression: 'Return knees to tabletop',
            progression: 'Low-hover legs (15-20 degrees)',
          },
          {
            id: 'pil-int-rollup',
            name: 'Full Roll-Up',
            cue: 'Exhale through sticking point; keep heels anchored gently into mat.',
            sets: '2',
            reps: '8',
            tempo: '4-1-4-0',
            rest: '30s',
            media: ph('pilates', 'Full Roll-Up — segmental spinal control'),
            steps: [
              'Lie flat with legs together and arms reaching toward ceiling.',
              'Inhale lift head and shoulders; exhale scoop transverse abdominis to peel vertebra by vertebra over legs.',
              'Roll back down smoothly keeping heels grounded.',
            ],
            primaryMuscles: ['Rectus Abdominis', 'Transverse Abdominis'],
            secondaryMuscles: ['Spinal Flexors', 'Pelvic Floor'],
            mistakes: [
              'Swinging arms wildly to jerk past the mid-back sticking point.',
            ],
            regression: 'Half Roll-Back or light resistance band around feet',
            progression: '5-second slow eccentric Roll-Down',
          },
          {
            id: 'pil-int-circlesstretch',
            name: 'Single-Leg Circles & Single-Leg Stretch',
            cue: 'Maintain steady pelvis like a level spirit bubble on every sweep.',
            sets: '1',
            reps: '8 circles/side · 10 pairs',
            tempo: 'Controlled',
            rest: '20s',
            media: ph('pilates', 'Circles & Single-Leg Stretch — pelvic control'),
            steps: [
              'Extend bottom leg flat onto mat during Single-Leg Circles keeping hips completely quiet.',
              'Transition directly into 10 crisp pairs of Single-Leg Stretch.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Hip Flexors'],
            secondaryMuscles: ['Pelvic Floor', 'Quadriceps'],
            mistakes: [
              'Bouncing torso up and down during leg switches.',
            ],
            regression: 'Bent support leg on circles',
            progression: 'Continuous Single-Leg Stretch -> Criss-Cross combo',
          },
          {
            id: 'pil-int-crissswan',
            name: 'Criss-Cross & Swan Prep',
            cue: 'Rotate armpit toward opposite knee in Criss-Cross; avoid pulling on neck.',
            sets: '1 / 3',
            reps: '10 slow pairs / 8 Swan',
            tempo: '2-1-2-0',
            rest: '30s',
            media: ph('pilates', 'Criss-Cross & Swan — rotational & posterior balance'),
            steps: [
              'Keep elbows wide in Criss-Cross and twist ribcage cleanly while pausing 1s at peak twist.',
              'Balance abdominal flexion with 3 sets of Swan Prep keeping pelvic floor lifted.',
            ],
            primaryMuscles: ['Obliques', 'Thoracic Extensors'],
            secondaryMuscles: ['Transverse Abdominis', 'Glutes'],
            mistakes: [
              'Yanking elbows inward across the face in Criss-Cross.',
            ],
            regression: 'Keep extended leg higher toward ceiling',
            progression: '12-pair continuous combo + Swan Dive Prep',
          },
          {
            id: 'pil-int-pike',
            name: 'Side-Lying Series & Plank to Pike',
            cue: 'Draw deep core upward to float hips into Pike, then glide back to long plank.',
            sets: '1 / 3',
            reps: '12/side · 8 Pikes',
            tempo: '3-1-3-0',
            rest: '45s',
            media: ph('pilates', 'Plank to Pike — full-body core integration'),
            steps: [
              'Perform Side-Lying Leg Lifts/Circles keeping neutral waist gap.',
              'Set a crisp forearm or straight-arm plank, exhale scoop lower belly upward into Pike, then glide long.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Serratus Anterior', 'Gluteus Medius'],
            secondaryMuscles: ['Shoulders', 'Hamstrings'],
            mistakes: [
              'Letting lower back sag below neutral when returning to Plank.',
            ],
            regression: 'Hold steady Forearm Plank (3 x 30s)',
            progression: '3 x 12 slow Pikes with 2s peak pause',
          },
        ],
      },
      Advanced: {
        summary: 'Continuous flow transitions, lower leg angles, and sustained tempo control.',
        exercises: [
          {
            id: 'pil-adv-hundred',
            name: 'The Hundred (Low Hover)',
            cue: 'Hold neutral pelvis and transverse brace even as legs hover low.',
            sets: '1',
            reps: '100 pumps continuous',
            tempo: 'Percussive breath',
            rest: '15s',
            media: ph('pilates', 'The Hundred Low Hover — maximal lever'),
            steps: [
              'Zip heels together and lower legs toward 15-20 degrees without lifting lumbar spine.',
              'Pump powerfully for 100 breaths maintaining deep pelvic-floor and transverse wrap.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Rectus Abdominis'],
            secondaryMuscles: ['Hip Flexors', 'Adductors'],
            mistakes: [
              'Letting lumbar spine arch off the mat when lowering legs.',
            ],
            regression: 'Raise legs to 45 degrees',
            progression: 'Add light Pilates ring squeeze between ankles',
          },
          {
            id: 'pil-adv-rollup',
            name: 'Slow-Descent Roll-Up',
            cue: 'Peel spine off and lay down one segment at a time with zero momentum.',
            sets: '3',
            reps: '6',
            tempo: '5-1-5-0',
            rest: '20s',
            media: ph('pilates', 'Slow-Descent Roll-Up — deep eccentric spine control'),
            steps: [
              'Articulate upward smoothly without arm swing.',
              'Count 5 full seconds laying each vertebra individually back onto the mat.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Rectus Abdominis'],
            secondaryMuscles: ['Pelvic Floor', 'Spinal Mobilizers'],
            mistakes: [
              'Dropping through the lumbar curve too quickly.',
            ],
            regression: 'Standard 4-second Roll-Up',
            progression: 'Hold light dowel or ring overhead throughout',
          },
          {
            id: 'pil-adv-combo',
            name: 'Single-Leg Stretch -> Criss-Cross Combo',
            cue: 'Keep shoulder tips lifted off mat and pelvic floor engaged throughout.',
            sets: '1',
            reps: '12 pairs each continuous',
            tempo: 'Controlled',
            rest: '30s',
            media: ph('pilates', 'Stretch-to-Criss-Cross — continuous core endurance'),
            steps: [
              'Complete 12 crisp pairs of Single-Leg Stretch directly into 12 slow pairs of Criss-Cross without resting head.',
              'Hold steady pelvic-floor lift and neutral pelvis under fatigue.',
            ],
            primaryMuscles: ['Obliques', 'Transverse Abdominis'],
            secondaryMuscles: ['Rectus Abdominis', 'Hip Flexors'],
            mistakes: [
              'Rushing Criss-Cross tempo when fatigued.',
            ],
            regression: 'Rest head for 10 seconds between movements',
            progression: 'Slow 3-count pause on every Criss-Cross twist',
          },
          {
            id: 'pil-adv-swandive',
            name: 'Full Single-Leg Circles & Swan Dive Prep',
            cue: 'Keep ribcage and pelvis unified through extension.',
            sets: '1 / 3',
            reps: '8/dir · 8 Swan',
            tempo: 'Fluid control',
            rest: '30s',
            media: ph('pilates', 'Full Circles & Swan Dive Prep'),
            steps: [
              'Sweep full-amplitude Leg Circles keeping opposite leg glued flat to mat.',
              'Follow with Swan Dive Prep lifting chest cleanly while sustaining low-belly support.',
            ],
            primaryMuscles: ['Thoracic Extensors', 'Glutes', 'Hip Flexors'],
            secondaryMuscles: ['Core', 'Shoulders'],
            mistakes: [
              'Dumping weight into lower back instead of lengthening forward.',
            ],
            regression: 'Standard Swan Prep',
            progression: 'Full Rocking Swan Dive',
          },
          {
            id: 'pil-adv-pike',
            name: 'Side-Lying Leg Circles & Slow Plank to Pike',
            cue: 'Pause 2s at peak Pike; return slowly without dropping lumbar spine.',
            sets: '1 / 3',
            reps: '12/side · 12 Pikes',
            tempo: '3-2-3-0',
            rest: '40s',
            media: ph('pilates', 'Slow Plank to Pike — peak control'),
            steps: [
              'Perform smooth Side-Lying Leg Circles keeping waist lifted off mat.',
              'Glide into Plank to Pike with a crisp 2-second hold at peak Pike height.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Gluteus Medius', 'Shoulders'],
            secondaryMuscles: ['Serratus Anterior', 'Hamstrings'],
            mistakes: [
              'Letting pelvis dip below neutral plank line on return.',
            ],
            regression: '8 Pikes with 0s pause',
            progression: 'Single-Leg Plank to Pike',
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
    formatNote:
      'Protocols: 30:30 (1:1), 40:20 (2:1), or Tabata 20:10 x 8 · Always include 5-min warm-up & 5-min cool-down.',
    safetyNote:
      'Safety: Keep breathing rhythmic, scale push-ups as needed, and stop immediately if dizzy, lightheaded, or experiencing chest pain.',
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
            id: 'hiit-beg-march',
            name: 'Marching High Knees (30:30)',
            cue: 'Drive knee above hip at brisk cadence with soft, quiet footfalls.',
            sets: '4 rounds',
            reps: '30s on',
            tempo: 'Brisk rhythmic',
            rest: '30s',
            media: ph('hiit', 'Marching High Knees — low-impact interval'),
            steps: [
              'Stand tall with core engaged and pump opposite arm with each knee drive.',
              'Drive knees up to hip height briskly without jumping or slamming feet.',
              'Keep breathing steadily for 30s, then recover 30s with calm nasal breaths.',
            ],
            primaryMuscles: ['Hip Flexors', 'Cardiovascular System'],
            secondaryMuscles: ['Calves', 'Core'],
            mistakes: [
              'Leaning torso backward to lift knees higher.',
              'Holding breath during brisk cadence.',
            ],
            regression: 'Lower knee height at moderate tempo',
            progression: '40:20 High-Cadence March or Bike Intervals',
          },
          {
            id: 'hiit-beg-lunge',
            name: 'Step-Back Lunges & Squat to Reach (30:30)',
            cue: 'Step back quietly; reach arms tall as hips extend on squats.',
            sets: '4 rounds',
            reps: '30s on',
            tempo: 'Steady 1-0-1-0',
            rest: '30s',
            media: ph('hiit', 'Step-Back Lunges & Squat to Reach'),
            steps: [
              'Alternate stepping one foot quietly back into a controlled lunge and driving back upright.',
              'On Squat to Reach rounds, sit hips back cleanly then extend tall reaching arms overhead.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
            secondaryMuscles: ['Shoulders', 'Core'],
            mistakes: [
              'Front knee collapsing inward on step-back lunges.',
            ],
            regression: 'Shallow lunge depth with fingertip wall balance',
            progression: '40:20 Continuous Alternating Lunge-to-Squat',
          },
          {
            id: 'hiit-beg-push',
            name: 'Push-Up Intervals (Incline or Knee Option)',
            cue: 'Pick incline or knee scaling to maintain clean plank and steady tempo.',
            sets: '4 rounds',
            reps: '30s on (8-12 reps)',
            tempo: 'Controlled',
            rest: '30s',
            media: ph('hiit', 'Scaled Push-Up Intervals — 30:30 conditioning'),
            steps: [
              'Choose incline (bench) or knee scaling so you can keep moving cleanly for 30s.',
              'Keep plank rigid, lower chest cleanly with elbows at ~45 degrees, and press steadily.',
              'Pause in high plank or shake out arms during the 30s rest.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Core'],
            mistakes: [
              'Sagging hips when tired instead of stepping up to an incline.',
            ],
            regression: 'High Incline Push-Up Intervals',
            progression: 'Standard Push-Up Intervals + Plank-to-Push-Up',
          },
          {
            id: 'hiit-beg-box',
            name: 'Shadow Boxing & Slow Mountain Climbers (30:30)',
            cue: 'Pivot rear foot on crosses; keep hips level during slow climbers.',
            sets: '4 rounds',
            reps: '30s on',
            tempo: 'Crisp / Slow climbers',
            rest: '30s',
            media: ph('hiit', 'Shadow Boxing & Slow Climbers — zero impact'),
            steps: [
              'Throw light, crisp jab-cross punches while staying light on your balls of feet (no jumping).',
              'On climber rounds, hold a solid plank and draw knees slowly toward chest without hip bounce.',
            ],
            primaryMuscles: ['Core', 'Shoulders', 'Cardiovascular System'],
            secondaryMuscles: ['Obliques', 'Upper Back'],
            mistakes: [
              'Dropping hands away from guard during shadow boxing.',
              'Bouncing hips high in mountain climbers.',
            ],
            regression: 'Hands elevated on bench for Slow Mountain Climbers',
            progression: 'Tabata 20:10 x 8 Boxing + Climber Block',
          },
        ],
      },
      Intermediate: {
        summary: '40s work : 20s rest blocks mixing erg sprints and plank-to-push-up transitions.',
        warmup: '5 min: brisk bike/march, world’s greatest stretch, scapular push-ups.',
        cooldown: '5 min: easy spin/walk, child’s pose, box breathing (4-4-4-4).',
        exercises: [
          {
            id: 'hiit-int-erg',
            name: 'Bike or Rower Sprints (40:20)',
            cue: 'Hold smooth high cadence without bouncing in saddle or rounding back.',
            sets: '4 rounds',
            reps: '40s hard',
            tempo: 'High output',
            rest: '20s easy spin',
            media: ph('hiit', 'Bike / Rower Intervals — 40:20 aerobic power'),
            steps: [
              'Adjust damper/resistance to moderate level where you can hold crisp turnover.',
              'Drive hard for 40s keeping shoulders relaxed and breathing rhythmic.',
              'Spin or paddle lightly for 20s active recovery between rounds.',
            ],
            primaryMuscles: ['Cardiovascular System', 'Quadriceps', 'Glutes'],
            secondaryMuscles: ['Hamstrings', 'Upper Back (Rower)'],
            mistakes: [
              'Rounding lower back at the rower catch.',
            ],
            regression: '30:30 moderate erg intervals',
            progression: '6 x 40:20 Maximal Repeats',
          },
          {
            id: 'hiit-int-push',
            name: 'Push-Up Intervals + Plank-to-Push-Up Transitions',
            cue: 'Alternate elbows/hands cleanly; drop to knees before form breaks.',
            sets: '4 rounds',
            reps: '30s on',
            tempo: 'Steady control',
            rest: '30s',
            media: ph('hiit', 'Push-Up & Plank-to-Push-Up Transitions'),
            steps: [
              'Complete clean standard (or incline/knee scaled) push-ups for the first 15s.',
              'Transition into Plank-to-Push-Ups (forearm plank up to high plank, alternating lead arm) for remaining 15s.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps', 'Core'],
            secondaryMuscles: ['Anterior Deltoids', 'Serratus Anterior'],
            mistakes: [
              'Swinging hips side-to-side violently during forearm-to-hand transitions.',
            ],
            regression: 'Knee Plank-to-Push-Up + Incline Push-Up',
            progression: 'Tabata 20:10 x 8 Density Block',
          },
          {
            id: 'hiit-int-legs',
            name: 'Step-Back Lunges -> Squat to Reach (40:20)',
            cue: 'Keep chest proud and exhale forcefully on each drive up.',
            sets: '4 rounds',
            reps: '40s on',
            tempo: 'Brisk steady',
            rest: '20s',
            media: ph('hiit', 'Lunge & Squat Reach — 40:20 lower conditioning'),
            steps: [
              'Flow directly from alternating Step-Back Lunges into Squat to Reach without pausing.',
              'Keep weight evenly balanced over mid-foot with quiet, controlled foot placement.',
            ],
            primaryMuscles: ['Quadriceps', 'Glutes'],
            secondaryMuscles: ['Shoulders', 'Core'],
            mistakes: [
              'Cutting squat depth short as breathing rate climbs.',
            ],
            regression: '30:30 work:rest ratio',
            progression: 'Increase Squat-to-Reach pace while maintaining full depth',
          },
          {
            id: 'hiit-int-tabata',
            name: 'Shadow Boxing & Slow Climbers (Tabata 20:10 x 8)',
            cue: 'Snap punches crisply for 4 rounds, then crisp climber knee drives for 4.',
            sets: '8 rounds',
            reps: '20s on',
            tempo: 'Tabata 20:10',
            rest: '10s',
            media: ph('hiit', 'Tabata 20:10 x 8 — Boxing & Slow Climbers'),
            steps: [
              'Alternate 20s crisp shadow boxing combinations and 20s controlled mountain climbers across 8 rounds.',
              'Use the brief 10s break strictly to reset posture and exhale deeply.',
            ],
            primaryMuscles: ['Cardiovascular System', 'Core', 'Shoulders'],
            secondaryMuscles: ['Obliques', 'Hip Flexors'],
            mistakes: [
              'Slouching forward when tired during 10s breaks.',
            ],
            regression: '30:30 pacing instead of Tabata',
            progression: 'Double Tabata Block',
          },
        ],
      },
      Advanced: {
        summary: 'High-output 40:20 & double Tabata 20:10 x 8 conditioning blocks.',
        warmup: '6 min: progressive bike/rower build, hip openers, 10 clean incline push-ups.',
        cooldown: '6 min: slow walk/spin until HR drops <110 bpm, supine twists, nasal breathing.',
        exercises: [
          {
            id: 'hiit-adv-erg',
            name: 'Bike / Rower Maximal Repeats (40:20)',
            cue: 'Maintain target watts across all 6 rounds; do not sprint round 1 too hard.',
            sets: '6 rounds',
            reps: '40s max sustainable',
            tempo: 'High wattage',
            rest: '20s',
            media: ph('hiit', 'Bike / Rower Repeats — 6 x 40:20'),
            steps: [
              'Hold steady near-threshold wattage across all 6 rounds without early burnout.',
              'Keep upper traps loose and breathe rhythmically through every stroke.',
            ],
            primaryMuscles: ['Cardiovascular System', 'Quadriceps', 'Posterior Chain'],
            secondaryMuscles: ['Core', 'Upper Back'],
            mistakes: [
              'Blowing up in round 1 and dropping 40% wattage by round 4.',
            ],
            regression: '4 rounds at 40:20',
            progression: 'Raise target average wattage by 5% next week',
          },
          {
            id: 'hiit-adv-push',
            name: 'Push-Up & Plank-to-Push-Up Density (Tabata 20:10)',
            cue: 'Zero hip sway on transitions; scale to incline if speed drops.',
            sets: '8 rounds',
            reps: '20s on',
            tempo: 'Tabata 20:10',
            rest: '10s',
            media: ph('hiit', 'Tabata Push-Up & Plank Transitions'),
            steps: [
              'Odd rounds (1,3,5,7): Crisp full-ROM push-ups (standard or scaled to keep pace).',
              'Even rounds (2,4,6,8): Alternating Plank-to-Push-Up transitions with braced abs.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps', 'Core'],
            secondaryMuscles: ['Shoulders', 'Serratus Anterior'],
            mistakes: [
              'Half-repping push-ups to chase rep count.',
            ],
            regression: 'Incline push-up scaling for rounds 5-8',
            progression: 'Keep standard floor push-ups clean through all 8 rounds',
          },
          {
            id: 'hiit-adv-legs',
            name: 'Squat to Reach + Brisk Step-Back Lunges (40:20)',
            cue: 'Quiet rhythmic landings; keep ribs stacked over pelvis.',
            sets: '4 rounds',
            reps: '40s on',
            tempo: 'Continuous',
            rest: '20s',
            media: ph('hiit', 'Continuous Squat & Lunge Conditioning'),
            steps: [
              'Perform 2 brisk Step-Back Lunges directly into 2 deep Squat-to-Reach reps continuously for 40s.',
              'Zero impact, full range of motion, steady nasal/mouth exhale on effort.',
            ],
            primaryMuscles: ['Quadriceps', 'Glutes'],
            secondaryMuscles: ['Core', 'Shoulders'],
            mistakes: [
              'Shortening lunge stride under high heart rate.',
            ],
            regression: '30:30 intervals',
            progression: 'Add light dumbbells at chest height',
          },
          {
            id: 'hiit-adv-tabata',
            name: 'Shadow Boxing & Controlled Climbers (Tabata 20:10)',
            cue: 'Exhale sharply with every strike; keep shoulders stacked over wrists.',
            sets: '8 rounds',
            reps: '20s on',
            tempo: 'Tabata 20:10',
            rest: '10s',
            media: ph('hiit', 'Advanced Tabata — Boxing & Climbers'),
            steps: [
              'Execute high-cadence 4-punch combinations for 20s, followed by 10s reset.',
              'Alternate with crisp, zero-bounce Mountain Climbers keeping shoulders stacked.',
            ],
            primaryMuscles: ['Core', 'Shoulders', 'Cardiovascular System'],
            secondaryMuscles: ['Obliques', 'Hip Flexors'],
            mistakes: [
              'Stopping breathing during fast punch flurries.',
            ],
            regression: '4 rounds instead of 8',
            progression: '1-minute active recovery walk straight into finisher',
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
    formatNote:
      'Rule: Move slowly through smooth, pain-free outer edges; never force sharp joint pinching.',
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
            id: 'mob-beg-cars',
            name: 'Full-Body CARs (Neck, Thoracic, Shoulder, Hip)',
            cue: 'Irradiate 30% body tension so only the target joint capsule moves.',
            sets: '1',
            reps: '3 circles/dir/joint',
            tempo: 'Slow 6-8s circle',
            rest: 'Continuous',
            media: ph('mobility', 'Full-Body CARs — daily joint capsule hygiene'),
            steps: [
              'Lock ribcage and pelvis still while slowly tracing maximum pain-free circles through neck and thoracic spine.',
              'Rotate one arm overhead through internal/external rotation without twisting torso (Shoulder CAR).',
              'On hands/knees or standing, trace wide hip flexion-abduction-extension circles (Hip CAR).',
            ],
            primaryMuscles: ['Joint Capsules (Cervical, Thoracic, Glenohumeral, Hip)'],
            secondaryMuscles: ['Rotator Cuff', 'Deep Hip Rotators'],
            mistakes: [
              'Rotating lower back to make the hip circle look bigger.',
              'Rushing circles quickly instead of exploring outer boundaries.',
            ],
            regression: 'Reduce circle size to avoid any pinching sensation',
            progression: 'Increase full-body irradiation tension to 50-70%',
          },
          {
            id: 'mob-beg-catwind',
            name: 'Cat-Cow & Thoracic Windmill',
            cue: 'Keep knees pinned together on Windmill; follow open hand with eyes.',
            sets: '1',
            reps: '8 Cat-Cow / 6 Windmill/side',
            tempo: 'Slow breath-led',
            rest: '15s',
            media: ph('mobility', 'Cat-Cow & Thoracic Windmill — mid-back rotation'),
            steps: [
              'Perform 8 slow Cat-Cow cycles articulating one vertebra at a time.',
              'Lie on side with top knee resting on a yoga block; sweep top arm across chest to open into Windmill.',
            ],
            primaryMuscles: ['Thoracic Spine', 'Pectorals'],
            secondaryMuscles: ['Lumbar Spine', 'Posterior Shoulder'],
            mistakes: [
              'Letting top knee lift off the block in Windmill (turns into low-back twist).',
            ],
            regression: 'Place higher cushion under top knee and head',
            progression: 'Add 3-second deep exhales at end rotation',
          },
          {
            id: 'mob-beg-wgs',
            name: 'World’s Greatest Stretch',
            cue: 'Drop forearm toward instep, then rotate chest smoothly toward ceiling.',
            sets: '1',
            reps: '5 slow / side',
            tempo: '2-2-2-0',
            rest: '20s',
            media: ph('mobility', 'World’s Greatest Stretch — hip & thoracic opener'),
            steps: [
              'Step right foot outside right hand in a long lunge (drop back knee down if needed).',
              'Lower right elbow softly toward inside of right ankle.',
              'Rotate chest toward right knee reaching fingertips straight up.',
            ],
            primaryMuscles: ['Hip Flexors', 'Thoracic Rotators', 'Adductors'],
            secondaryMuscles: ['Hamstrings', 'Shoulders'],
            mistakes: [
              'Letting front heel lift when dropping elbow toward ankle.',
            ],
            regression: 'Keep back knee resting gently on mat',
            progression: 'Back knee lifted + straighten front leg for hamstring sweep',
          },
          {
            id: 'mob-beg-anklesquat',
            name: 'Wall Ankle Rocks & Deep Squat Hold',
            cue: 'Drive knee directly over toes while keeping heel glued to floor.',
            sets: '2',
            reps: '12 rocks/side · 45s hold',
            tempo: 'Controlled',
            rest: '30s',
            media: ph('mobility', 'Wall Ankle Rocks & Deep Squat Hold'),
            steps: [
              'Face a wall with toes 3-4 inches away and rock knee cleanly to tap wall while keeping heel glued down.',
              'Sit into a Deep Squat Hold (elevate heels on plates/towel if tight) and gently pry knees wide.',
            ],
            primaryMuscles: ['Soleus', 'Ankle Dorsiflexors', 'Hips'],
            secondaryMuscles: ['Thoracic Spine', 'Adductors'],
            mistakes: [
              'Collapsing arch inward when rocking ankle forward.',
            ],
            regression: 'Elevate heels on a folded mat during Deep Squat Hold',
            progression: 'Flat-foot 90s Deep Squat Hold with Thoracic Reach',
          },
          {
            id: 'mob-beg-9090couch',
            name: '90/90 Hip Switches & Couch Stretch',
            cue: 'Squeeze rear glute gently in Couch Stretch instead of arching low back.',
            sets: '1',
            reps: '8 switches · 45s/side',
            tempo: 'Slow control',
            rest: '20s',
            media: ph('mobility', '90/90 Hip Switches & Couch Stretch'),
            steps: [
              'Sit with both legs bent at 90 degrees; use fingertips behind hips for support and rotate knees cleanly side to side.',
              'Set rear shin near wall for Couch Stretch, tuck pelvis softly, and breathe calmly.',
            ],
            primaryMuscles: ['Hip Rotators', 'Rectus Femoris', 'Psoas'],
            secondaryMuscles: ['Glutes', 'Core'],
            mistakes: [
              'Arching lower back excessively in Couch Stretch.',
            ],
            regression: 'Slide rear knee further away from wall',
            progression: 'Hands-free 90/90 switches + vertical torso Couch Stretch',
          },
        ],
      },
      Intermediate: {
        summary: 'Unassisted 90/90 transitions, deeper ankle/hip holds, and intro PAILs.',
        exercises: [
          {
            id: 'mob-int-cars',
            name: 'High-Tension CARs (50% Irradiation)',
            cue: 'Paint the largest pain-free circle possible without torso compensation.',
            sets: '1',
            reps: '4 circles/dir/joint',
            tempo: 'Slow 8s circle',
            rest: 'Continuous',
            media: ph('mobility', 'High-Tension CARs — active joint control'),
            steps: [
              'Create steady 50% core and fist tension to lock down surrounding joints.',
              'Trace deliberate, slow end-range circles across neck, thoracic spine, shoulders, and hips.',
            ],
            primaryMuscles: ['Joint Capsules', 'Rotator Cuff', 'Hip Rotators'],
            secondaryMuscles: ['Core', 'Scapular Stabilizers'],
            mistakes: [
              'Moving fast through stiff spots instead of slowing down.',
            ],
            regression: '30% tension beginner CARs',
            progression: '70% tension full-effort CARs',
          },
          {
            id: 'mob-int-9090wgs',
            name: 'Hands-Free 90/90 Switches & World’s Greatest Stretch',
            cue: 'Open trail knee first before rotating lead leg across.',
            sets: '1',
            reps: '10 switches · 6/side',
            tempo: '3s end-range pause',
            rest: '20s',
            media: ph('mobility', 'Hands-Free 90/90 & World’s Greatest Stretch'),
            steps: [
              'Sit upright without hands on floor; peel trail knee open as wide as possible before switching sides.',
              'Pair with World’s Greatest Stretch pausing 3 full seconds in both elbow-drop and rotation.',
            ],
            primaryMuscles: ['Internal/External Hip Rotators', 'Thoracic Spine'],
            secondaryMuscles: ['Adductors', 'Core'],
            mistakes: [
              'Collapsing chest forward onto thighs during hands-free switches.',
            ],
            regression: 'Light fingertip support behind hips',
            progression: '90/90 Hip PAILs & RAILs isometric loading',
          },
          {
            id: 'mob-int-catwind',
            name: 'Cat-Cow + Thoracic Windmill',
            cue: 'Exhale deeply at end rotation to soften ribcage toward floor.',
            sets: '1',
            reps: '10 cycles / 8/side',
            tempo: '3s end-range breath',
            rest: '15s',
            media: ph('mobility', 'Thoracic Articulation — Cat-Cow & Windmill'),
            steps: [
              'Flow through 10 segmental Cat-Cow waves initiating from tailbone.',
              'Hold 3-second breath pauses at end range of each Thoracic Windmill.',
            ],
            primaryMuscles: ['Thoracic Spine', 'Pectoralis Minor'],
            secondaryMuscles: ['Intercostals', 'Shoulders'],
            mistakes: [
              'Rotating purely from the shoulder joint while mid-back stays stiff.',
            ],
            regression: '6 reps per side',
            progression: 'Active Seated Thoracic Rotations with dowel',
          },
          {
            id: 'mob-int-squatankle',
            name: 'Flat-Foot Deep Squat Hold & Wall Ankle Rocks',
            cue: 'Keep chest tall and actively pry knees wide with elbows.',
            sets: '2',
            reps: '60-90s hold · 15 rocks',
            tempo: 'Controlled',
            rest: '30s',
            media: ph('mobility', 'Flat-Foot Deep Squat & Ankle Dorsiflexion'),
            steps: [
              'Perform 15 controlled Wall Ankle Rocks pushing toes farther from wall.',
              'Hold flat-foot Deep Squat for 60-90s lifting chest tall and rotating gently side to side.',
            ],
            primaryMuscles: ['Ankles', 'Hips', 'Thoracic Extensors'],
            secondaryMuscles: ['Calves', 'Adductors'],
            mistakes: [
              'Letting upper back round heavily in bottom squat.',
            ],
            regression: '45s hold with slight heel wedge',
            progression: '90s Squat with Overhead Reach & Ankle PAILs/RAILs',
          },
          {
            id: 'mob-int-couch',
            name: 'Couch Stretch (Vertical Torso)',
            cue: 'Posteriorly tilt pelvis ("tuck tail") to target rectus femoris cleanly.',
            sets: '2',
            reps: '60s / side',
            tempo: 'Static breath',
            rest: '20s',
            media: ph('mobility', 'Vertical Couch Stretch — hip flexor opener'),
            steps: [
              'Tuck rear knee directly into wall/pad base and step front foot cleanly ahead.',
              'Squeeze rear glute and lift torso upright until front of hip opens smoothly.',
            ],
            primaryMuscles: ['Rectus Femoris', 'Iliopsoas'],
            secondaryMuscles: ['Core', 'Glutes'],
            mistakes: [
              'Flaring ribs forward to mimic an upright torso.',
            ],
            regression: 'Rest hands on front thigh or yoga blocks',
            progression: 'Couch Stretch PAILs & RAILs',
          },
        ],
      },
      Advanced: {
        summary: 'End-range PAILs/RAILs isometric loading to expand active usable range.',
        exercises: [
          {
            id: 'mob-adv-cars',
            name: 'Full-Tension CARs Sequence (70% Effort)',
            cue: 'Treat every CAR like a 70%-effort strength rep inside the joint capsule.',
            sets: '1',
            reps: '4 max-control circles',
            tempo: 'Slow 10s circle',
            rest: 'Continuous',
            media: ph('mobility', '70%-Tension CARs — end-range irradiation'),
            steps: [
              'Irradiate 70% full-body tension across core and non-moving limbs.',
              'Slowly sweep neck, thoracic spine, shoulders, and hips through exact outer limits.',
            ],
            primaryMuscles: ['Joint Capsules', 'Deep Rotators'],
            secondaryMuscles: ['Full-Body Isometric Tension'],
            mistakes: [
              'Holding breath completely (breathe shallowly behind braced core).',
            ],
            regression: '50% tension CARs',
            progression: 'Weighted Wrist/Ankle CARs',
          },
          {
            id: 'mob-adv-9090pails',
            name: '90/90 Hip PAILs & RAILs (Front & Back Hip)',
            cue: 'PAILs: drive front shin down into floor; RAILs: try lifting ankle into deeper flexion.',
            sets: '2 cycles',
            reps: '2m passive -> 15s P + 15s R',
            tempo: 'Isometric ramp',
            rest: '30s',
            media: ph('mobility', '90/90 Hip PAILs & RAILs — isometric end-range'),
            steps: [
              'Hinge flat-backed over front shin in 90/90 for 2 minutes to calm stretch reflex.',
              'PAILs: press front shin/ankle down into floor ramping 20% -> 50% -> 80% for 15s.',
              'RAILs: reverse tension and try pulling chest lower / lifting front ankle toward chest for 15s.',
            ],
            primaryMuscles: ['External/Internal Hip Rotators', 'Glute Medius'],
            secondaryMuscles: ['Core', 'Adductors'],
            mistakes: [
              'Skipping the 2-minute passive tissue prep before PAILs.',
            ],
            regression: 'Hands-free 90/90 Switches',
            progression: 'Higher isometric ramp + hover lift-offs from 90/90',
          },
          {
            id: 'mob-adv-couchpails',
            name: 'Couch Stretch PAILs & RAILs',
            cue: 'Ramp isometric effort safely 20% -> 50% -> 80% without lumbar extension.',
            sets: '2 cycles',
            reps: '90s passive -> 15s P + 15s R',
            tempo: 'Isometric ramp',
            rest: '30s',
            media: ph('mobility', 'Couch Stretch PAILs & RAILs — active quad/psoas'),
            steps: [
              'Hold vertical Couch Stretch passively for 90s keeping tailbone tucked.',
              'PAILs: press top of rear foot/toes firmly back into wall for 15s.',
              'RAILs: squeeze rear hamstring & glute to pull heel away from wall toward glute for 15s.',
            ],
            primaryMuscles: ['Rectus Femoris', 'Iliopsoas', 'Hamstrings'],
            secondaryMuscles: ['Gluteus Maximus', 'Core'],
            mistakes: [
              'Cramping hamstring violently instead of ramping tension smoothly.',
            ],
            regression: 'Standard 60s Vertical Couch Stretch',
            progression: 'Full upright wall-flush hip-flexor lift-offs',
          },
          {
            id: 'mob-adv-anklepails',
            name: 'Wall Ankle Rocks + Soleus PAILs/RAILs',
            cue: 'Keep heel planted firmly while loading end-range dorsiflexion.',
            sets: '2 cycles',
            reps: '15 rocks -> 12s P + 12s R',
            tempo: 'Isometric ramp',
            rest: '20s',
            media: ph('mobility', 'Ankle Dorsiflexion PAILs & RAILs'),
            steps: [
              'Load deep kneeling ankle dorsiflexion (knee past toes, heel down) for 60-90s.',
              'PAILs: press ball of foot like a gas pedal into floor for 12s.',
              'RAILs: try pulling toes upward toward shin to deepen ankle bend for 12s.',
            ],
            primaryMuscles: ['Soleus', 'Tibialis Anterior'],
            secondaryMuscles: ['Gastrocnemius', 'Foot Intrinsics'],
            mistakes: [
              'Heel peeling off floor during PAILs push.',
            ],
            regression: 'Wall Ankle Rocks only',
            progression: 'Loaded Goblet Pause Squat immediately after',
          },
          {
            id: 'mob-adv-squatwind',
            name: 'Deep Squat Hold + Thoracic Windmill & WGS',
            cue: 'Lift chest and rotate cleanly from mid-back in bottom squat position.',
            sets: '1',
            reps: '90s squat + 6/side',
            tempo: 'Controlled breath',
            rest: '—',
            media: ph('mobility', 'Active Deep Squat Thoracic Rotation'),
            steps: [
              'Drop into flat-foot Deep Squat, anchor left hand inside left ankle, and rotate right arm skyward.',
              'Alternate 6 slow rotations per side, then close with 3 World’s Greatest Stretch reps/side.',
            ],
            primaryMuscles: ['Thoracic Rotators', 'Hips', 'Ankles'],
            secondaryMuscles: ['Shoulders', 'Core'],
            mistakes: [
              'Letting knee collapse inward when rotating away from it.',
            ],
            regression: 'Sit on low yoga block in bottom squat',
            progression: '2-minute uninterrupted active squat flow',
          },
        ],
      },
    },
  },
];

export const WOMEN_VARIATION_DISCLAIMER =
  'Everyone is different. Adjust stance, range, and load to your body, and ask a qualified coach about injuries, pregnancy, or pelvic-floor concerns.';

function buildWomenVariation(
  ex: RawWorkoutExercise,
  trackId: string,
  level: TrackLevel
): WomenExecutionVariation | null {
  if (ex.womenVariation !== undefined) return ex.womenVariation;

  const id = ex.id.toLowerCase();
  const n = ex.name.toLowerCase();

  // Exercises with identical biomechanics across all athletes (no separate variation)
  if (
    id.includes('-bench') ||
    id.includes('-ohp') ||
    id === 'mb-beg-row' ||
    n.includes('cat-cow') ||
    n.includes('thoracic windmill') ||
    n.includes('90/90') ||
    n.includes('hollow rock') ||
    n.includes('hollow body') ||
    id === 'pil-int-pike' ||
    id === 'pil-adv-pike'
  ) {
    return null;
  }

  // 1) Goblet / Back Squat
  if (trackId === 'muscle-building' && id.includes('squat')) {
    return {
      summary:
        'A wider pelvis and Q-angle can increase inward knee-cave (valgus) tendency. Set stance slightly wider with a 15–30° toe-out to align hips cleanly.',
      steps: [
        'Take a shoulder-width or slightly wider stance and turn toes out 15–30 degrees.',
        'Screw your feet into the floor ("spread the floor") and push knees forward over your 2nd–3rd toe on descent.',
        'Lower until the hip crease clears cleanly below knee level, then drive upward strongly through the glutes.',
      ],
      cues: [
        'Toes out 15–30°',
        'Spread the floor',
        'Knees over 2nd–3rd toe',
        'Optional warm-up: light mini-band above knees',
      ],
      mistakes: [
        'Letting knees drift inward when initiating the ascent.',
        'Cutting depth high before the hip crease reaches below the knee.',
      ],
      regression: 'Light mini-band above knees + Box Squat to benchmark depth',
      progression: 'Add paused tempo at depth keeping knees aligned',
      notes:
        'Common tendency due to pelvic geometry, not a fixed rule — use the stance width and toe angle where your hips open smoothly.',
    };
  }

  // 2) Romanian Deadlift
  if (trackId === 'muscle-building' && id.includes('rdl')) {
    return {
      summary:
        'Same hip-hinge pattern with stronger focus on glute and hamstring tension and a hip-friendly stance width.',
      steps: [
        'Take a slightly wider hip-width stance if hips are wide so knees and torso travel cleanly.',
        'Hold a soft knee bend fixed while pushing hips backward until hamstrings and glutes hit peak tension at mid-shin.',
        'Drive hips forward to stand tall, finishing with a clean glute squeeze without leaning back.',
      ],
      cues: [
        'Slightly wider hip stance if needed',
        'Soft knees locked in angle',
        'Glute squeeze at lockout without hyperextending',
      ],
      mistakes: [
        'Over-arching the lower back or leaning backward past vertical at top.',
      ],
      regression: 'Reduced-ROM hip hinge to knee height',
      progression: 'Add 1–2s paused stretch near mid-shin',
      notes:
        'Expect strongest muscle loading in the hamstrings and glutes at the bottom stretch.',
    };
  }

  // 3) Push-Up Ladder & Weighted Push-Up
  if (n.includes('push-up') || id.includes('pushup') || id === 'mb-adv-wpush') {
    const levelRec =
      level === 'Beginner'
        ? 'Begin on an elevated incline box or controlled knee push-up rather than forcing slumped floor reps.'
        : level === 'Intermediate'
          ? 'Perform full floor push-ups once 3 x 12 crisp incline reps are mastered.'
          : 'Progress to wide/archer push-ups or plate/band loading with zero hip sag.';
    return {
      summary:
        'The plank and pressing mechanics are identical; starting on incline or knee progressions builds cleaner upper-body pushing strength.',
      steps: [
        levelRec,
        'Stack hands directly under shoulders and keep elbows angled ~45 degrees from your ribcage.',
        'Brace ribs down and maintain one rigid plank line through full range of motion.',
      ],
      cues: [
        'Hands directly under shoulders',
        'Elbows ~45 degrees',
        'Ribs tucked, zero hip sag',
      ],
      mistakes: [
        'Allowing elbows to flare out 90 degrees or hips to dip before the chest rises.',
      ],
      regression: 'Sturdy box incline push-up (30–45° torso angle)',
      progression: 'Standard floor push-up -> Archer or Band-resisted',
      notes:
        'Relative upper-body starting strength varies widely; prioritize full range and a strict torso line over rep count.',
    };
  }

  // 4) Assisted Dips, Pull-Ups, Ring Dips & Muscle-Up
  if (
    n.includes('dip') ||
    n.includes('pull-up') ||
    n.includes('muscle-up') ||
    id === 'mb-int-pull' ||
    id === 'mb-adv-pullrow'
  ) {
    return {
      summary:
        'Identical pulling and dipping mechanics; starting with band assistance, scapular pulls, inverted rows, and 3–5s slow negatives builds strength safely.',
      steps: [
        'Default Beginner start: loop a heavy resistance band under one knee/foot (Assisted Pull-Up or Dip) or start with Inverted Rows.',
        'Initiate every rep by depressing shoulder blades downward away from ears before bending elbows.',
        'Use slow 3–5 second eccentrics (negatives) with zero kipping early on.',
      ],
      cues: [
        'Assisted regression as default Beginner path',
        'Depress scapulae before pulling',
        'No early kipping · 3–5s negatives',
      ],
      mistakes: [
        'Swinging hips to clear the bar or shrugging shoulders up into the neck.',
      ],
      regression: 'Scapular Pulls + Inclined Inverted Row or Band-Assisted Dip',
      progression: 'Slow unassisted eccentrics -> strict full ROM reps',
      notes:
        'Assisted bands let you train clean shoulder mechanics through the exact full range of motion from day one.',
    };
  }

  // 5) Calisthenics Skills (Frog Stand, Planche, L-Sit, Handstand)
  if (trackId === 'calisthenics') {
    return {
      summary:
        'Same skill technique, paired with a thorough wrist warm-up and joint-control cue against passive end-range lockout.',
      steps: [
        'Complete 2–3 minutes of wrist circles, palm pulses, and knuckle rocks before loading straight arms.',
        'Avoid hyperextending elbows or knees at lockout; keep arms long through active muscular protraction.',
        'Push hands firmly into floor or parallettes so shoulder blades wrap forward rather than sinking into joints.',
      ],
      cues: [
        'Wrist-prep warm-up first',
        'No elbow/knee hyperextension',
        'Keep shoulders actively protracted',
      ],
      mistakes: [
        'Locking backward past neutral elbow straightness ("banana elbows") instead of active triceps tension.',
      ],
      regression: 'Shorter 5–8s holds on parallettes (easier wrist angle)',
      progression: 'Hold full protraction with micro-controlled joint alignment',
      notes:
        'Greater natural joint mobility is common — build strength at neutral straight alignment, not passive hyperextension.',
    };
  }

  // 6) Yoga, Pilates, Mobility
  if (trackId === 'yoga' || trackId === 'pilates' || trackId === 'mobility') {
    return {
      summary:
        'Same alignment technique with muscular joint-control cues for mobility and optional prenatal modifications.',
      steps: [
        'Move into stretches using muscular engagement rather than dropping passively into loose ligaments.',
        'Keep a gentle micro-bend in elbows and knees during loaded postures if your joints tend toward hyperextension.',
        'Use bolsters, blocks, or elevated inclines during pregnancy or postpartum recovery rather than deep supine or twisted positions.',
      ],
      cues: [
        'If you are hypermobile, work to muscular control, not the end range.',
        'Keep a micro-bend in the elbows and knees.',
        'Pregnancy / postpartum: avoid deep twists & flat supine late in pregnancy.',
      ],
      mistakes: [
        'Locking knees backward in standing flows or forcing spinal twist depth past comfortable breathing.',
      ],
      regression: 'Elevate torso on bolster/incline wedge or place blocks under hands',
      progression: 'Control full-breath holds inside active end-range stability',
      notes:
        'Optional prenatal & postpartum modifications available. Consult your coach or doctor before resuming intense twists or supine core work.',
    };
  }

  // 7) HIIT
  if (trackId === 'hiit') {
    return {
      summary:
        'Same conditioning work-to-rest intervals with low-impact, pelvic-floor-friendly breath and "no jumping" step-out options.',
      steps: [
        'Swap any ballistic jump or fast rebound for crisp step-outs or march strides to keep impact controlled.',
        'Exhale smoothly through effort rather than holding breath (Avoid Valsalva bearing down).',
        'Maintain tall ribcage-over-pelvis posture and scale work pace cleanly ("no jumping" option available throughout).',
      ],
      cues: [
        'Low-impact "no jumping" alternative',
        'Swap jumps for brisk step-outs',
        'Exhale smoothly on effort for pelvic-floor support',
      ],
      mistakes: [
        'Holding breath during rapid squats or lunges, creating downward abdominal pressure.',
      ],
      regression: 'Strict "no jumping" marching + incline box step-out option',
      progression: 'Faster rhythmic step-out cadence while keeping nasal/exhale control',
      notes:
        'Pelvic-floor-friendly scaling keeps conditioning challenging with zero unnecessary high-impact joint spike.',
    };
  }

  return null;
}

export const TRAINING_TRACKS: TrainingTrack[] = RAW_TRAINING_TRACKS.map((track) => ({
  ...track,
  levels: {
    Beginner: {
      ...track.levels.Beginner,
      exercises: track.levels.Beginner.exercises.map((ex) => ({
        ...ex,
        womenVariation: buildWomenVariation(ex, track.id, 'Beginner'),
      })),
    },
    Intermediate: {
      ...track.levels.Intermediate,
      exercises: track.levels.Intermediate.exercises.map((ex) => ({
        ...ex,
        womenVariation: buildWomenVariation(ex, track.id, 'Intermediate'),
      })),
    },
    Advanced: {
      ...track.levels.Advanced,
      exercises: track.levels.Advanced.exercises.map((ex) => ({
        ...ex,
        womenVariation: buildWomenVariation(ex, track.id, 'Advanced'),
      })),
    },
  },
}));
