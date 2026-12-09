import type { ClassCategory } from './types';
import { images } from './images';

export type TrackLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface ExerciseMedia {
  type: 'video' | 'gif' | 'youtube' | 'placeholder';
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
  safetyNote?: string;
  womenVariation: WomenExecutionVariation | null;
}

export type RawWorkoutExercise = Omit<WorkoutExercise, 'womenVariation'> & {
  womenVariation?: WomenExecutionVariation | null;
};

export interface TrackLevelProgram {
  summary: string;
  warmup: string;
  cooldown: string;
  exercises: RawWorkoutExercise[];
}

export interface LongTermSkillGoal {
  name: string;
  prerequisites: string;
  timeline: string;
  note: string;
}

export interface TrainingTrack {
  id: string;
  category: ClassCategory;
  tagline: string;
  cardSummary: string;
  description: string;
  focusTags: string[];
  formatNote?: string;
  safetyNote: string;
  subListTitle?: string;
  subListSteps?: string[];
  subListMeta?: string;
  longTermGoals?: LongTermSkillGoal[];
  sessionInfo: {
    duration: string;
    frequency: string;
    equipment: string;
  };
  levels: {
    Beginner: Omit<TrackLevelProgram, 'exercises'> & { exercises: WorkoutExercise[] };
    Intermediate: Omit<TrackLevelProgram, 'exercises'> & { exercises: WorkoutExercise[] };
    Advanced: Omit<TrackLevelProgram, 'exercises'> & { exercises: WorkoutExercise[] };
  };
}

export const UNIVERSAL_SAFETY_NOTICE =
  'Stop if you feel sharp pain, dizziness, or numbness, and ask a coach about injuries.';

const ph = (key: keyof typeof images, label: string): ExerciseMedia => ({
  type: 'placeholder',
  url: '',
  poster: images[key].src,
  label,
});

interface RawTrainingTrack
  extends Omit<TrainingTrack, 'levels'> {
  levels: Record<TrackLevel, TrackLevelProgram>;
}

const RAW_TRAINING_TRACKS: RawTrainingTrack[] = [
  {
    id: 'muscle-building',
    category: 'Muscle Building',
    tagline: 'HYPERTROPHY & TEMPO',
    cardSummary:
      'Progressive compound lifts, controlled eccentrics, and structured strength volume.',
    description:
      'Structured strength training using compound barbell and dumbbell movements with controlled eccentric tempo. Built to support muscle growth and joint stability over time at RIR 1–3 (RPE 7–9).',
    focusTags: ['Hypertrophy', 'Strength', 'Progressive Overload'],
    formatNote:
      'Structure: 50–60 min Full-Body or Push / Pull / Legs · Rest 60–180s between hard sets. Progress by adding reps, then load, once all sets reach the top of the range.',
    safetyNote:
      `${UNIVERSAL_SAFETY_NOTICE} For nutrition or individual health questions, ask a qualified professional.`,
    sessionInfo: {
      duration: '50–60 min',
      frequency: '3–4x / week (with rest days)',
      equipment: 'Barbell, dumbbells, adjustable bench, rack, pull-up bar, dip station',
    },
    levels: {
      Beginner: {
        summary: '3-day Full Body foundation: pattern mastery at RIR 2–3 (RPE 7–8).',
        warmup:
          '6 min: brisk walk or easy bike (3 min), world’s greatest stretch, band pull-aparts, 1 light set of goblets.',
        cooldown:
          '5 min: relaxed nasal breathing, hip flexor stretch, thoracic doorway/mat opener.',
        exercises: [
          {
            id: 'mb-beg-squat',
            name: 'Goblet Squat',
            cue: 'Hold dumbbell close to chest, sit between heels with proud torso.',
            sets: '3',
            reps: '8–10 (RIR 2–3)',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Goblet Squat — controlled 3-1-1-0 tempo'),
            steps: [
              'Stand with feet shoulder-width apart, toes turned out slightly, holding one dumbbell vertically against your sternum.',
              'Brace your core, keep ribs stacked over hips, and descend smoothly for 3 full seconds.',
              'Pause 1 second at full depth with knees tracking in line with your 2nd and 3rd toes.',
              'Drive evenly through your full foot to return upright without locking knees harshly.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
            secondaryMuscles: ['Adductors', 'Core', 'Upper Back'],
            mistakes: [
              'Letting knees cave inward when standing out of the bottom.',
              'Heels lifting off the floor or letting the torso fold forward.',
              'Skipping the 1-second pause at the bottom and bouncing out of depth.',
            ],
            regression: 'Bodyweight Squat or Box Goblet Squat to a bench',
            progression: 'Add load gradually or progress to Barbell Back Squat',
            safetyNote: 'Keep weight over mid-foot; elevate heels on small plates only if ankle mobility limits depth.',
          },
          {
            id: 'mb-beg-rdl',
            name: 'Romanian Deadlift',
            cue: 'Push hips straight back while keeping dumbbells close along thighs.',
            sets: '3',
            reps: '8–10 (RIR 2)',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Romanian Deadlift — posterior chain hypertrophy'),
            steps: [
              'Stand tall with feet hip-width apart, dumbbells resting against the front of your thighs, knees unlocked 10–15°.',
              'Keep spine neutral and slide weights close to your legs as hips push straight back for 3 seconds.',
              'Pause 1 second at mid-shin (or when hips stop traveling back) under clear hamstring tension.',
              'Drive hips forward strongly and squeeze glutes to finish upright with stacked ribs.',
            ],
            primaryMuscles: ['Hamstrings', 'Gluteus Maximus'],
            secondaryMuscles: ['Spinal Erectors', 'Forearms'],
            mistakes: [
              'Bending the knees deeper mid-rep and turning the hinge into a squat.',
              'Rounding the lower back instead of stopping when hip flexion ends.',
              'Letting the dumbbells drift away from the legs forward.',
            ],
            regression: 'Bodyweight Hip Hinge with dowel along spine',
            progression: 'Dumbbell Romanian Deadlift with heavier controlled load',
            safetyNote: 'Stop downward travel before the lower back rounds; maintain a braced torso throughout.',
          },
          {
            id: 'mb-beg-bench',
            name: 'Dumbbell Bench Press',
            cue: 'Tuck shoulder blades down and back; lower dumbbells at ~45° elbow angle.',
            sets: '3',
            reps: '8–12 (RIR 2)',
            tempo: '3-1-1-0',
            rest: '90s',
            media: ph('muscle-building', 'Dumbbell Bench Press — chest & triceps strength'),
            steps: [
              'Lie on a flat bench with feet planted firmly, eyes under the bells, and shoulder blades gently tucked back.',
              'Lower dumbbells under control for 3 seconds toward mid-chest with forearms vertical and elbows ~45°.',
              'Pause lightly for 1 second without bouncing off the chest or shoulders.',
              'Press evenly back above the chest until arms are long while keeping shoulders anchored to the bench.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids'],
            mistakes: [
              'Flaring elbows wide to 90° and straining the front of the shoulder.',
              'Lifting hips off the bench or bouncing dumbbells out of the bottom.',
              'Shrugging shoulders toward the ears at lockout.',
            ],
            regression: 'Incline Push-Up or Dumbbell Floor Press',
            progression: 'Barbell Bench Press',
            safetyNote: 'Keep wrists stacked directly over elbows; use a spotter when testing heavier sets.',
          },
          {
            id: 'mb-beg-row',
            name: 'Chest-Supported Row',
            cue: 'Lead elbows toward back pockets; pause and control the lower.',
            sets: '3',
            reps: '8–12 (RIR 2)',
            tempo: '2-1-2-1',
            rest: '90s',
            media: ph('muscle-building', 'Chest-Supported Row — mid-back thickness'),
            steps: [
              'Set a bench to a ~30° incline and lie face-down with feet anchored firmly on the floor.',
              'Pull dumbbells toward your hip pockets, drawing shoulder blades smoothly together and away from ears.',
              'Hold the top squeeze for 1 second with chest staying flat against the pad.',
              'Lower weights completely for 2 full seconds into a controlled stretch.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Rhomboids', 'Middle Trapezius'],
            secondaryMuscles: ['Biceps Brachii', 'Posterior Deltoids'],
            mistakes: [
              'Heaving the chest off the pad to finish reps with momentum.',
              'Shrugging shoulders up into the ears at the top of the pull.',
              'Cutting the stretch short at the bottom.',
            ],
            regression: 'Inverted Row on bar or rings with knees bent',
            progression: 'Bent-Over Barbell Row',
          },
          {
            id: 'mb-beg-ohp',
            name: 'Seated Dumbbell Shoulder Press',
            cue: 'Keep ribs tucked down cleanly; press dumbbells overhead in a balanced arc.',
            sets: '3',
            reps: '8–10 (RIR 2)',
            tempo: '2-1-1-0',
            rest: '90s',
            media: ph('muscle-building', 'Seated Dumbbell Shoulder Press — overhead pressing'),
            steps: [
              'Sit upright on a high-back bench with feet planted, core braced, and dumbbells resting near collarbone height.',
              'Angle elbows slightly forward (~30° in front of torso) in the scapular plane.',
              'Press weights cleanly overhead without arching the lower back off the pad.',
              'Lower with 2 seconds of control back to shoulder level.',
            ],
            primaryMuscles: ['Anterior Deltoids', 'Lateral Deltoids'],
            secondaryMuscles: ['Triceps Brachii', 'Upper Trapezius'],
            mistakes: [
              'Ribcage flaring forward and overarching the lower back under load.',
              'Cutting range of motion above chin level.',
              'Elbows flaring completely behind the torso line.',
            ],
            regression: 'Seated Half-Kneeling Single-Arm Landmine/Dumbbell Press',
            progression: 'Standing Barbell Overhead Press',
            safetyNote: 'Avoid forcing range of motion if overhead shoulder mobility is restricted.',
          },
          {
            id: 'mb-beg-plank',
            name: 'Plank',
            cue: 'Tuck tailbone lightly, press floor away with forearms, breathe steadily.',
            sets: '3',
            reps: '30–45s hold',
            tempo: '',
            rest: '60s',
            media: ph('muscle-building', 'Forearm Plank — trunk stability & bracing'),
            steps: [
              'Place forearms shoulder-width apart on a mat with elbows stacked directly beneath shoulders.',
              'Step feet back to hip width, squeeze glutes lightly, and tuck pelvis to keep lower back neutral.',
              'Hold steady horizontal trunk alignment for 30–45 seconds while exhaling smoothly.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Rectus Abdominis'],
            secondaryMuscles: ['Serratus Anterior', 'Gluteus Maximus', 'Shoulders'],
            mistakes: [
              'Letting the lower back sag into an arch as fatigue builds.',
              'Piking hips high toward the ceiling to relieve abdominal tension.',
              'Holding breath completely instead of keeping rhythmic tension.',
            ],
            regression: 'Incline Forearm Plank on bench (3 x 30s)',
            progression: 'Hollow Body Hold or RKC Short-Lever Plank',
          },
        ],
      },
      Intermediate: {
        summary: '4-day Upper / Lower structure at RIR 1–2 (RPE 8–9) with barbell progressions.',
        warmup:
          '6 min: light rowing/bike (3 min), thoracic rotations, band pull-aparts, 2 ramp-up barbell sets.',
        cooldown:
          '5 min: standing quad/hamstring stretch, pectoral doorway stretch, slow 4-second nasal exhales.',
        exercises: [
          {
            id: 'mb-int-squat',
            name: 'Back Squat',
            cue: 'Brace abdomen 360°, sit down cleanly, and drive bar upward over mid-foot.',
            sets: '3',
            reps: '6–10 (RIR 1–2)',
            tempo: '3-1-1-0',
            rest: '150s',
            media: ph('muscle-building', 'Back Squat — foundational bilateral lower lift'),
            steps: [
              'Set the bar securely across your upper traps/rear delts, grip outside shoulders, and step back onto mid-foot.',
              'Inhale and brace 360° around your midsection, then bend hips and knees together for 3 seconds.',
              'Pause 1 second with hip crease below knee level while keeping heels grounded.',
              'Drive upward powerfully keeping chest and hips rising at the same rate.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
            secondaryMuscles: ['Adductors', 'Spinal Erectors'],
            mistakes: [
              'Knees caving inward as you drive out of the hole.',
              'Hips rising faster than shoulders, folding the torso forward.',
              'Walking feet unevenly or skipping a solid safety-pin setup.',
            ],
            regression: 'Heavy Goblet Squat (3 x 10)',
            progression: 'Barbell Back Squat (4 x 6–8 heavier)',
            safetyNote: 'Always set rack safety pins just below your bottom squat height.',
          },
          {
            id: 'mb-int-rdl',
            name: 'Dumbbell Romanian Deadlift',
            cue: 'Keep knees softly unlocked; push hips back to stretch hamstrings cleanly.',
            sets: '3',
            reps: '8–10 (RIR 1–2)',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Dumbbell Romanian Deadlift — loaded hinge control'),
            steps: [
              'Stand tall with heavy dumbbells along the front of your thighs, shoulders packed back.',
              'Maintain a fixed ~15° knee bend and hinge hips straight back for 3 seconds.',
              'Pause 1 second at mid-shin under full hamstring stretch without spinal rounding.',
              'Drive hips forward to stand upright and squeeze glutes without leaning back.',
            ],
            primaryMuscles: ['Hamstrings', 'Gluteus Maximus'],
            secondaryMuscles: ['Spinal Erectors', 'Forearms'],
            mistakes: [
              'Leaning backward past vertical at lockout to "finish" the rep.',
              'Chasing floor touch by rounding upper or lower back.',
              'Letting knees bend further mid-descent.',
            ],
            regression: 'Lighter Romanian Deadlift to top of knee',
            progression: 'Barbell Romanian Deadlift',
          },
          {
            id: 'mb-int-bench',
            name: 'Barbell Bench Press',
            cue: 'Plant feet into the floor; pull bar cleanly toward lower chest.',
            sets: '3',
            reps: '6–10 (RIR 1–2)',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Barbell Bench Press — compound horizontal press'),
            steps: [
              'Set eyes directly beneath the bar, grip slightly wider than shoulders, and pull shoulder blades together.',
              'Unrack over mid-chest, then lower bar smoothly for 3 seconds to touch the lower sternum.',
              'Pause cleanly for 1 second with wrists stacked over elbows.',
              'Press in a slight diagonal path back over the shoulder joint.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids'],
            mistakes: [
              'Bouncing the barbell rapidly off the sternum.',
              'Flaring elbows out perpendicular to the torso.',
              'Lifting glutes off the bench under effort.',
            ],
            regression: 'Dumbbell Bench Press',
            progression: 'Incline Barbell Bench Press + Weighted Dip',
            safetyNote: 'Use rack safeties or a spotter when benching with heavier weights.',
          },
          {
            id: 'mb-int-wpush',
            name: 'Weighted Push-Up',
            cue: 'Keep ribs tucked and body straight under plate or band resistance.',
            sets: '3',
            reps: '8–12 (RIR 1–2)',
            tempo: '3-1-1-0',
            rest: '90s',
            media: ph('muscle-building', 'Weighted Push-Up — chest & triceps accessory'),
            steps: [
              'Secure a light plate flat across your mid-back (with a partner/vest) or drape a resistance band across your upper back.',
              'Set hands shoulder-width, stack ribs over pelvis, and lower chest cleanly over 3 seconds.',
              'Pause 1 second just above the floor keeping elbows angled ~45°.',
              'Press through full arm lockout and gently protract shoulder blades at the top.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Serratus Anterior', 'Core'],
            mistakes: [
              'Letting lower back dip as load increases.',
              'Placing weight too high on the neck instead of over the mid-back.',
              'Stopping halfway down instead of lowering to chest hover.',
            ],
            regression: 'Standard Push-Up (bodyweight)',
            progression: 'Parallel Bar Dip or Ring Push-Up',
            safetyNote: 'Stop immediately if weighted loading causes shoulder or wrist pinching.',
          },
          {
            id: 'mb-int-row',
            name: 'Bent-Over Barbell Row',
            cue: 'Hinge torso near 45°; pull bar to upper navel without torso heave.',
            sets: '3',
            reps: '8–10 (RIR 1–2)',
            tempo: '2-1-2-0',
            rest: '120s',
            media: ph('muscle-building', 'Bent-Over Barbell Row — lat & upper back density'),
            steps: [
              'Hinge smoothly from the hips until torso rests at ~35–45°, gripping the bar just outside shoulder width.',
              'Brace core hard to lock lumbar position steady throughout the set.',
              'Pull bar toward your upper navel/lower ribs, squeezing shoulder blades firmly for 1 second.',
              'Lower for 2 seconds to straight arms without losing torso angle.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Rhomboids', 'Middle Trapezius'],
            secondaryMuscles: ['Biceps Brachii', 'Hamstrings', 'Spinal Erectors'],
            mistakes: [
              'Standing nearly upright to jerk heavier weight with lower-back momentum.',
              'Rounding lower spine when tired.',
              'Pulling high toward the throat with flared elbows.',
            ],
            regression: 'Chest-Supported Row',
            progression: 'Pendlay Row from dead stop on floor',
          },
          {
            id: 'mb-int-ohp',
            name: 'Standing Overhead Press',
            cue: 'Squeeze glutes and quads tight; press straight past nose and lock over ears.',
            sets: '3',
            reps: '6–10 (RIR 2)',
            tempo: '2-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Standing Overhead Press — full-body overhead strength'),
            steps: [
              'Rest barbell across the front of your delts with forearms vertical and grip just outside shoulders.',
              'Squeeze glutes and core tight, draw chin gently back, and press bar straight upward.',
              'Once bar clears the crown, nudge head slightly forward to stack bar directly over mid-foot.',
              'Lower with 2 seconds of control back to the collarbone.',
            ],
            primaryMuscles: ['Anterior Deltoids', 'Triceps Brachii'],
            secondaryMuscles: ['Lateral Deltoids', 'Upper Trapezius', 'Core'],
            mistakes: [
              'Over-arching lower back and turning the press into an incline chest push.',
              'Using knee bounce to launch the bar (turning it into a push press).',
              'Letting wrists bend backward awkwardly under load.',
            ],
            regression: 'Seated Dumbbell Shoulder Press',
            progression: 'Heavier Standing Overhead Press (4 x 5–8)',
          },
        ],
      },
      Advanced: {
        summary: '4-day structured Push / Pull / Legs volume at RIR 1–2 (RPE 8–9) with rest management.',
        warmup:
          '7 min: easy bike/row (3 min), shoulder & hip CARs, scapular pull-ups, ramp-up sets.',
        cooldown:
          '5 min: calf/hamstring stretch, lat hang or child’s pose, slow nasal breathing.',
        exercises: [
          {
            id: 'mb-adv-squat',
            name: 'Barbell Back Squat',
            cue: 'Control the 3-second eccentric; maintain identical hip and torso angle out of depth.',
            sets: '4',
            reps: '6–8 (RIR 1–2)',
            tempo: '3-1-1-0',
            rest: '180s',
            media: ph('muscle-building', 'Barbell Back Squat — primary lower strength'),
            steps: [
              'Set bar solidly across upper back, brace core hard, and settle weight evenly over mid-foot.',
              'Descend cleanly for 3 seconds until hip crease clears below knee crease.',
              'Pause 1 full second keeping torso braced and knees tracking over toes.',
              'Accelerate out of depth cleanly while exhaling past the sticking point.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
            secondaryMuscles: ['Adductors', 'Spinal Erectors'],
            mistakes: [
              'Cutting depth higher as weight climbs across working sets.',
              'Losing upper-back tightness at the bottom.',
              'Allowing heels to peel off floor under heavy loading.',
            ],
            regression: 'Back Squat (3 x 8–10 lighter)',
            progression: '2-Second Paused Back Squat',
            safetyNote: 'Use spotter arms at just below bottom height.',
          },
          {
            id: 'mb-adv-rdl',
            name: 'Barbell Romanian Deadlift',
            cue: 'Keep barbell dragging close down thighs; finish with glutes, not lumbar hyperextension.',
            sets: '3',
            reps: '6–8 (RIR 1–2)',
            tempo: '3-1-1-0',
            rest: '150s',
            media: ph('muscle-building', 'Barbell Romanian Deadlift — heavy hamstring loading'),
            steps: [
              'Pull shoulder blades down and hold a shoulder-width double-overhand (or strapped) grip against upper thighs.',
              'Hold soft ~12° knee unlock and push hips directly backward for 3 seconds.',
              'Pause 1 second at mid-shin while spine stays completely flat and ribs stay stacked.',
              'Drive hips through smoothly and squeeze glutes to upright posture.',
            ],
            primaryMuscles: ['Hamstrings', 'Gluteus Maximus'],
            secondaryMuscles: ['Spinal Erectors', 'Lats', 'Forearms'],
            mistakes: [
              'Rounding upper or lower lumbar spine to lower the plates further.',
              'Leaning shoulders behind hips at lockout.',
              'Dropping shoulders forward out of lat tension.',
            ],
            regression: 'Dumbbell Romanian Deadlift',
            progression: 'Deficit Barbell Romanian Deadlift (strict flat spine)',
          },
          {
            id: 'mb-adv-incbench',
            name: 'Incline Barbell Bench Press',
            cue: 'Press from upper sternum with controlled 3s eccentric on every rep.',
            sets: '4',
            reps: '6–10 (RIR 1–2)',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Incline Barbell Bench Press — upper chest & anterior delt'),
            steps: [
              'Set bench to a modest 30° incline and plant heels solidly into the floor.',
              'Pull shoulder blades back and lower bar for 3 seconds to touch upper chest/clavicle line.',
              'Pause 1 second quietly on the chest without bouncing.',
              'Press evenly back overhead into stacked lockout.',
            ],
            primaryMuscles: ['Upper Pectoralis Major', 'Anterior Deltoids'],
            secondaryMuscles: ['Triceps Brachii'],
            mistakes: [
              'Setting bench too steep (45°+), turning lift into a shoulder-dominant press.',
              'Flaring elbows wide near 90°.',
              'Unracking without packing scapulae back onto the pad.',
            ],
            regression: 'Dumbbell Bench Press (flat or 30° incline)',
            progression: 'Paused Incline Barbell Press',
          },
          {
            id: 'mb-adv-dip',
            name: 'Weighted Dip',
            cue: 'Lower with controlled 3s descent until upper arms reach parallel; lean slightly forward.',
            sets: '3',
            reps: '6–10 (RIR 1–2)',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('muscle-building', 'Weighted Parallel Bar Dip — chest & triceps hypertrophy'),
            steps: [
              'Secure a dip belt or hold a light dumbbell safely between ankles/thighs.',
              'Press tall on parallel bars with depressed shoulders and slight forward chest lean.',
              'Lower for 3 seconds until shoulders sit cleanly near elbow height (about 90° elbow bend).',
              'Drive back smoothly to locked straight arms without swinging.',
            ],
            primaryMuscles: ['Lower Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Core'],
            mistakes: [
              'Dropping violently into deep anterior shoulder stretch past comfortable ROM.',
              'Shrugging shoulders upward around ears.',
              'Swinging legs to kip out of the bottom.',
            ],
            regression: 'Bodyweight Parallel Bar Dip or Assisted Dip',
            progression: 'Heavier Weighted Dip or Ring Dip',
            safetyNote: 'Avoid dropping lower than 90° elbow flexion if you feel front-shoulder discomfort.',
          },
          {
            id: 'mb-adv-pullup',
            name: 'Weighted Pull-Up',
            cue: 'Start from dead hang; depress scapulae first and drive chest toward bar.',
            sets: '4',
            reps: '6–8 (RIR 1–2)',
            tempo: '2-1-2-0',
            rest: '120s',
            media: ph('muscle-building', 'Weighted Pull-Up — vertical pulling strength'),
            steps: [
              'Hang cleanly from shoulder-width overhand bar with belt weight or dumbbell steady.',
              'Depress shoulder blades away from ears before bending elbows.',
              'Pull chest cleanly toward bar without swinging or kicking knees.',
              'Control a full 2-second descent down to complete straight-arm hang.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Biceps Brachii'],
            secondaryMuscles: ['Lower Trapezius', 'Rhomboids', 'Forearms'],
            mistakes: [
              'Stopping elbows bent 15° short of a full hang at the bottom.',
              'Poking chin forward violently instead of pulling chest up.',
              'Swinging hips to clear the bar.',
            ],
            regression: 'Strict Pull-Up (bodyweight)',
            progression: 'Chest-to-Bar Weighted Pull-Up',
          },
          {
            id: 'mb-adv-pendlay',
            name: 'Pendlay Row',
            cue: 'Keep torso near parallel to floor; initiate every rep from a full dead stop.',
            sets: '3',
            reps: '6–10 (RIR 2)',
            tempo: '2-0-1-1',
            rest: '120s',
            media: ph('muscle-building', 'Pendlay Row — explosive horizontal pull from floor'),
            steps: [
              'Hinge cleanly so torso sits near horizontal with barbell plates resting dead-stop on floor.',
              'Set flat back and drive bar explosively to lower sternum/upper abs.',
              'Keep torso steady without raising upper chest.',
              'Lower bar smoothly back to full rest on floor before next rep.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Rhomboids', 'Upper Back'],
            secondaryMuscles: ['Posterior Deltoids', 'Biceps Brachii', 'Spinal Erectors'],
            mistakes: [
              'Heaving the chest 30° upright on every pull.',
              'Rounding lower back to reach the plates.',
              'Bouncing plates off the floor instead of resetting.',
            ],
            regression: 'Bent-Over Barbell Row',
            progression: 'Pause-at-Chest Pendlay Row',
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
      'Breath-led vinyasa flows (10–20 minutes) paired with structured alignment holds (20–60 seconds) and candlelit yin postures (2–5 minutes). Emphasizes nasal ujjayi breathing and joint-safe muscular control.',
    focusTags: ['Mobility', 'Breathwork', 'Nervous System'],
    formatNote:
      'Breathing cue: Smooth nasal ujjayi breathing (soft throat constriction, equal 4–5s inhale/exhale). Holds: 20–60s Vinyasa · 2–5 min Candlelit Yin.',
    safetyNote:
      `${UNIVERSAL_SAFETY_NOTICE} Use blocks, bolsters, and a slight micro-bend in joints if hypermobile; avoid deep twists or flat supine positions late in pregnancy.`,
    sessionInfo: {
      duration: '55–60 min',
      frequency: '2–4x / week',
      equipment: 'Yoga mat, 2 yoga blocks, yoga bolster, strap',
    },
    levels: {
      Beginner: {
        summary: 'Grounding alignment postures, gentle vinyasa flow, and quiet nervous-system reset.',
        warmup:
          '5 min: seated nasal ujjayi breathing, gentle neck/shoulder circles, cat-cow waves on mat.',
        cooldown:
          '5 min: knees-to-chest rock, supine gentle twist, transition cleanly into Savasana.',
        exercises: [
          {
            id: 'yoga-beg-suna',
            name: 'Sun Salutation A',
            cue: 'Match every transition to one unhurried nasal inhale or exhale.',
            sets: '4–6 rounds',
            reps: '10–15 min flow',
            tempo: '',
            rest: '30s in Child’s Pose as needed',
            media: ph('yoga', 'Sun Salutation A — breath-led vinyasa rhythm'),
            steps: [
              'Inhale stand tall sweeping arms overhead; exhale fold gently forward with bent knees as needed.',
              'Inhale lengthen spine halfway; exhale step smoothly back into Plank or Knee Plank.',
              'Lower softly onto mat, inhale gently into Cobra, then exhale back to Downward Dog for 3 calm breaths.',
              'Step smoothly to top of mat, inhale rise tall, and exhale hands to chest.',
            ],
            primaryMuscles: ['Posterior Chain', 'Shoulders', 'Core'],
            secondaryMuscles: ['Hip Flexors', 'Calves'],
            mistakes: [
              'Holding breath when transitioning forward and backward.',
              'Locking knees backward harshly while folding forward.',
              'Collapsing chest toward floor during plank step-back.',
            ],
            regression: 'Step back cleanly instead of jumping; lower knees on every Chaturanga',
            progression: 'Sun Salutation B adding Chair and Warrior I',
          },
          {
            id: 'yoga-beg-w1',
            name: 'Warrior I',
            cue: 'Square chest forward, anchor rear heel at 45°, relax shoulders down.',
            sets: '2 / side',
            reps: '30–45s hold',
            tempo: '',
            rest: '20s',
            media: ph('yoga', 'Warrior I — hip flexor & leg stability'),
            steps: [
              'Step right foot back ~3–4 feet, angling rear toes out ~45° with heel firmly grounded.',
              'Bend left front knee cleanly over ankle while keeping ribs knitted gently down.',
              'Reach arms smoothly overhead without shrugging shoulders into neck for 30–45s.',
            ],
            primaryMuscles: ['Quadriceps', 'Hip Flexors'],
            secondaryMuscles: ['Glutes', 'Shoulders', 'Calves'],
            mistakes: [
              'Over-arching the lower back to force arms higher overhead.',
              'Rear outer foot edge lifting off the mat.',
              'Front knee drifting inward toward big toe.',
            ],
            regression: 'Shorten stride slightly and keep hands on hips',
            progression: 'Warrior II + Triangle Pose flow',
          },
          {
            id: 'yoga-beg-ddog',
            name: 'Downward-Facing Dog',
            cue: 'Push mat forward with wide palms, bend knees slightly so spine stays long.',
            sets: '3',
            reps: '25–40s hold',
            tempo: '',
            rest: '20s',
            media: ph('yoga', 'Downward-Facing Dog — shoulder & hamstring length'),
            steps: [
              'Set hands shoulder-width apart with fingers spread wide and index knuckles anchored.',
              'Lift hips up and back into a long inverted V while keeping knees generously bent if needed.',
              'Hold smoothly for 5–6 calm ujjayi breaths keeping neck completely relaxed.',
            ],
            primaryMuscles: ['Hamstrings', 'Calves', 'Shoulders'],
            secondaryMuscles: ['Latissimus Dorsi', 'Serratus Anterior'],
            mistakes: [
              'Forcing heels down cleanly while rounding lower back heavily.',
              'Collapsing weight onto wrist heels instead of fingers.',
              'Hanging shoulder blades loosely into the joint instead of pressing floor away.',
            ],
            regression: 'Place hands on blocks or hold Puppy Pose',
            progression: 'Add 30s Downward Dog with slow heel alternating pedals',
          },
          {
            id: 'yoga-beg-child',
            name: 'Supported Child’s Pose',
            cue: 'Rest forehead on mat or bolster; breathe wide into the back ribs.',
            sets: '1',
            reps: '2–3 min hold',
            tempo: '',
            rest: '—',
            media: ph('yoga', 'Supported Child’s Pose — gentle recovery'),
            steps: [
              'Sit hips quietly toward heels with big toes touching and knees comfortably wide.',
              'Support torso over a bolster or rest forehead directly onto a folded blanket/mat.',
              'Stay calm for 2–3 minutes allowing belly and lower back to soften with each exhale.',
            ],
            primaryMuscles: ['Hips', 'Lower Back', 'Shoulders'],
            secondaryMuscles: ['Ankles', 'Thoracic Spine'],
            mistakes: [
              'Forcing hips down tightly when knees feel pinched.',
              'Tensing neck up to hold forehead off floor.',
            ],
            regression: 'Place folded blanket behind knees to ease flexion comfort',
            progression: 'Yin Sphinx Pose (3 min gentle back extension)',
            safetyNote: 'Use padding behind knees or under ankles if joint flexion feels pinchy.',
          },
          {
            id: 'yoga-beg-savasana',
            name: 'Savasana',
            cue: 'Unclench jaw, drop shoulders heavy, let breath return naturally.',
            sets: '1',
            reps: '5 min rest',
            tempo: '',
            rest: '—',
            media: ph('yoga', 'Savasana — final restorative stillness'),
            steps: [
              'Lie flat on back (or place a bolster under knees / lie on left side if pregnant or back-sensitive).',
              'Let feet fall open naturally and turn palms upward comfortably away from hips.',
              'Rest completely still for 5 quiet minutes letting ujjayi drop to natural breathing.',
            ],
            primaryMuscles: ['Full-Body Down-Regulation'],
            secondaryMuscles: ['Diaphragm', 'Parasympathetic Nervous System'],
            mistakes: [
              'Continuing rigid deep breathing exercises instead of resting naturally.',
              'Skimping and rolling up after 30 seconds.',
            ],
            regression: 'Bolster beneath knees or side-lying supported rest',
            progression: 'Guided 8-minute evening restorative Savasana',
          },
        ],
      },
      Intermediate: {
        summary: 'Sustained Sun B transitions, Warrior II, Triangle alignment, and Pigeon stretch.',
        warmup:
          '6 min: ujjayi breathing, table-top hip circles, half-sun salutations at calm pace.',
        cooldown:
          '5 min: supine hamstring stretch with strap, Reclined Butterfly, 5-min Savasana.',
        exercises: [
          {
            id: 'yoga-int-sunb',
            name: 'Sun Salutation B',
            cue: 'Sink thighs smoothly into Chair; step softly through to Warrior I.',
            sets: '4 rounds',
            reps: '12–15 min flow',
            tempo: '',
            rest: '30s between rounds as needed',
            media: ph('yoga', 'Sun Salutation B — heat & lower stamina'),
            steps: [
              'Inhale sweep arms up into Chair Pose; exhale fold cleanly into Standing Forward Fold.',
              'Step or step-step back into Plank -> slow Chaturanga -> Upward Dog/Cobra -> Downward Dog.',
              'Inhale step right foot through into Warrior I; repeat left side cleanly.',
              'Finish in Downward Dog for 5 smooth ujjayi breaths.',
            ],
            primaryMuscles: ['Quadriceps', 'Shoulders', 'Core'],
            secondaryMuscles: ['Glutes', 'Calves', 'Hamstrings'],
            mistakes: [
              'Dropping shoulders forward past wrists during Chaturanga descent.',
              'Rushing breath cadence faster than movement speed.',
              'Holding tension in neck during Chair Pose.',
            ],
            regression: 'Use Cobra and Knee-Down Chaturanga',
            progression: '5 full rounds with 3-breath Pause in Chair & Warrior I',
          },
          {
            id: 'yoga-int-w2',
            name: 'Warrior II',
            cue: 'Stack knee directly over ankle; widen stance to open front hip evenly.',
            sets: '2 / side',
            reps: '30–45s hold',
            tempo: '',
            rest: '20s',
            media: ph('yoga', 'Warrior II — hip opening & endurance'),
            steps: [
              'Take a wide stance with front heel aligned cleanly to back inner arch.',
              'Bend front knee over ankle without letting knee fall inward toward big toe.',
              'Extend arms evenly front-to-back, soften traps, and gaze over front fingertips for 30–45s.',
            ],
            primaryMuscles: ['Quadriceps', 'Adductors', 'Gluteus Medius'],
            secondaryMuscles: ['Shoulders', 'Core'],
            mistakes: [
              'Leaning torso forward toward front knee instead of centering over pelvis.',
              'Rolling onto outer ankle on rear leg.',
              'Front knee creeping past toes or dropping inward.',
            ],
            regression: 'Slightly shorter stance with bent knee less deep',
            progression: '60s Warrior II -> Reverse Warrior transition',
          },
          {
            id: 'yoga-int-tri',
            name: 'Triangle Pose',
            cue: 'Keep a micro-bend in the front knee; lengthen both sides of the waist equally.',
            sets: '2 / side',
            reps: '30–45s hold',
            tempo: '',
            rest: '20s',
            media: ph('yoga', 'Triangle Pose (Trikonasana) — lateral core & hamstring length'),
            steps: [
              'From Warrior stance, straighten front leg cleanly while keeping a slight muscular micro-bend.',
              'Hinge laterally over front hip, resting lower hand on shin or yoga block rather than floor.',
              'Stack top shoulder neatly over lower shoulder and hold steady for 30–45s.',
            ],
            primaryMuscles: ['Hamstrings', 'Obliques', 'Adductors'],
            secondaryMuscles: ['Thoracic Rotators', 'Shoulders'],
            mistakes: [
              'Hyperextending front knee joint straight backward under bodyweight.',
              'Collapsing upper ribcage downward just to touch the floor.',
              'Rounding lower back laterally instead of hinging at hip crease.',
            ],
            regression: 'Rest bottom hand firmly on vertical yoga block outside shin',
            progression: 'Extended Side Angle -> Triangle flow',
            safetyNote: 'If you are hypermobile, maintain a gentle micro-bend in your front knee.',
          },
          {
            id: 'yoga-int-chair',
            name: 'Chair Pose',
            cue: 'Shift weight gently into heels; lift chest cleanly while sinking hips back.',
            sets: '3',
            reps: '25–40s hold',
            tempo: '',
            rest: '30s',
            media: ph('yoga', 'Chair Pose (Utkatasana) — quad & thoracic postural strength'),
            steps: [
              'Stand with feet hip-width apart or big toes lightly touching and heels slightly apart.',
              'Send hips down and back as if sitting toward an invisible chair.',
              'Reach arms forward or alongside ears without flaring lower ribs for 25–40s.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
            secondaryMuscles: ['Thoracic Extensors', 'Core', 'Calves'],
            mistakes: [
              'Knees collapsing together when descending.',
              'Tipping weight solely onto toes with heels lifting.',
              'Shrugging shoulders up around neck.',
            ],
            regression: 'Keep hands at chest (prayer) and shallower depth',
            progression: 'Chair Pose with slow prayer rotation each side',
          },
          {
            id: 'yoga-int-pigeon',
            name: 'Pigeon Pose',
            cue: 'Square hips level over mat; place a yoga block under front hip if it floats.',
            sets: '1 / side',
            reps: '60–90s hold',
            tempo: '',
            rest: '20s',
            media: ph('yoga', 'Pigeon Pose — deep glute & outer hip release'),
            steps: [
              'Bring right knee forward behind right wrist and extend left leg straight backward.',
              'Place a folded blanket or block beneath right hip so pelvis stays completely level.',
              'Lower onto forearms or stay upright for 60–90s keeping front foot lightly flexed.',
            ],
            primaryMuscles: ['Gluteus Maximus', 'Piriformis', 'External Hip Rotators'],
            secondaryMuscles: ['Hip Flexors (Back Leg)'],
            mistakes: [
              'Collapsing heavily onto one hip bone while twisting lower back.',
              'Pulling front heel aggressively toward opposite groin causing knee torque.',
            ],
            regression: 'Figure-Four Supine Pigeon lying comfortably on back',
            progression: '2–3 minute Yin Swan / Sleeping Pigeon fold',
            safetyNote: 'Switch immediately to Supine Figure-Four if you feel any knee-joint discomfort.',
          },
        ],
      },
      Advanced: {
        summary: 'Smooth 15-min Vinyasa warm-up leading into 3–5 min Candlelit Yin stillness.',
        warmup:
          '5 min: quiet candlelight seated breathing, neck rolls, slow cat-cow spinal waves.',
        cooldown:
          '5 min: gentle knees-to-chest decompression leading seamlessly into long Savasana.',
        exercises: [
          {
            id: 'yoga-adv-suna',
            name: 'Sun Salutation A',
            cue: 'Link 6 unhurried rounds seamlessly so breath dictates every transition.',
            sets: '6 rounds',
            reps: '15 min continuous',
            tempo: '',
            rest: '—',
            media: ph('yoga', 'Sun Salutation A — continuous mindful heat'),
            steps: [
              'Build gentle body warmth with 6 uninterrupted rounds of Sun Salutation A.',
              'Keep ujjayi steady throughout every inhale lift and exhale fold.',
              'Transition calmly down to seated once warmth settles without raising heart rate aggressively.',
            ],
            primaryMuscles: ['Full-Body Flow', 'Core', 'Shoulders'],
            secondaryMuscles: ['Hamstrings', 'Hip Flexors'],
            mistakes: [
              'Turning the continuous flow into a rushed workout before yin stillness.',
              'Slamming into Chaturanga bottom instead of hovering cleanly.',
            ],
            regression: '4 slower rounds with knee-down transitions',
            progression: 'Mix 3 Sun A + 3 Sun B before Yin block',
          },
          {
            id: 'yoga-adv-butterfly',
            name: 'Butterfly',
            cue: 'Round softly forward over feet without pulling aggressively on ankles.',
            sets: '1 (Yin)',
            reps: '3–5 min hold',
            tempo: '',
            rest: '30s rebound supine',
            media: ph('yoga', 'Butterfly Pose — Yin adductor & lumbar fascia release'),
            steps: [
              'Sit on folded blanket, join soles of feet together comfortably far in front of pelvis.',
              'Hinge quietly forward resting forehead on stacked blocks or bolster.',
              'Soften muscular gripping for 3–5 minutes of steady nasal breathing.',
            ],
            primaryMuscles: ['Adductors', 'Lower Back Fascia'],
            secondaryMuscles: ['Outer Hips'],
            mistakes: [
              'Yanking ankles violently to force forehead downward.',
              'Holding tightness in groin muscles instead of supporting knees on blocks.',
            ],
            regression: 'Place blocks underneath outer thighs for gentle support',
            progression: '5-minute stillness + 1-minute slow supine rebound',
            safetyNote: 'Move slowly out of long passive stretches; support thighs if groin feels over-stretched.',
          },
          {
            id: 'yoga-adv-dragon',
            name: 'Dragon Pose',
            cue: 'Pad back knee cleanly; let hips sink heavily forward with calm breathing.',
            sets: '1 / side (Yin)',
            reps: '3–4 min hold',
            tempo: '',
            rest: '30s Child’s Pose rebound',
            media: ph('yoga', 'Dragon Pose — deep Yin hip flexor stretch'),
            steps: [
              'Step one foot forward between hands on blocks with back knee padded cleanly.',
              'Walk back knee backward until gentle sensation opens front of back thigh/hip.',
              'Hold steady 3–4 minutes breathing calmly through hands on blocks or forearms.',
            ],
            primaryMuscles: ['Iliopsoas', 'Rectus Femoris'],
            secondaryMuscles: ['Groin', 'Glutes'],
            mistakes: [
              'Pushing past tolerable depth until lower back pinches.',
              'Forgetting back-knee padding on hard floor.',
            ],
            regression: 'Low Dragon Upright with high blocks under hands',
            progression: 'Dragon Flying Low onto forearms',
          },
          {
            id: 'yoga-adv-sphinx',
            name: 'Sphinx Pose',
            cue: 'Stack elbows slightly ahead of shoulders; allow glutes and thighs to relax.',
            sets: '1 (Yin)',
            reps: '3–5 min hold',
            tempo: '',
            rest: '30s prone rest',
            media: ph('yoga', 'Sphinx Pose — Yin gentle spinal decompression'),
            steps: [
              'Lie prone with forearms parallel on the mat and elbows just in front of shoulders.',
              'Soften glutes, legs, and belly toward mat while letting spine settle gently.',
              'Stay calm for 3–5 minutes watching steady chest expansion.',
            ],
            primaryMuscles: ['Thoracic & Lumbar Extensors'],
            secondaryMuscles: ['Anterior Chest', 'Abdominals (Passive Length)'],
            mistakes: [
              'Squeezing glutes aggressively or shrugging shoulders tightly toward ears.',
              'Continuing if sharp low-back compression occurs.',
            ],
            regression: 'Slide elbows further forward to lower chest height',
            progression: 'Seal Pose (last 60s if pain-free)',
            safetyNote: 'Lower chest onto stacked palms immediately if low-back pinching appears; skip late in pregnancy.',
          },
          {
            id: 'yoga-adv-savasana',
            name: 'Savasana',
            cue: 'Release all remaining effort and observe calm quiet breath.',
            sets: '1',
            reps: '5–8 min rest',
            tempo: '',
            rest: '—',
            media: ph('yoga', 'Savasana — deep yin integration'),
            steps: [
              'Transition slowly onto your back with a bolster underneath knees or bolster along spine.',
              'Cover eyes lightly or keep gaze soft and let breath find natural stillness.',
              'Remain quiet 5–8 minutes before slowly rolling onto one side to sit.',
            ],
            primaryMuscles: ['Full-Body Restoration'],
            secondaryMuscles: ['Nervous System Reset'],
            mistakes: [
              'Sitting up hastily right after deep passive Yin holds.',
            ],
            regression: 'Side-lying bolstered rest',
            progression: 'Extended quiet integration with blanket support',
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
      'Relative strength progressions on gymnastic rings, bars, parallettes, and floor.',
    description:
      'Skill-first calisthenics built on joint preparation, straight-arm scapular strength, and structured pushing/pulling ladders. Static holds stay between 5–20 seconds (60–120s rest) alongside controlled reps.',
    focusTags: ['Skill', 'Relative Strength', 'Body Control'],
    formatNote:
      'Format: 3-min wrist prep + static skill holds first (3–6 x 5–20s, rest 60–120s), followed by push-up/pull strength work (3–5 x 5–15 reps).',
    safetyNote:
      `${UNIVERSAL_SAFETY_NOTICE} Always warm up wrists before floor holds and keep active shoulder protraction (avoid hanging in locked elbows).`,
    subListTitle: 'Push-Up Progression Ladder',
    subListSteps: [
      'Wall Push-Up',
      'Incline Push-Up',
      'Knee Push-Up',
      'Standard Push-Up',
      'Diamond Push-Up',
      'Decline Push-Up',
      'Archer Push-Up',
      'Pseudo Planche Push-Up',
      'Ring Push-Up',
    ],
    subListMeta:
      'Core cues: rigid plank line · elbows ~45° · full ROM · protract scapulae at top. Level milestones: Beginner (Incline / Knee) · Intermediate (Standard / Diamond / Decline) · Advanced (Archer / Pseudo Planche / Ring).',
    longTermGoals: [
      {
        name: 'Straddle Planche',
        prerequisites: '4 x 15s crisp Advanced Tuck Planche + 20s Pseudo Planche Push-Up control',
        timeline: '12–24+ months consistent straight-arm work',
        note: 'Progress at your own pace under a coach’s guidance.',
      },
      {
        name: 'Full Front Lever',
        prerequisites: '4 x 15s solid One-Leg Front Lever + strong Weighted Pull-Ups',
        timeline: '12–24+ months horizontal & vertical pulling',
        note: 'Progress at your own pace under a coach’s guidance.',
      },
      {
        name: 'Strict Bar or Ring Muscle-Up',
        prerequisites: '10 strict Chest-to-Bar Pull-Ups + 10 deep Bar or Ring Dips',
        timeline: '6–12+ months explosive pull & transition control',
        note: 'Progress at your own pace under a coach’s guidance.',
      },
      {
        name: 'One-Arm Push-Up',
        prerequisites: '12 clean Archer Push-Ups per arm with flat, anti-rotated hips',
        timeline: '6–12+ months unilateral core & pressing strength',
        note: 'Progress at your own pace under a coach’s guidance.',
      },
    ],
    sessionInfo: {
      duration: '50–60 min',
      frequency: '3–4x / week',
      equipment: 'Gymnastic rings, pull-up bar, parallettes, stall bar / wall, mat',
    },
    levels: {
      Beginner: {
        summary: 'Wrist prep, Frog Stand (wall/spotter), Incline Push-Ups, Band-Assisted Pull-Ups, and Dead Hang.',
        warmup:
          '6 min: wrist circles & palm rocks (2 min), scapular push-ups, band pull-aparts, 20s dead hang.',
        cooldown:
          '5 min: chest doorway stretch, forearm flexor/extensor stretch, deep belly breaths.',
        exercises: [
          {
            id: 'cal-beg-frog',
            name: 'Frog Stand',
            cue: 'Grip floor firmly with fingertips, lean gently forward with spotter or cushion ahead.',
            sets: '4',
            reps: '10–15s hold',
            tempo: '',
            rest: '90s',
            media: ph('calisthenics', 'Frog Stand — balance & wrist conditioning'),
            steps: [
              'Squat behind a mat or cushion with a coach/wall/pillow lightly positioned in front for safety.',
              'Plant hands shoulder-width, turn fingers slightly outward, and rest bent knees lightly against outer upper arms.',
              'Lean weight slowly forward into fingers until feet float 1–2 inches off floor for 10–15s.',
            ],
            primaryMuscles: ['Anterior Deltoids', 'Triceps', 'Wrist Flexors'],
            secondaryMuscles: ['Core', 'Serratus Anterior'],
            mistakes: [
              'Keeping fingers completely flat and loose instead of gripping floor like brakes.',
              'Looking straight backward between feet instead of 6 inches ahead of hands.',
              'Jumping feet up dynamically rather than shifting weight smoothly forward.',
            ],
            regression: '10s Crow Lean with one toe resting lightly on floor',
            progression: 'Unassisted 15–20s Frog Stand -> Tuck Planche Lean',
            safetyNote: 'Place a soft mat in front of your face and stop if wrists ache sharply.',
          },
          {
            id: 'cal-beg-incline',
            name: 'Incline Push-Up',
            cue: 'Keep one straight plank line; brush lower chest to box with elbows at ~45°.',
            sets: '3',
            reps: '8–12',
            tempo: '2-1-1-0',
            rest: '90s',
            media: ph('calisthenics', 'Incline Push-Up — Beginner push ladder base'),
            steps: [
              'Place hands shoulder-width on a sturdy box/bench and walk feet back into a straight plank.',
              'Brace core and glutes, lower chest toward bench edge for 2 seconds with elbows ~45°.',
              'Pause lightly 1 second, then drive away cleanly and protract shoulder blades at top.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Core'],
            mistakes: [
              'Leading with the head or letting hips sag below the shoulder-to-heel line.',
              'Flaring elbows wide out at 90°.',
              'Cutting depth short above half-range.',
            ],
            regression: 'Wall Push-Up (3 x 12)',
            progression: 'Knee Push-Up -> Standard Push-Up',
          },
          {
            id: 'cal-beg-pull',
            name: 'Band-Assisted Pull-Up',
            cue: 'Depress shoulder blades first before bending elbows; control the descent.',
            sets: '3',
            reps: '6–10',
            tempo: '2-1-1-1',
            rest: '120s',
            media: ph('calisthenics', 'Band-Assisted Pull-Up — full-ROM vertical pull'),
            steps: [
              'Loop a sturdy assistance band around the pull-up bar and step one knee or foot into the bottom.',
              'Start from straight arms, pull shoulders down cleanly away from ears, and pull collarbone to bar.',
              'Pause 1 second near bar height, then control a smooth 2-second lower back to straight arms.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Biceps Brachii'],
            secondaryMuscles: ['Lower Trapezius', 'Rhomboids', 'Forearms'],
            mistakes: [
              'Dropping quickly off the top instead of controlling the lower.',
              'Swinging knees violently to finish reps.',
              'Stopping halfway down with bent elbows.',
            ],
            regression: 'Inverted Row on low bar or rings (3 x 8–10)',
            progression: 'Lighter band -> Slow Eccentric Pull-Up -> Strict Pull-Up',
          },
          {
            id: 'cal-beg-squat',
            name: 'Bodyweight Squat',
            cue: 'Sit hips between heels with heels flat and knees tracking over toes.',
            sets: '3',
            reps: '12–15',
            tempo: '2-1-1-0',
            rest: '60s',
            media: ph('calisthenics', 'Bodyweight Squat — lower-body calisthenics pattern'),
            steps: [
              'Stand shoulder-width apart with toes angled gently out and arms reaching forward for balance.',
              'Sit hips back and down over 2 seconds while keeping chest tall and heels flat.',
              'Pause 1 second at full comfortable depth, then stand smoothly squeezing glutes.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
            secondaryMuscles: ['Calves', 'Core'],
            mistakes: [
              'Knees dropping inward at bottom or ascent.',
              'Lifting heels forward off the mat.',
              'Rounding lower back heavily to force extra depth.',
            ],
            regression: 'Box Bodyweight Squat to bench',
            progression: 'Bulgarian Split Squat',
          },
          {
            id: 'cal-beg-hang',
            name: 'Dead Hang',
            cue: 'Wrap thumbs firmly around bar; alternate gentle active shoulder pack if needed.',
            sets: '3',
            reps: '20–30s hold',
            tempo: '',
            rest: '75s',
            media: ph('calisthenics', 'Dead Hang — grip & shoulder decompression'),
            steps: [
              'Step onto a low box if needed to grasp the pull-up bar slightly wider than shoulder width.',
              'Step gently off support and hang cleanly with straight arms and calm breathing for 20–30s.',
              'Keep ribs gently tucked rather than overarching low back.',
            ],
            primaryMuscles: ['Forearm Flexors', 'Latissimus Dorsi'],
            secondaryMuscles: ['Shoulders', 'Scapular Stabilizers'],
            mistakes: [
              'Swinging legs loosely like a pendulum.',
              'Flaring ribs forward and overarching the lower back.',
            ],
            regression: 'Feet lightly supported on box (partial load)',
            progression: 'Active Scapular Pull-Up Holds (3 x 25–35s)',
          },
          {
            id: 'cal-beg-hollow',
            name: 'Hollow Body Hold',
            cue: 'Glue lower back firmly against the floor; lift legs only as low as lumbar stays flat.',
            sets: '3',
            reps: '15–20s hold',
            tempo: '',
            rest: '60s',
            media: ph('calisthenics', 'Hollow Body Hold — midline tension for skills'),
            steps: [
              'Lie supine, tilt pelvis slightly backward so lower back presses solidly flat into mat.',
              'Curl shoulder blades off mat with knees tucked slightly or legs angled up at 45–60°.',
              'Hold steady 15–20s breathing shallowly behind a braced abdominal wall.',
            ],
            primaryMuscles: ['Rectus Abdominis', 'Transverse Abdominis'],
            secondaryMuscles: ['Hip Flexors', 'Quadriceps'],
            mistakes: [
              'Lowering legs too close to floor so a hand-sized gap opens beneath lower back.',
              'Pulling chin tightly onto chest and straining neck.',
            ],
            regression: 'Tucked Knees Hollow Hold with arms beside hips',
            progression: 'Low Straight-Leg Hollow Body Hold (3 x 30s)',
          },
        ],
      },
      Intermediate: {
        summary: 'Tuck Planche Leans, Wall Handstand Holds, Tuck L-Sit, Standard Push-Ups, Pull-Ups & Dips.',
        warmup:
          '6 min: 2-min wrist prep (palms, knuckles, finger pulses), hollow hold 20s, scapular pull-ups.',
        cooldown:
          '5 min: forearm stretches, shoulder German hang/doorway stretch, deep calm breathing.',
        exercises: [
          {
            id: 'cal-int-planche',
            name: 'Tuck Planche Lean',
            cue: 'Lock elbows straight, round upper back into protraction, shift shoulders past wrists.',
            sets: '4',
            reps: '10–15s hold',
            tempo: '',
            rest: '90s',
            media: ph('calisthenics', 'Tuck Planche Lean — straight-arm pushing strength'),
            steps: [
              'Set hands shoulder-width on parallettes or floor with fingers turned ~45° outward.',
              'Push floor forcefully away to round shoulder blades forward (protraction) with locked straight arms.',
              'Glide shoulders forward past wrists on tiptoes (or light tuck) and hold cleanly 10–15s.',
            ],
            primaryMuscles: ['Anterior Deltoids', 'Serratus Anterior', 'Core'],
            secondaryMuscles: ['Triceps', 'Pectoralis Major', 'Forearms'],
            mistakes: [
              'Bending elbows to fake a stronger lean.',
              'Letting shoulder blades pinch together (winging) instead of pushing floor away.',
              'Letting hips drop lower than shoulder line.',
            ],
            regression: 'Light Planche Lean with wrists directly below shoulders',
            progression: 'Tuck Planche on parallettes (knees tucked high)',
            safetyNote: 'Warm up wrists thoroughly first and stop if sharp elbow/bicep tendon pain occurs.',
          },
          {
            id: 'cal-int-handstand',
            name: 'Wall Handstand Hold',
            cue: 'Walk chest-to-wall smoothly; push tall through shoulders and stack ribs over pelvis.',
            sets: '4',
            reps: '15–20s hold',
            tempo: '',
            rest: '90s',
            media: ph('calisthenics', 'Wall Handstand Hold — vertical alignment & shoulder stamina'),
            steps: [
              'Start in push-up position with feet resting lightly against wall, then walk hands back while stepping up.',
              'Push firmly out of the floor, elevate shoulders cleanly toward ears, and point toes lightly on wall.',
              'Hold straight ribs-over-hips vertical line for 15–20s, then walk carefully back down.',
            ],
            primaryMuscles: ['Deltoids', 'Upper Trapezius', 'Triceps'],
            secondaryMuscles: ['Serratus Anterior', 'Core', 'Wrist Flexors'],
            mistakes: [
              'Banana-arching lower back aggressively into the wall.',
              'Bending elbows or looking wildly forward instead of softly between thumbs.',
              'Holding too long past clean form instead of descending safely under control.',
            ],
            regression: 'Pike Wall Hold (45° hips piked on box or wall)',
            progression: 'Heel-Pull Drills & Freestanding Handstand Practice',
            safetyNote: 'Practice clean cartwheel/step-down exits early before increasing hold duration.',
          },
          {
            id: 'cal-int-lsit',
            name: 'Tuck L-Sit',
            cue: 'Depress shoulders forcefully downward away from ears on parallettes.',
            sets: '4',
            reps: '10–15s hold',
            tempo: '',
            rest: '75s',
            media: ph('calisthenics', 'Tuck L-Sit — scapular depression & midline compression'),
            steps: [
              'Grip parallettes (or stack hands on yoga blocks/floor) beside hips with arms locked straight.',
              'Press handles down fiercely to depress shoulders and clear hips off floor.',
              'Pull both knees tightly up toward chest with pointed toes and hold cleanly 10–15s.',
            ],
            primaryMuscles: ['Rectus Abdominis', 'Hip Flexors', 'Lower Trapezius'],
            secondaryMuscles: ['Triceps', 'Serratus Anterior'],
            mistakes: [
              'Shrugging shoulders up around neck during the hold.',
              'Letting knees drift downward below hip level.',
              'Bending elbows slightly instead of pushing arms straight.',
            ],
            regression: 'Foot-Supported L-Sit Hold (heels lightly resting forward)',
            progression: 'One-Leg Extended L-Sit -> Full Straight-Leg L-Sit',
          },
          {
            id: 'cal-int-pushup',
            name: 'Standard Push-Up',
            cue: 'Rigid plank line, elbows at ~45°, full chest hover to full scapular protraction.',
            sets: '4',
            reps: '8–15',
            tempo: '2-1-1-0',
            rest: '90s',
            media: ph('calisthenics', 'Standard Push-Up — strict floor pushing mechanics'),
            steps: [
              'Set hands just beneath shoulders, squeeze glutes and thighs, and tuck ribs down smoothly.',
              'Lower entire torso as one unit for 2 seconds with elbows ~45° until chest nearly touches floor.',
              'Press steadily back up and gently protract shoulder blades at top.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Core', 'Serratus Anterior'],
            mistakes: [
              'Dropping hips toward floor or bending head forward first.',
              'Flaring elbows out 90° from ribcage.',
              'Cutting depth 3 inches short of chest hover.',
            ],
            regression: 'Incline Push-Up or Knee Push-Up',
            progression: 'Diamond Push-Up -> Decline Push-Up -> Archer Push-Up',
          },
          {
            id: 'cal-int-pullup',
            name: 'Strict Pull-Up',
            cue: 'Begin from full dead hang; drive elbows toward sides until chin clears bar cleanly.',
            sets: '4',
            reps: '5–10',
            tempo: '2-1-1-0',
            rest: '120s',
            media: ph('calisthenics', 'Strict Pull-Up — bodyweight vertical pull'),
            steps: [
              'Take a shoulder-width overhand grip, hang with straight arms, and engage core lightly forward.',
              'Depress shoulders away from ears, then pull chest upward cleanly until chin passes bar.',
              'Control a full 2-second descent back to complete straight-arm hang.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Biceps Brachii'],
            secondaryMuscles: ['Rhomboids', 'Lower Trapezius', 'Forearms'],
            mistakes: [
              'Kipping knees upward on tough reps.',
              'Cutting bottom extension short to pump reps faster.',
              'Rounding shoulders forward at top of bar.',
            ],
            regression: 'Band-Assisted Pull-Up',
            progression: 'Weighted Pull-Up',
          },
          {
            id: 'cal-int-dip',
            name: 'Parallel Bar Dip',
            cue: 'Keep shoulders depressed away from ears; lower smoothly to 90° elbow bend.',
            sets: '3',
            reps: '6–12',
            tempo: '2-1-1-0',
            rest: '120s',
            media: ph('calisthenics', 'Parallel Bar Dip — vertical pressing base'),
            steps: [
              'Support yourself at top of parallel bars with straight arms and depressed shoulders.',
              'Lean chest very slightly forward, bend elbows backward cleanly until upper arms reach parallel.',
              'Press steadily back up to full top lockout without swinging legs.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Core'],
            mistakes: [
              'Shrugging shoulders up around neck as chest drops.',
              'Dropping fast and bouncing off shoulder capsules.',
              'Swinging legs forward/backward.',
            ],
            regression: 'Bench Dip or Band-Assisted Parallel Bar Dip',
            progression: 'Ring Dip or Weighted Dip',
            safetyNote: 'Stop at 90° elbow angle if deep dips irritate front shoulder.',
          },
          {
            id: 'cal-int-split',
            name: 'Bulgarian Split Squat',
            cue: 'Control front knee straight forward; keep ~80% weight on lead leg.',
            sets: '3 / side',
            reps: '8–12',
            tempo: '3-1-1-0',
            rest: '90s',
            media: ph('calisthenics', 'Bulgarian Split Squat — unilateral lower calisthenics'),
            steps: [
              'Rest top of back foot softly on a low box/bench behind you and take a comfortable front stride.',
              'Lower back knee smoothly toward mat for 3 seconds keeping torso gently pitched forward.',
              'Pause 1 second near bottom, then drive firmly through front mid-foot to stand.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
            secondaryMuscles: ['Gluteus Medius', 'Core'],
            mistakes: [
              'Pushing predominantly off back foot toes.',
              'Standing on a tightrope line causing wobble instead of hip-width foot track.',
              'Front knee collapsing inward.',
            ],
            regression: 'Bodyweight Split Squat (both feet flat on floor)',
            progression: 'Hold Dumbbells for Weighted Split Squat',
          },
        ],
      },
      Advanced: {
        summary: 'Freestanding Handstand practice, Tuck Front Lever, Full L-Sit, Archer/Ring Push-Ups & Weighted Pull-Ups/Dips.',
        warmup:
          '7 min: full wrist prep (3 min), hollow hold, scapular pull-ups, light tuck lean 10s.',
        cooldown:
          '5 min: forearm/pec stretch, ring hang decompression, slow nasal breathing.',
        exercises: [
          {
            id: 'cal-adv-hs',
            name: 'Freestanding Handstand Practice',
            cue: 'Press fingers gently to balance slight over-balance; keep ribs and glutes aligned.',
            sets: '5',
            reps: '10–20s holds',
            tempo: '',
            rest: '120s',
            media: ph('calisthenics', 'Freestanding Handstand Practice — vertical balance'),
            steps: [
              'Perform chest-to-wall alignment taps or light kick-ups near wall so safety bail is effortless.',
              'Stack wrists, shoulders, hips, and heels vertically while squeezing glutes lightly.',
              'Use subtle finger pressure (pushing knuckles down) to save balance for 10–20s clean attempts.',
            ],
            primaryMuscles: ['Deltoids', 'Triceps', 'Wrist Flexors'],
            secondaryMuscles: ['Core', 'Upper Trapezius', 'Serratus Anterior'],
            mistakes: [
              'Trying to balance by bending elbows instead of adjusting through fingertips/palms.',
              'Arching lower back loudly rather than tucking tailbone lightly.',
              'Refusing to bail gracefully onto feet via controlled quarter-turn exit.',
            ],
            regression: 'Wall Handstand Hold with subtle heel pulls',
            progression: 'Clean 30s Freestanding Hold -> Handstand Shoulder Taps',
            safetyNote: 'Practice near open space with a mastered side-step exit on every attempt.',
          },
          {
            id: 'cal-adv-lever',
            name: 'Tuck Front Lever',
            cue: 'Lock elbows completely straight; depress and pull bar downward toward hips.',
            sets: '4',
            reps: '10–15s hold',
            tempo: '',
            rest: '120s',
            media: ph('calisthenics', 'Tuck Front Lever — straight-arm pulling skill'),
            steps: [
              'Hang inverted briefly on bar or rings, then lower hips slowly until back stays completely horizontal.',
              'Tuck knees tightly toward chest while pulling straight arms down strongly with lats.',
              'Hold flat horizontal back position cleanly for 10–15s without rounding knees below hips.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Core', 'Posterior Deltoids'],
            secondaryMuscles: ['Rhomboids', 'Triceps (Long Head)', 'Forearms'],
            mistakes: [
              'Allowing hips to sag below shoulder height.',
              'Bending elbows into a pseudo pull-up hold.',
              'Rolling shoulders upward into neck tension.',
            ],
            regression: 'Tuck Front Lever Negatives (3–5s slow lower)',
            progression: 'Advanced Tuck Front Lever (knees shifted past hips)',
          },
          {
            id: 'cal-adv-lsit',
            name: 'L-Sit',
            cue: 'Lock knees straight, point toes, and hold legs horizontally on parallettes.',
            sets: '4',
            reps: '10–20s hold',
            tempo: '',
            rest: '90s',
            media: ph('calisthenics', 'L-Sit on Parallettes — full straight-leg compression hold'),
            steps: [
              'Set hands solidly on tall parallettes beside hips with shoulders pressed forcefully downward.',
              'Extend both knees completely straight and point toes cleanly forward to horizontal 90° height.',
              'Hold steady 10–20 seconds breathing smoothly with locked elbows.',
            ],
            primaryMuscles: ['Rectus Abdominis', 'Hip Flexors', 'Lower Trapezius'],
            secondaryMuscles: ['Quadriceps', 'Triceps', 'Serratus Anterior'],
            mistakes: [
              'Allowing knees to unlock slightly or ankles to sag below horizontal.',
              'Shrugging shoulders up around ears under fatigue.',
              'Leaning torso far backward instead of pressing hands firmly down beside hips.',
            ],
            regression: 'Tuck L-Sit or One-Leg Extended L-Sit',
            progression: 'Floor L-Sit -> High V-Sit',
          },
          {
            id: 'cal-adv-archer',
            name: 'Archer Push-Up',
            cue: 'Shift chest over working arm; extend opposite support arm cleanly straight.',
            sets: '4',
            reps: '6–8 / side',
            tempo: '2-1-1-0',
            rest: '90s',
            media: ph('calisthenics', 'Archer Push-Up — unilateral push-up strength'),
            steps: [
              'Set hands wide outside shoulder width in a rigid plank with core braced tightly.',
              'Bend one elbow smoothly down over its wrist for 2s while gliding straight across to lock out the opposite arm.',
              'Pause lightly over the working hand, then drive evenly back to top center.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Core', 'Obliques'],
            mistakes: [
              'Twisting hips wildly open instead of facing belly button at floor.',
              'Bending the straight assisting arm heavily.',
              'Sagging lower spine midway down.',
            ],
            regression: 'Decline Push-Up or Standard Push-Up',
            progression: 'Pseudo Planche Push-Up (hands turned out near waist)',
          },
          {
            id: 'cal-adv-ringpush',
            name: 'Ring Push-Up',
            cue: 'Keep straps off upper arms; turn rings subtly outward (RTO) at top lockout.',
            sets: '3',
            reps: '8–12',
            tempo: '3-1-1-0',
            rest: '90s',
            media: ph('calisthenics', 'Ring Push-Up — unstable gymnastic horizontal press'),
            steps: [
              'Set wooden rings just above mat height, enter strict plank gripping handles firmly.',
              'Lower chest slowly between rings for 3 seconds keeping elbows tucked ~45° without scraping arms on straps.',
              'Press forcefully back up and rotate thumbs slightly outward at top.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii', 'Serratus Anterior'],
            secondaryMuscles: ['Anterior Deltoids', 'Core'],
            mistakes: [
              'Rings flaring wide uncontrollably away from torso.',
              'Hips sagging between straps.',
              'Leaning arms into webbing for cheat stability.',
            ],
            regression: 'Elevated Ring Push-Up',
            progression: 'Feet-Elevated Ring Push-Up',
          },
          {
            id: 'cal-adv-wpull',
            name: 'Weighted Pull-Up',
            cue: 'Pull cleanly to upper chest with belt weight; zero kipping.',
            sets: '4',
            reps: '5–8',
            tempo: '2-1-1-0',
            rest: '150s',
            media: ph('calisthenics', 'Weighted Pull-Up — heavy vertical pull progression'),
            steps: [
              'Hang cleanly from straight arms wearing a stable dip belt or weight vest.',
              'Depress shoulder blades first, then drive elbows downward until collarbone meets bar height.',
              'Pause 1 second at top and control descent cleanly down to full hang.',
            ],
            primaryMuscles: ['Latissimus Dorsi', 'Biceps Brachii'],
            secondaryMuscles: ['Lower Trapezius', 'Rhomboids', 'Forearms'],
            mistakes: [
              'Cutting bottom stretch short before elbows lock.',
              'Swinging weight forward to clear chin.',
            ],
            regression: 'Strict Pull-Up',
            progression: 'Progressive belt load (+2.5 kg jumps) or Wide-Grip Pull-Up',
          },
          {
            id: 'cal-adv-ringdip',
            name: 'Ring Dip',
            cue: 'Pin rings close beside ribs throughout descent; turn rings slightly out at top.',
            sets: '3',
            reps: '6–10',
            tempo: '3-1-1-0',
            rest: '120s',
            media: ph('calisthenics', 'Ring Dip — advanced ring stabilization & press'),
            steps: [
              'Lock out firmly above wooden rings with rings pulled in tight alongside hips.',
              'Descend cleanly for 3 seconds until biceps lightly brush rings (90° elbow bend).',
              'Drive smoothly up without shaking and squeeze rings outward slightly at top.',
            ],
            primaryMuscles: ['Lower Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Core', 'Stabilizers'],
            mistakes: [
              'Letting rings wander wide out from ribs, risking shoulder strain.',
              'Collapsing upper body forward unsteadily at bottom.',
            ],
            regression: 'Parallel Bar Dip or Ring Support Hold',
            progression: 'Weighted Ring Dip',
            safetyNote: 'Master a steady 30s Rings-Turned-Out Support Hold before attempting full Ring Dips.',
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
      'Controlled mat repertoire building spinal articulation, pelvic stability, and postural endurance (6–12 controlled reps per move). Emphasizes pelvic-floor lift, transverse abdominis wrapping, and neutral spine.',
    focusTags: ['Deep Core', 'Posture', 'Pelvic Stability'],
    formatNote:
      'Cue: Gentle pelvic-floor lift + transverse abdominis wrap ("zip up" low belly) with neutral pelvis · 6–12 controlled reps per exercise.',
    safetyNote:
      `${UNIVERSAL_SAFETY_NOTICE} If you are hypermobile, work to muscular control rather than end range; avoid deep supine work or strong abdominal crunching later in pregnancy.`,
    sessionInfo: {
      duration: '50 min',
      frequency: '2–4x / week',
      equipment: 'Thick Pilates mat, Pilates ring / light ball, optional studio reformer',
    },
    levels: {
      Beginner: {
        summary: 'Neutral pelvis awareness, tabletop core stability, and gentle spinal articulation.',
        warmup:
          '5 min: supine neutral-pelvis breathing, pelvic clocks, arm arcs, knee folds.',
        cooldown:
          '5 min: supported child’s pose, gentle cat-cow stretch, 3 slow lateral rib breaths.',
        exercises: [
          {
            id: 'pil-beg-hundred',
            name: 'The Hundred (Tabletop Knees)',
            cue: 'Keep ribs knitted down and low back neutral; pump crisply from shoulders.',
            sets: '1',
            reps: '60–100 pumps (5 in / 5 out)',
            tempo: '',
            rest: '30s',
            media: ph('pilates', 'The Hundred — breath & deep core endurance'),
            steps: [
              'Lie supine on mat with knees stacked cleanly over hips in tabletop (90/90) and pelvis neutral.',
              'Exhale to draw low belly gently inward and hover head/shoulder tips slightly off mat.',
              'Pump arms crisply beside hips while inhaling 5 counts and exhaling 5 counts for 6–10 breath cycles.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Rectus Abdominis'],
            secondaryMuscles: ['Neck Flexors', 'Shoulders'],
            mistakes: [
              'Tucking chin harshly into chest or letting belly dome upward.',
              'Letting knees drift past hips causing lower back to arch.',
              'Holding breath instead of pulsing cleanly 5 in / 5 out.',
            ],
            regression: 'Keep head down on a folded towel with feet flat on mat',
            progression: 'The Hundred (45° Legs)',
            safetyNote: 'Place head gently on mat if neck tires before abdominals.',
          },
          {
            id: 'pil-beg-rollup',
            name: 'Half Roll-Back',
            cue: 'Articulate vertebra by vertebra; keep pelvic floor engaged without hip gripping.',
            sets: '2',
            reps: '6–8 slow reps',
            tempo: '3-1-3-0',
            rest: '30s',
            media: ph('pilates', 'Half Roll-Back — controlled spinal articulation prep'),
            steps: [
              'Sit tall with knees bent, feet planted hip-width on mat, and arms reaching softly forward.',
              'Exhale, lift pelvic floor slightly, and curl tailbone back halfway down toward the mat.',
              'Inhale pause smoothly for 1s, then exhale scooping deep core forward back upright.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Spinal Flexors'],
            secondaryMuscles: ['Pelvic Floor', 'Hip Flexors'],
            mistakes: [
              'Pulling upward with shoulders/neck instead of abdominal scoop.',
              'Letting feet lift off the mat during rollback.',
              'Hinging stiffly at hips rather than curling lumbar segment by segment.',
            ],
            regression: 'Lightly hold backs of thighs for guided roll-up',
            progression: 'Full Roll-Up',
          },
          {
            id: 'pil-beg-circles',
            name: 'Single-Leg Circles',
            cue: 'Anchor opposite hip bone steady to mat; draw clean dinner-plate circles.',
            sets: '2',
            reps: '6 each way / leg',
            tempo: '',
            rest: '20s',
            media: ph('pilates', 'Single-Leg Circles — quiet pelvic stability'),
            steps: [
              'Lie supine with one knee bent (foot flat for stability) and extend working leg softly skyward.',
              'Wrap transverse abdominis inward to anchor both hip bones level on the mat.',
              'Draw 6 slow circles in each direction without letting pelvis wobble.',
            ],
            primaryMuscles: ['Hip Flexors', 'Transverse Abdominis'],
            secondaryMuscles: ['Adductors', 'Gluteus Medius'],
            mistakes: [
              'Letting opposite hip lift off mat as leg circles outward.',
              'Drawing huge circles too fast to control pelvic stillness.',
              'Locking knee harshly upward.',
            ],
            regression: 'Soften working knee slightly to ease hamstring pull',
            progression: 'Single-Leg Circles with straight bottom leg',
          },
          {
            id: 'pil-beg-stretch',
            name: 'Single-Leg Stretch',
            cue: 'Slide shoulder tips off mat; reach extended leg forward with ribs steady.',
            sets: '2',
            reps: '8 pairs',
            tempo: '',
            rest: '30s',
            media: ph('pilates', 'Single-Leg Stretch — alternating leg core control'),
            steps: [
              'Curl upper shoulder tips off mat keeping low back steady against mat.',
              'Hold one shin lightly as opposite leg extends smoothly upward at ~45–60°.',
              'Alternate legs calmly with steady exhales across 8 clean pairs.',
            ],
            primaryMuscles: ['Rectus Abdominis', 'Transverse Abdominis'],
            secondaryMuscles: ['Hip Flexors', 'Pelvic Stabilizers'],
            mistakes: [
              'Dropping torso up and down as legs switch.',
              'Extending leg too low so lower back arches off mat.',
            ],
            regression: 'Keep head resting comfortably on mat and extend legs higher',
            progression: 'Single-Leg Stretch (10 pairs) + Criss-Cross',
          },
          {
            id: 'pil-beg-swan',
            name: 'Swan Prep',
            cue: 'Slide shoulder blades down back; lengthen chest forward rather than crunching neck.',
            sets: '3',
            reps: '6–8',
            tempo: '2-1-2-0',
            rest: '30s',
            media: ph('pilates', 'Swan Prep — upper-back extension & posture balance'),
            steps: [
              'Lie prone with hands beside ribs, elbows hugging sides, and deep belly lifted lightly off mat.',
              'Inhale and glide upper back into a smooth thoracic lift keeping lowest ribs anchored.',
              'Pause 1 second with long neck, then lower smoothly under control.',
            ],
            primaryMuscles: ['Thoracic Extensors', 'Rhomboids'],
            secondaryMuscles: ['Glutes', 'Transverse Abdominis'],
            mistakes: [
              'Pushing aggressively into palms to force a low-back crunch.',
              'Lifting chin backward and pinching cervical spine.',
              'Letting shoulders creep up into ears.',
            ],
            regression: 'Forearm Sphinx Hold for gentle upper-back activation',
            progression: 'Swan Dive Prep (longer smooth arc)',
          },
          {
            id: 'pil-beg-sidelying',
            name: 'Side-Lying Series',
            cue: 'Lift bottom waist softly off mat ("mouse house") so ribs stay stacked.',
            sets: '2',
            reps: '10–12 / side',
            tempo: '2-1-2-0',
            rest: '20s',
            media: ph('pilates', 'Side-Lying Series — lateral glute & core stability'),
            steps: [
              'Lie stacked cleanly on one side with hips directly vertically aligned and slight gap beneath lower waist.',
              'Bend knees softly (Clamshells) or extend top leg cleanly in line with torso.',
              'Lift and lower top leg smoothly 10–12 reps without rolling pelvis backward.',
            ],
            primaryMuscles: ['Gluteus Medius', 'Obliques'],
            secondaryMuscles: ['Transverse Abdominis', 'Adductors'],
            mistakes: [
              'Rolling top hip backward just to lift leg higher.',
              'Sinking waist flat onto floor and collapsing posture.',
            ],
            regression: 'Keep both knees bent at 90° for shorter lever Clamshells',
            progression: 'Straight-Leg Side-Lying Lift & Small Circles',
          },
        ],
      },
      Intermediate: {
        summary: 'Classical Full Roll-Up, 45° Hundred, Criss-Cross oblique control, and Plank to Pike.',
        warmup:
          '5 min: neutral breath check, pelvic tilts, thoracic side-openers, cat-cow.',
        cooldown:
          '5 min: swan resting stretch, knees-to-chest rock, relaxed abdominal breathing.',
        exercises: [
          {
            id: 'pil-int-hundred',
            name: 'The Hundred',
            cue: 'Draw transverse abdominis inward so lower belly stays flat at 45° legs.',
            sets: '1',
            reps: '100 pumps (5 in / 5 out)',
            tempo: '',
            rest: '30s',
            media: ph('pilates', 'The Hundred — 45-degree leg extension'),
            steps: [
              'Zip inner thighs lightly together and extend legs out to ~45° holding neutral pelvis.',
              'Curl shoulder blades off mat with long arms hovering parallel to floor.',
              'Pump firmly from shoulders for 10 full 10-count breath cycles.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Rectus Abdominis'],
            secondaryMuscles: ['Hip Flexors', 'Adductors'],
            mistakes: [
              'Dropping legs lower than abdominal brace can support cleanly.',
              'Shrugging shoulders awkwardly toward ears.',
            ],
            regression: 'Tabletop Knees Hundred',
            progression: 'The Hundred (Low Hover 20°)',
          },
          {
            id: 'pil-int-rollup',
            name: 'Roll-Up',
            cue: 'Exhale calmly through sticking point; keep heels anchored gently onto mat.',
            sets: '2',
            reps: '6–8',
            tempo: '4-1-4-0',
            rest: '30s',
            media: ph('pilates', 'Roll-Up — segmental spinal articulation'),
            steps: [
              'Lie supine with legs long together and arms reaching toward ceiling.',
              'Inhale lift head/shoulders; exhale engage low belly to curl smoothly over legs without jerking.',
              'Articulate vertebrae individually back down over 4 full seconds keeping heels quiet.',
            ],
            primaryMuscles: ['Rectus Abdominis', 'Transverse Abdominis'],
            secondaryMuscles: ['Spinal Flexors', 'Pelvic Floor'],
            mistakes: [
              'Swinging arms rapidly to whip past the low-back sticking point.',
              'Lifting heels completely off mat mid-ascent.',
            ],
            regression: 'Half Roll-Back or light resistance band around soles',
            progression: 'Slow Roll-Up (5s eccentric)',
          },
          {
            id: 'pil-int-circles',
            name: 'Single-Leg Circles',
            cue: 'Keep bottom leg flat to mat and pelvis steady like a level spirit bubble.',
            sets: '2',
            reps: '8 each way / leg',
            tempo: '',
            rest: '20s',
            media: ph('pilates', 'Full Single-Leg Circles — hip mobility & pelvic lock'),
            steps: [
              'Press straight support leg smoothly into floor and point working leg cleanly upward.',
              'Sweep smooth circular arcs across body, down, and wide within stable pelvic range.',
              'Complete 8 circles each direction per leg with steady breath.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Hip Flexors'],
            secondaryMuscles: ['Pelvic Floor', 'Quadriceps'],
            mistakes: [
              'Opposite buttock rocking upward to enlarge the circle.',
              'Rushing circles rapidly.',
            ],
            regression: 'Bent bottom leg on mat',
            progression: 'Slightly wider amplitude keeping pelvis silent',
          },
          {
            id: 'pil-int-stretch',
            name: 'Single-Leg Stretch',
            cue: 'Keep chest curled steadily forward without neck pulling as legs switch cleanly.',
            sets: '2',
            reps: '10 pairs',
            tempo: '',
            rest: '30s',
            media: ph('pilates', 'Single-Leg Stretch — mid-range endurance'),
            steps: [
              'Hover upper shoulder tips smoothly off mat and keep pelvis locked neutral.',
              'Switch legs smoothly for 10 clean pairs exhaling smoothly on each knee draw.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Rectus Abdominis'],
            secondaryMuscles: ['Hip Flexors', 'Pelvic Floor'],
            mistakes: [
              'Bouncing shoulders downward as legs exchange.',
              'Allowing lower spine to lift off mat.',
            ],
            regression: 'Higher leg reach angle (60°)',
            progression: 'Continuous transition straight into Criss-Cross',
          },
          {
            id: 'pil-int-crisscross',
            name: 'Criss-Cross',
            cue: 'Rotate armpit cleanly toward opposite knee; keep elbows wide without neck pulling.',
            sets: '2',
            reps: '8–10 pairs',
            tempo: '2-1-2-0',
            rest: '30s',
            media: ph('pilates', 'Criss-Cross — rotational oblique stability'),
            steps: [
              'Cup fingertips lightly behind head with wide elbows and knees stacked in tabletop.',
              'Exhale and twist ribcage smoothly toward bent knee while extending opposite leg forward.',
              'Pause 1 second at peak rotation before flowing cleanly to second side.',
            ],
            primaryMuscles: ['Obliques', 'Transverse Abdominis'],
            secondaryMuscles: ['Rectus Abdominis', 'Hip Flexors'],
            mistakes: [
              'Pulling elbows inward across the face to touch knee falsely.',
              'Rocking pelvis sharply side-to-side.',
            ],
            regression: 'Rest shoulder tips down briefly between pairs',
            progression: '12 Continuous Slow Pairs',
          },
          {
            id: 'pil-int-pike',
            name: 'Plank to Pike',
            cue: 'Draw deep core upward to float hips into Pike, then glide quietly back to long plank.',
            sets: '3',
            reps: '6–10',
            tempo: '3-1-3-0',
            rest: '45s',
            media: ph('pilates', 'Plank to Pike — full-body core integration'),
            steps: [
              'Set a strong forearm or high plank on mat with shoulders packed over wrists/elbows.',
              'Exhale and scoop transverse abdominis cleanly to lift hips high into inverted V Pike.',
              'Hold 1 second calmly, then glide smoothly back to a neutral long plank without sag.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Serratus Anterior'],
            secondaryMuscles: ['Shoulders', 'Hamstrings'],
            mistakes: [
              'Dropping lower back below neutral plank line on return.',
              'Using shoulder momentum rather than core pull.',
            ],
            regression: 'Hold Forearm Plank (3 x 30s)',
            progression: '3 x 8–12 Slow Plank to Pike',
          },
        ],
      },
      Advanced: {
        summary: 'Sustained lever angles, Slow Roll-Up, Swan Dive Prep, and crisp Plank to Pike.',
        warmup:
          '5 min: hundred prep breathing, spinal articulation cat-cow, scapular push-ups.',
        cooldown:
          '5 min: extended child’s pose, supine hamstring release, calm lateral rib breaths.',
        exercises: [
          {
            id: 'pil-adv-hundred',
            name: 'The Hundred (Low Hover)',
            cue: 'Maintain flat neutral lumbar spine even with heels lowered toward ~20°.',
            sets: '1',
            reps: '100 pumps',
            tempo: '',
            rest: '20s',
            media: ph('pilates', 'The Hundred Low Hover — advanced midline brace'),
            steps: [
              'Zip thighs together and lower legs cleanly to ~20° while anchoring lower back neutral.',
              'Maintain strong arm pumps across 10 full breath cycles (5 in / 5 out) with zero neck crunch.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Rectus Abdominis'],
            secondaryMuscles: ['Hip Flexors', 'Adductors'],
            mistakes: [
              'Letting lower back arch upward off the mat under lever load.',
              'Shortening breaths when core fatigues.',
            ],
            regression: 'Raise heels back up to 45°',
            progression: 'Squeeze light Pilates ring between ankles',
          },
          {
            id: 'pil-adv-rollup',
            name: 'Slow Roll-Up',
            cue: 'Peel off and articulate every lumbar vertebra down with 4s control.',
            sets: '3',
            reps: '6–8',
            tempo: '4-1-4-0',
            rest: '25s',
            media: ph('pilates', 'Slow Roll-Up — deep eccentric spine control'),
            steps: [
              'Curl forward with steady exhale keeping shoulders relaxed and heels pinned softly.',
              'Spend 4 full seconds rolling individually back down onto the mat with zero momentum.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Rectus Abdominis'],
            secondaryMuscles: ['Pelvic Floor', 'Spinal Mobilizers'],
            mistakes: [
              'Dropping suddenly through lumbar curve on descent.',
              'Using chin or upper shoulders to force lift.',
            ],
            regression: 'Standard Roll-Up',
            progression: 'Hold light Pilates ring overhead continuously',
          },
          {
            id: 'pil-adv-stretch',
            name: 'Single-Leg Stretch',
            cue: 'Maintain low-hover leg reach while holding steady neutral spine.',
            sets: '2',
            reps: '10–12 pairs',
            tempo: '',
            rest: '20s',
            media: ph('pilates', 'Single-Leg Stretch — continuous lower-angle control'),
            steps: [
              'Hold steady upper-thoracic curl while extending free leg lower (~30°) cleanly.',
              'Maintain silent pelvis across 10–12 controlled pairs.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Rectus Abdominis'],
            secondaryMuscles: ['Hip Flexors', 'Pelvic Floor'],
            mistakes: [
              'Rushing leg switches blindly.',
              'Dropping upper chest curl when core tires.',
            ],
            regression: 'Higher extended leg angle (45°)',
            progression: 'Double-Leg Stretch (6–8 controlled reps)',
          },
          {
            id: 'pil-adv-crisscross',
            name: 'Criss-Cross',
            cue: 'Keep elbows wide and chest curled; pause 2s cleanly at every rotation.',
            sets: '2',
            reps: '10–12 pairs',
            tempo: '2-2-2-0',
            rest: '25s',
            media: ph('pilates', 'Criss-Cross — paused oblique endurance'),
            steps: [
              'Rotate armpit smoothly toward opposite knee while extending opposing leg long at 30°.',
              'Hold steady 2-second rotation pause without twisting hips.',
            ],
            primaryMuscles: ['Obliques', 'Transverse Abdominis'],
            secondaryMuscles: ['Rectus Abdominis', 'Hip Flexors'],
            mistakes: [
              'Tugging head upward with interlocked fingers.',
              'Rushing tempo through fatigue.',
            ],
            regression: '0s pause Intermediate Criss-Cross',
            progression: 'Slower 3s isometric pause per side',
          },
          {
            id: 'pil-adv-swandive',
            name: 'Swan Dive Prep',
            cue: 'Keep belly scooped lightly off mat while lifting chest cleanly.',
            sets: '3',
            reps: '6–8',
            tempo: '3-1-3-0',
            rest: '30s',
            media: ph('pilates', 'Swan Dive Prep — dynamic posterior chain extension'),
            steps: [
              'Lift chest cleanly into balanced thoracic arch keeping lower belly wrapped inward.',
              'Hold active glute-hamstring tone and lower smoothly down with long neck.',
            ],
            primaryMuscles: ['Thoracic Extensors', 'Gluteus Maximus'],
            secondaryMuscles: ['Hamstrings', 'Transverse Abdominis'],
            mistakes: [
              'Dumping hinge weight awkwardly into lower back.',
              'Collapsing shoulders into ears.',
            ],
            regression: 'Swan Prep',
            progression: 'Smooth Rocking Swan Dive (6 reps)',
          },
          {
            id: 'pil-adv-pike',
            name: 'Plank to Pike',
            cue: 'Pause 2s at peak Pike; glide smoothly back without dropping hips.',
            sets: '3',
            reps: '8–12',
            tempo: '3-2-3-0',
            rest: '40s',
            media: ph('pilates', 'Plank to Pike — full lever core control'),
            steps: [
              'Hold straight-arm plank with serratus engaged cleanly into the mat.',
              'Pull hips smoothly overhead into Pike, pause 2 full seconds, and return cleanly.',
            ],
            primaryMuscles: ['Transverse Abdominis', 'Serratus Anterior'],
            secondaryMuscles: ['Shoulders', 'Hamstrings'],
            mistakes: [
              'Letting pelvis sag past neutral plank line.',
              'Shrugging traps at top Pike.',
            ],
            regression: '6–8 Pikes with 0s pause',
            progression: 'Single-Leg Lift Plank to Pike',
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
      'Low-impact conditioning blocks (1:1 and 2:1 work-to-rest: 30:30, 40:20, or Tabata 20:10 x 8). Supports cardiovascular work capacity without high-impact jumping. Capped at 2–3 hard HIIT days per week.',
    focusTags: ['Aerobic Power', 'Low-Impact', 'Work Capacity'],
    formatNote:
      'Structure: 5-min warm-up · 4–8 rounds per block (30:30, 40:20, or Tabata 20:10 x 8) · 5-min cool-down. Max 2–3 hard HIIT days/week.',
    safetyNote:
      `${UNIVERSAL_SAFETY_NOTICE} Stop immediately if you feel dizzy or lightheaded. Step-out and incline scaling are available on every round.`,
    sessionInfo: {
      duration: '45–50 min',
      frequency: '2–3x / week max (with recovery days)',
      equipment: 'Mat, stationary bike or rower, box/bench for incline scaling, timer',
    },
    levels: {
      Beginner: {
        summary: '30s work : 30s rest (1:1) blocks prioritizing smooth rhythm and zero jumping.',
        warmup:
          '5 min: shoulder circles, brisk marching in place, 10 bodyweight squats, cat-cow.',
        cooldown:
          '5 min: slow nasal walking recovery until breathing settles, standing quad & calf stretches.',
        exercises: [
          {
            id: 'hiit-beg-march',
            name: 'Marching High Knees',
            cue: 'Drive knee toward hip height at brisk cadence with quiet, soft footfalls.',
            sets: '4 rounds',
            reps: '30s work',
            tempo: '',
            rest: '30s',
            media: ph('hiit', 'Marching High Knees — low-impact interval'),
            steps: [
              'Stand tall with core braced lightly and opposite elbow bent cleanly.',
              'Alternate driving knees toward hip level briskly while stepping quietly (no jumping).',
              'Maintain steady exhale cadence for 30s, then recover 30s calmly walking.',
            ],
            primaryMuscles: ['Hip Flexors', 'Cardiovascular System'],
            secondaryMuscles: ['Calves', 'Core'],
            mistakes: [
              'Leaning upper chest backward just to lift knees higher.',
              'Holding breath rigidly during brisk cadence.',
            ],
            regression: 'Lower knee height at steady comfortable walk cadence',
            progression: '5 rounds at 40s work / 20s rest',
            safetyNote: 'Stop and step aside if dizziness occurs.',
          },
          {
            id: 'hiit-beg-lunge',
            name: 'Step-Back Lunges',
            cue: 'Step back quietly over hip-width tracks; drive upright through front full foot.',
            sets: '4 rounds',
            reps: '30s work',
            tempo: '',
            rest: '30s',
            media: ph('hiit', 'Step-Back Lunges — low-impact lower interval'),
            steps: [
              'Stand hip-width apart and step one foot softly back into a balanced lunge.',
              'Keep front knee aligned smoothly over mid-foot and torso tall.',
              'Alternate legs continuously for 30s without slamming knees down.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus'],
            secondaryMuscles: ['Core', 'Hamstrings'],
            mistakes: [
              'Stepping back on a tightrope line causing wobble.',
              'Front knee drifting inward as legs alternate.',
            ],
            regression: 'Shallow lunge depth with fingertip balance near wall',
            progression: '5 rounds at 40s work / 20s rest',
            safetyNote: 'Use a padded mat beneath back knee if knee sensitivity occurs.',
          },
          {
            id: 'hiit-beg-squatreach',
            name: 'Squat to Reach',
            cue: 'Sit hips back cleanly, then exhale upright sweeping arms overhead.',
            sets: '4 rounds',
            reps: '30s work',
            tempo: '',
            rest: '30s',
            media: ph('hiit', 'Squat to Reach — full-body rhythmic conditioning'),
            steps: [
              'Stand shoulder-width apart and lower smoothly into a comfortable squat.',
              'Drive cleanly upright through heels and sweep both arms softly overhead without arching low back.',
              'Keep breathing steady across all 30s without ballistic bouncing.',
            ],
            primaryMuscles: ['Quadriceps', 'Gluteus Maximus', 'Shoulders'],
            secondaryMuscles: ['Core', 'Cardiovascular System'],
            mistakes: [
              'Cutting squat depth into a partial forward lean under fatigue.',
              'Over-arching low back when reaching overhead.',
            ],
            regression: 'Squat to Bench Target without overhead reach',
            progression: '5 rounds at 40s work / 20s rest',
          },
          {
            id: 'hiit-beg-inclinepush',
            name: 'Incline Push-Up Intervals',
            cue: 'Keep rigid plank against bench; prioritize clean reps over speed.',
            sets: '4 rounds',
            reps: '30s work (8–12 reps)',
            tempo: '2-0-1-0',
            rest: '30s',
            media: ph('hiit', 'Incline Push-Up Intervals — scaled conditioning push'),
            steps: [
              'Place hands cleanly on sturdy bench/box and lock into a straight plank.',
              'Lower chest smoothly to bench edge with elbows ~45° and press up on steady exhales.',
              'Rest hands off bench during the 30s recovery window.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps Brachii'],
            secondaryMuscles: ['Anterior Deltoids', 'Core'],
            mistakes: [
              'Sagging lower hips as round 3–4 fatigues.',
              'Rushing half-reps instead of full depth.',
            ],
            regression: 'Wall Push-Up or Knee Push-Up Intervals',
            progression: 'Standard Push-Up Intervals (4 x 30:30)',
          },
          {
            id: 'hiit-beg-boxing',
            name: 'Shadow Boxing',
            cue: 'Rotate hips smoothly behind light crisp jab-cross punches; stay grounded.',
            sets: '4 rounds',
            reps: '30s work',
            tempo: '',
            rest: '30s',
            media: ph('hiit', 'Shadow Boxing — zero-impact upper & aerobic burst'),
            steps: [
              'Set a balanced athletic stance with elbows tucked lightly near ribs and hands near cheekbones.',
              'Snap light, crisp jab-cross punches exhaling sharply with every strike without over-extending elbows.',
              'Pivot rear heel softly rather than bouncing vertically off the floor.',
            ],
            primaryMuscles: ['Shoulders', 'Core', 'Cardiovascular System'],
            secondaryMuscles: ['Obliques', 'Upper Back'],
            mistakes: [
              'Dropping hands low or snapping elbows violently into locked hyperextension.',
              'Holding breath during punch combinations.',
            ],
            regression: 'Moderate rhythm jab-cross standing tall',
            progression: 'Tabata 20:10 x 8 Shadow Boxing',
          },
        ],
      },
      Intermediate: {
        summary: '5 rounds of 40s work / 20s rest across Bike/Rower Sprints, Lunges, Squat to Reach & Slow Climbers.',
        warmup:
          '5 min: brisk bike/march, world’s greatest stretch, 8 scapular push-ups.',
        cooldown:
          '5 min: easy 2-min spin/walk, child’s pose, box breathing (4-4-4-4).',
        exercises: [
          {
            id: 'hiit-int-bike',
            name: 'Bike Sprint Intervals',
            cue: 'Hold smooth high cadence with tall torso; save breath rhythm for final round.',
            sets: '5 rounds',
            reps: '40s hard',
            tempo: '',
            rest: '20s easy spin',
            media: ph('hiit', 'Bike Sprint Intervals — 40:20 joint-friendly power'),
            steps: [
              'Set saddle height so knee stays slightly bent (~25°) at bottom pedal stroke.',
              'Drive strongly at sustainable threshold wattage for 40s with relaxed neck/shoulders.',
              'Spin softly for 20s recovery between all 5 rounds.',
            ],
            primaryMuscles: ['Cardiovascular System', 'Quadriceps', 'Glutes'],
            secondaryMuscles: ['Calves', 'Hamstrings'],
            mistakes: [
              'Bouncing uncontrollably in saddle from setting resistance too light.',
              'Pacing round 1 unsustainably hard and crashing in round 4.',
            ],
            regression: '30:30 moderate bike intervals',
            progression: '6 x 40:20 Higher Target Watts',
            safetyNote: 'Slow down smoothly if lightheaded; stay seated until breathing settles.',
          },
          {
            id: 'hiit-int-lunge',
            name: 'Step-Back Lunges',
            cue: 'Keep torso upright and exhale crisply on every return step.',
            sets: '5 rounds',
            reps: '40s work',
            tempo: '',
            rest: '20s',
            media: ph('hiit', 'Step-Back Lunges — 40:20 lower stamina'),
            steps: [
              'Alternate clean rear lunge steps smoothly for 40 seconds with minimal pause at top.',
              'Keep front knee aligned over toes and drive cleanly through full front foot.',
            ],
            primaryMuscles: ['Quadriceps', 'Glutes'],
            secondaryMuscles: ['Hamstrings', 'Core'],
            mistakes: [
              'Cutting stride short as heart rate climbs.',
              'Front heel lifting on ascent.',
            ],
            regression: '30:30 step-back pace',
            progression: 'Hold light dumbbells at sides (40:20)',
          },
          {
            id: 'hiit-int-squatreach',
            name: 'Squat to Reach',
            cue: 'Sit cleanly to parallel and sweep arms overhead smoothly on each stand.',
            sets: '5 rounds',
            reps: '40s work',
            tempo: '',
            rest: '20s',
            media: ph('hiit', 'Squat to Reach — 40:20 metabolic rhythm'),
            steps: [
              'Maintain clean hip-crease depth on every squat followed by a controlled overhead reach.',
              'Keep pace sustainable across all 5 intervals.',
            ],
            primaryMuscles: ['Quadriceps', 'Glutes', 'Shoulders'],
            secondaryMuscles: ['Core', 'Cardiovascular System'],
            mistakes: [
              'Shortening squat depth after round 2.',
              'Flaring ribs out on overhead reach.',
            ],
            regression: '30:30 Squat to Reach',
            progression: '6 x 40:20 Squat to Reach',
          },
          {
            id: 'hiit-int-climber',
            name: 'Mountain Climbers (Slow)',
            cue: 'Keep hips completely level in plank; draw one knee slowly at a time toward chest.',
            sets: '5 rounds',
            reps: '40s work',
            tempo: '',
            rest: '20s',
            media: ph('hiit', 'Slow Mountain Climbers — zero-bounce trunk conditioning'),
            steps: [
              'Set a firm high plank on mat with hands stacked directly under shoulders.',
              'Draw one knee steadily toward chest over ~1s while keeping hips low and steady (zero bouncing).',
              'Return cleanly and alternate legs evenly for 40s.',
            ],
            primaryMuscles: ['Core', 'Hip Flexors', 'Shoulders'],
            secondaryMuscles: ['Serratus Anterior', 'Quadriceps'],
            mistakes: [
              'Bouncing hips violently upward on every switch.',
              'Letting shoulders drift behind wrists.',
            ],
            regression: 'Hands elevated on sturdy bench for Slow Climbers',
            progression: 'Tabata 20:10 x 8 Slow Mountain Climbers',
          },
          {
            id: 'hiit-int-plankpush',
            name: 'Plank-to-Push-Up',
            cue: 'Limit side-to-side hip sway; switch leading arm cleanly every rep.',
            sets: '4 rounds',
            reps: '30s work',
            tempo: '',
            rest: '30s',
            media: ph('hiit', 'Plank-to-Push-Up — upper & anti-rotation conditioning'),
            steps: [
              'Start from forearm plank with feet set slightly wider than hip-width for pelvic stability.',
              'Plant right hand directly under shoulder, press up via left hand to high plank, then reverse down cleanly.',
              'Alternate lead hand smoothly for 30s without rocking pelvis violently.',
            ],
            primaryMuscles: ['Core', 'Triceps', 'Shoulders'],
            secondaryMuscles: ['Obliques', 'Pectoralis Major'],
            mistakes: [
              'Swinging hips wildly left and right during arm transitions.',
              'Planting hands too far forward ahead of shoulders.',
            ],
            regression: 'Knee Plank-to-Push-Up',
            progression: 'Tabata 20:10 x 8 Plank-to-Push-Up',
          },
        ],
      },
      Advanced: {
        summary: '40:20 Rower repeats and crisp Tabata 20:10 x 8 blocks (max 2–3 sessions weekly).',
        warmup:
          '6 min: progressive bike/rower build, hip openers, 10 clean push-ups.',
        cooldown:
          '6 min: slow walk/spin until heart rate settles, supine twists, calm nasal breaths.',
        exercises: [
          {
            id: 'hiit-adv-rower',
            name: 'Rower Sprint Intervals',
            cue: 'Push cleanly through heels first, hinge slightly, then finish pull with flat back.',
            sets: '6 rounds',
            reps: '40s hard',
            tempo: '',
            rest: '20s',
            media: ph('hiit', 'Rower Sprint Intervals — 6 x 40:20 aerobic power'),
            steps: [
              'Strap feet securely, keep shins vertical at catch with relaxed upper traps.',
              'Drive through legs, lean gently back to 11 o’clock, and pull handle smoothly to lower ribs.',
              'Hold repeatable wattage across all 6 x 40s rounds without early blowout.',
            ],
            primaryMuscles: ['Cardiovascular System', 'Quadriceps', 'Posterior Chain'],
            secondaryMuscles: ['Core', 'Latissimus Dorsi'],
            mistakes: [
              'Rounding lower back heavily at the front catch.',
              'Opening hips early before legs finish driving.',
            ],
            regression: '4 rounds at 40:20',
            progression: 'Raise target sustainable average wattage 5% gradually',
            safetyNote: 'Stop immediately if low back pinches or lightheadedness occurs.',
          },
          {
            id: 'hiit-adv-push',
            name: 'Push-Up Intervals',
            cue: 'Keep full plank tension across Tabata 20:10; switch cleanly to incline if form dips.',
            sets: '8 rounds',
            reps: '20s work (Tabata)',
            tempo: '',
            rest: '10s',
            media: ph('hiit', 'Tabata Push-Up Intervals — 20:10 upper endurance'),
            steps: [
              'Perform crisp full-ROM push-ups (standard or scaled to incline) during each 20s block.',
              'Shake out arms calmly for 10s between rounds while resetting plank posture.',
            ],
            primaryMuscles: ['Pectoralis Major', 'Triceps', 'Core'],
            secondaryMuscles: ['Anterior Deltoids', 'Serratus Anterior'],
            mistakes: [
              'Half-repping push-ups to inflate rep count.',
              'Sagging lower back on rounds 6–8 instead of scaling to incline.',
            ],
            regression: 'Incline Push-Up Tabata for rounds 5–8',
            progression: 'Consistent clean standard reps across all 8 rounds',
          },
          {
            id: 'hiit-adv-squatreach',
            name: 'Squat to Reach',
            cue: 'Crisp full-depth tempo; exhale upright without breaking rib control.',
            sets: '6 rounds',
            reps: '40s work',
            tempo: '',
            rest: '20s',
            media: ph('hiit', 'Squat to Reach — 6 x 40:20 lower conditioning'),
            steps: [
              'Move cleanly between parallel squat depth and upright overhead reach for 40s.',
              'Keep heels anchored and pace even from round 1 through round 6.',
            ],
            primaryMuscles: ['Quadriceps', 'Glutes', 'Shoulders'],
            secondaryMuscles: ['Core', 'Cardiovascular System'],
            mistakes: [
              'Shortening squat range when breathing intensifies.',
              'Dropping chest forward on bottom turn.',
            ],
            regression: '4 rounds at 40:20',
            progression: 'Light Dumbbell Thruster scaling (under coach guidance)',
          },
          {
            id: 'hiit-adv-boxing',
            name: 'Shadow Boxing',
            cue: 'Snap clean 4-punch combos at high cadence; protect chin with off-hand.',
            sets: '8 rounds',
            reps: '20s work (Tabata)',
            tempo: '',
            rest: '10s',
            media: ph('hiit', 'Tabata Shadow Boxing — 20:10 anaerobic punches'),
            steps: [
              'Throw crisp jab-cross-hook-cross flurries smoothly for 20s on soft athletic feet.',
              'Use the 10s interval solely to roll shoulders and exhale calmly.',
            ],
            primaryMuscles: ['Shoulders', 'Core', 'Cardiovascular System'],
            secondaryMuscles: ['Obliques', 'Upper Back'],
            mistakes: [
              'Hyperextending elbow joints forcefully into air.',
              'Holding breath through punch combos.',
            ],
            regression: '4 rounds at 30:30',
            progression: 'Continuous 8 rounds keeping crisp guard',
          },
          {
            id: 'hiit-adv-climber',
            name: 'Mountain Climbers (Slow)',
            cue: 'Keep torso quiet even under high heart rate; exhale on each knee drive.',
            sets: '6 rounds',
            reps: '30s work',
            tempo: '',
            rest: '30s',
            media: ph('hiit', 'Mountain Climbers (Slow) — core stability under fatigue'),
            steps: [
              'Hold steady straight-arm plank stacking wrists under shoulders.',
              'Drive knees methodically one at a time toward chest while holding hips flat.',
            ],
            primaryMuscles: ['Core', 'Hip Flexors', 'Shoulders'],
            secondaryMuscles: ['Serratus Anterior', 'Quadriceps'],
            mistakes: [
              'Letting hips bounce upward when tired.',
              'Shifting shoulders backward behind hands.',
            ],
            regression: 'Incline bench climbers',
            progression: '40:20 Slow Mountain Climbers',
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
      'End-range articular rotations and controlled mobility work for joint longevity.',
    description:
      'Systematic joint health using Controlled Articular Rotations (CARs), end-range holds (30–60s), slow joint flows (5–10 reps/joint), and advanced PAILs/RAILs isometric loading so flexibility stays strong and usable.',
    focusTags: ['Joint Health', 'CARs', 'End-Range Strength'],
    formatNote:
      'Prescriptions: 30–60s per position or 5–10 slow reps per joint · Move smoothly around outer edges without forcing sharp pinching.',
    safetyNote:
      `${UNIVERSAL_SAFETY_NOTICE} Never push through closing-side joint pinching; shrink range of motion to stay pain-free.`,
    sessionInfo: {
      duration: '45–50 min',
      frequency: '3–5x / week',
      equipment: 'Mat, wall space, yoga block or cushion',
    },
    levels: {
      Beginner: {
        summary: 'Foundational CARs (30% irradiation), Cat-Cow, 90/90 Switches, and Ankle Rocks.',
        warmup:
          '5 min: quiet diaphragmatic breaths on mat, gentle neck nods and shoulder shrugs.',
        cooldown:
          '4 min: supported supine knee sway, 6 slow nasal exhales.',
        exercises: [
          {
            id: 'mob-beg-scars',
            name: 'Shoulder CARs',
            cue: 'Lock ribcage still with 30% core tension; trace largest smooth circle with arm.',
            sets: '2 / side',
            reps: '5 slow circles',
            tempo: '',
            rest: '15s',
            media: ph('mobility', 'Shoulder CARs — glenohumeral capsule hygiene'),
            steps: [
              'Stand tall or half-kneel, gently brace ribs down and clench opposite fist lightly.',
              'Lift straight arm cleanly across front overhead until biceps nears ear without rotating torso.',
              'Turn thumb inward (internal rotation) and sweep straight arm cleanly backward past hip.',
            ],
            primaryMuscles: ['Glenohumeral Capsule', 'Rotator Cuff'],
            secondaryMuscles: ['Scapular Stabilizers', 'Deltoids'],
            mistakes: [
              'Twisting the ribcage or arching lower back to fake overhead shoulder flexion.',
              'Rushing past stiff areas quickly instead of slowing down.',
            ],
            regression: 'Trace smaller pain-free circles avoiding any pinching spot',
            progression: 'High-Tension Shoulder CARs (50–70% irradiation)',
          },
          {
            id: 'mob-beg-hcars',
            name: 'Hip CARs',
            cue: 'Keep lower back completely quiet on hands and knees; move only inside hip socket.',
            sets: '2 / side',
            reps: '5 slow circles',
            tempo: '',
            rest: '15s',
            media: ph('mobility', 'Hip CARs — active hip capsule control'),
            steps: [
              'Set a steady tabletop on hands and knees with neutral low back and braced belly.',
              'Draw knee toward chest, open knee wide outward, then lift heel cleanly skyward into hip extension.',
              'Reverse cleanly back down over 5 slow, controlled circles per side.',
            ],
            primaryMuscles: ['Hip Capsule', 'Deep Hip Rotators', 'Gluteus Medius'],
            secondaryMuscles: ['Core', 'Hamstrings'],
            mistakes: [
              'Arching or dipping lower back wildly to raise heel higher.',
              'Rotating pelvis side-to-side instead of keeping hips level.',
            ],
            regression: 'Smaller circle range while keeping belly fully braced',
            progression: 'Standing Single-Leg Hip CARs with dowel support',
          },
          {
            id: 'mob-beg-catcow',
            name: 'Cat-Cow',
            cue: 'Initiate every wave smoothly from tailbone and let breath pace your spine.',
            sets: '2',
            reps: '8 slow cycles',
            tempo: '',
            rest: '15s',
            media: ph('mobility', 'Cat-Cow — segmental spinal articulation'),
            steps: [
              'Start in tabletop with wrists under shoulders and knees under hips.',
              'Exhale scooping tailbone under and rounding vertebra by vertebra toward ceiling.',
              'Inhale tipping pelvis gently forward and gliding chest smoothly forward between arms.',
            ],
            primaryMuscles: ['Spinal Mobilizers', 'Thoracic Extensors'],
            secondaryMuscles: ['Abdominals', 'Shoulders'],
            mistakes: [
              'Hinging solely at lower back and neck while mid-back stays frozen.',
              'Bending elbows deeply rather than pressing hands cleanly into floor.',
            ],
            regression: 'Perform seated on a chair or box if knees dislike kneeling',
            progression: 'Segmental Slow Cat-Cow (10s per cycle)',
          },
          {
            id: 'mob-beg-wgs',
            name: 'World’s Greatest Stretch',
            cue: 'Drop forearm softly toward front ankle, then rotate chest cleanly skyward.',
            sets: '2 / side',
            reps: '5 slow reps',
            tempo: '',
            rest: '20s',
            media: ph('mobility', 'World’s Greatest Stretch — hip & thoracic opener'),
            steps: [
              'Step right foot outside right hand in a comfortable lunge (rest back knee down if tight).',
              'Lower right elbow softly toward inside of right ankle for a breath.',
              'Rotate chest smoothly toward right knee reaching top fingertips upward.',
            ],
            primaryMuscles: ['Hip Flexors', 'Thoracic Rotators', 'Adductors'],
            secondaryMuscles: ['Hamstrings', 'Shoulders'],
            mistakes: [
              'Letting front heel lift when dropping elbow toward ankle.',
              'Forcing shoulder rotation while ribcage stays still.',
            ],
            regression: 'Keep back knee resting softly on folded mat',
            progression: 'Back knee lifted + straighten front leg smoothly between reps',
          },
          {
            id: 'mob-beg-9090',
            name: '90/90 Hip Switches',
            cue: 'Keep torso tall with fingertips behind hips; peel trail knee open first.',
            sets: '2',
            reps: '8 slow switches',
            tempo: '',
            rest: '20s',
            media: ph('mobility', '90/90 Hip Switches — internal & external hip rotation'),
            steps: [
              'Sit on mat with both front and back legs bent at ~90° angles.',
              'Lightly support torso with fingertips behind hips, lift both knees smoothly up, and rotate cleanly side to side.',
              'Pause lightly over each side keeping both sit-bones settled.',
            ],
            primaryMuscles: ['Hip Internal & External Rotators'],
            secondaryMuscles: ['Adductors', 'Gluteus Medius'],
            mistakes: [
              'Slouching heavily backward into shoulders.',
              'Flipping legs quickly with momentum.',
            ],
            regression: 'Sit elevated on a folded yoga blanket or bolster',
            progression: 'Hands-Free 90/90 Hip Switches',
          },
          {
            id: 'mob-beg-ankle',
            name: 'Ankle Rocks',
            cue: 'Drive knee smoothly forward over 2nd–3rd toe while keeping heel glued down.',
            sets: '2 / side',
            reps: '10 slow rocks',
            tempo: '',
            rest: '20s',
            media: ph('mobility', 'Ankle Rocks — dorsiflexion mobility for squat depth'),
            steps: [
              'Half-kneel facing a wall with front big toe 3–4 inches away from baseboard.',
              'Keep front heel completely flat and gently drive knee forward to kiss the wall.',
              'Hold 1 second calmly, then glide smoothly back over 10 slow repetitions.',
            ],
            primaryMuscles: ['Soleus', 'Ankle Dorsiflexors'],
            secondaryMuscles: ['Foot Intrinsics', 'Calves'],
            mistakes: [
              'Heel peeling off floor just to tap wall.',
              'Collapsing inner arch inward during ankle bend.',
            ],
            regression: 'Move toes slightly closer (2 inches) to wall',
            progression: 'Increase distance to 4.5 inches with 3s pause at wall',
          },
        ],
      },
      Intermediate: {
        summary: 'Higher-tension CARs, Thoracic Windmill, Deep Squat Hold (45–60s), and Couch Stretch.',
        warmup:
          '5 min: steady nasal breathing, 6 gentle cat-cow waves, 5 easy shoulder circles/side.',
        cooldown:
          '4 min: supine knees-to-chest, calm breathing on back.',
        exercises: [
          {
            id: 'mob-int-hcars',
            name: 'Hip CARs',
            cue: 'Stand tall holding dowel/wall lightly; sweep largest pain-free hip circle at 50% brace.',
            sets: '2 / side',
            reps: '5 slow circles',
            tempo: '',
            rest: '20s',
            media: ph('mobility', 'Standing Hip CARs — full capsule control'),
            steps: [
              'Stand tall bracing core gently (50% tension) with one hand lightly touching wall or dowel.',
              'Lift knee straight upward, abduct out wide cleanly, rotate thigh inward, and extend smoothly behind.',
              'Reverse cleanly without tilting standing hip.',
            ],
            primaryMuscles: ['Hip Capsule', 'Deep Hip Rotators'],
            secondaryMuscles: ['Gluteus Medius', 'Core'],
            mistakes: [
              'Leaning torso strongly away to lift hip higher.',
              'Speeding past stiff outer edges.',
            ],
            regression: 'Tabletop Hip CARs',
            progression: 'Full-Tension Standing Hip CARs (70% irradiation)',
          },
          {
            id: 'mob-int-windmill',
            name: 'Thoracic Windmill',
            cue: 'Pin top knee firmly onto yoga block; follow opening hand softly with gaze.',
            sets: '2 / side',
            reps: '8 slow reps',
            tempo: '',
            rest: '15s',
            media: ph('mobility', 'Thoracic Windmill — mid-back rotation'),
            steps: [
              'Lie on one side with bottom leg straight and top knee bent at 90° resting firmly on a yoga block.',
              'Reach top arm forward, trace a wide overhead arc, and rotate mid-back toward mat with deep exhale.',
              'Keep top knee pressed down onto block throughout all 8 slow reps.',
            ],
            primaryMuscles: ['Thoracic Spine', 'Pectorals'],
            secondaryMuscles: ['Intercostals', 'Posterior Shoulder'],
            mistakes: [
              'Allowing top knee to lift off block, turning stretch into a lumbar twist.',
              'Forcing shoulder downward aggressively.',
            ],
            regression: 'Use taller stacked cushion under top knee and head',
            progression: '3-second relaxed exhale pause at end rotation',
          },
          {
            id: 'mob-int-wgs',
            name: 'World’s Greatest Stretch',
            cue: 'Keep back knee lifted gently; pause 3s calmly in both elbow drop and open reach.',
            sets: '2 / side',
            reps: '6 slow reps',
            tempo: '',
            rest: '20s',
            media: ph('mobility', 'World’s Greatest Stretch — active lunge rotation'),
            steps: [
              'Step into long active runner’s lunge with rear knee lifted smoothly off mat.',
              'Lower inside elbow smoothly toward ankle for 3s, then rotate skyward cleanly for 3s.',
              'Optionally lengthen front hamstring gently between transitions.',
            ],
            primaryMuscles: ['Hip Flexors', 'Thoracic Rotators', 'Adductors'],
            secondaryMuscles: ['Hamstrings', 'Shoulders'],
            mistakes: [
              'Front foot flattening inward as elbow drops.',
              'Rushing breath and transitions.',
            ],
            regression: 'Lower rear knee calmly to mat',
            progression: 'Full flow with slow hamstring straighten sweep',
          },
          {
            id: 'mob-int-squat',
            name: 'Deep Squat Hold',
            cue: 'Keep heels flat, lift sternum gently tall, and pry knees subtly wide with elbows.',
            sets: '3',
            reps: '45–60s hold',
            tempo: '',
            rest: '30s',
            media: ph('mobility', 'Deep Squat Hold — ankle, hip & thoracic resting base'),
            steps: [
              'Set feet slightly outside hip width with toes gently turned out (~15–20°).',
              'Sink slowly down into full deep squat keeping heels grounded (elevate heels on folded mat if needed).',
              'Hold calmly 45–60s breathing steadily into low ribs.',
            ],
            primaryMuscles: ['Hips', 'Ankles', 'Thoracic Extensors'],
            secondaryMuscles: ['Adductors', 'Calves'],
            mistakes: [
              'Dropping chest awkwardly downward into rounded upper back.',
              'Collapsing inner ankles inward.',
            ],
            regression: 'Folded mat wedge beneath heels or hold doorframe lightly',
            progression: 'Deep Squat Hold + Gentle Single-Arm Overhead Reach',
          },
          {
            id: 'mob-int-couch',
            name: 'Couch Stretch',
            cue: 'Tuck tailbone softly ("belt buckle up") and squeeze rear glute instead of overarching.',
            sets: '2 / side',
            reps: '45–60s hold',
            tempo: '',
            rest: '20s',
            media: ph('mobility', 'Couch Stretch — deep quad & psoas opener'),
            steps: [
              'Pad rear knee smoothly near wall base with shin vertical up wall and step front foot cleanly forward.',
              'Keep hands on blocks/front thigh if tight, or raise torso gently tall while squeezing rear glute.',
              'Hold smoothly 45–60s per side with calm exhales.',
            ],
            primaryMuscles: ['Rectus Femoris', 'Iliopsoas'],
            secondaryMuscles: ['Core', 'Glutes'],
            mistakes: [
              'Flaring ribs out and overarching low back to stand taller prematurely.',
              'Skipping knee padding.',
            ],
            regression: 'Place rear knee 8–10 inches forward away from wall',
            progression: 'Couch Stretch PAILs & RAILs',
          },
        ],
      },
      Advanced: {
        summary: 'End-range PAILs & RAILs isometric loading to expand active control safely.',
        warmup:
          '5 min: full-body irradiation breathing, 5 slow Cat-Cows, light 90/90 Switches.',
        cooldown:
          '4 min: gentle passive hip decompression & relaxed nasal breathing.',
        exercises: [
          {
            id: 'mob-adv-scars',
            name: 'Shoulder CARs',
            cue: 'Maintain 70% full-body brace; move slow and deliberate at exact end ranges.',
            sets: '2 / side',
            reps: '5 slow circles',
            tempo: '',
            rest: '20s',
            media: ph('mobility', 'High-Tension Shoulder CARs — capsule strength'),
            steps: [
              'Brace core, glutes, and non-working fist steadily at ~70% tension without holding breath.',
              'Sweep working arm slowly (~8s per circle) along max pain-free circumference.',
            ],
            primaryMuscles: ['Glenohumeral Capsule', 'Rotator Cuff'],
            secondaryMuscles: ['Scapular Stabilizers', 'Core'],
            mistakes: [
              'Holding breath throughout the high-tension circle.',
              'Allowing ribs to flare upward at 180° overhead.',
            ],
            regression: 'Lower irradiation effort to 40–50%',
            progression: 'Hold light 0.5 kg fractional plate calmly during CARs',
          },
          {
            id: 'mob-adv-9090pails',
            name: '90/90 Hip PAILs & RAILs',
            cue: 'PAILs: press front shin smoothly into floor; RAILs: pull torso deeper / lift ankle gently.',
            sets: '2 cycles / side',
            reps: '90s stretch -> 15s P + 15s R',
            tempo: '',
            rest: '30s',
            media: ph('mobility', '90/90 Hip PAILs & RAILs — isometric end-range control'),
            steps: [
              'Hinge flat-backed comfortably over front shin in 90/90 for 90s to settle tissue tension.',
              'PAILs: press front ankle/shin steadily down into mat ramping smoothly 20% -> 50% -> 80% for 15s.',
              'RAILs: immediately reverse effort, squeezing hip flexors/rotators to pull chest slightly lower for 15s.',
            ],
            primaryMuscles: ['External & Internal Hip Rotators', 'Gluteus Medius'],
            secondaryMuscles: ['Adductors', 'Core'],
            mistakes: [
              'Skipping the initial passive stretch window before isometric ramping.',
              'Jumping abruptly to 100% effort and cramping.',
            ],
            regression: 'Hands-Free 90/90 Hip Switches',
            progression: 'Add active end-range hover lift-offs from 90/90',
            safetyNote: 'Ramp isometric pressure gradually; back off immediately if joint pinching occurs.',
          },
          {
            id: 'mob-adv-couchpails',
            name: 'Couch Stretch PAILs & RAILs',
            cue: 'Keep tailbone softly tucked while ramping front-thigh PAILs and hamstring RAILs.',
            sets: '2 cycles / side',
            reps: '60s stretch -> 15s P + 15s R',
            tempo: '',
            rest: '30s',
            media: ph('mobility', 'Couch Stretch PAILs & RAILs — active hip flexor control'),
            steps: [
              'Hold tall vertical Couch Stretch cleanly for 60s keeping ribs quiet and glute gently on.',
              'PAILs: press top of rear foot steadily backward into wall ramping cleanly for 15s.',
              'RAILs: squeeze rear hamstring and glute to pull heel softly forward away from wall for 15s.',
            ],
            primaryMuscles: ['Rectus Femoris', 'Iliopsoas', 'Hamstrings'],
            secondaryMuscles: ['Gluteus Maximus', 'Core'],
            mistakes: [
              'Forcing maximal hamstring squeeze quickly causing painful cramp.',
              'Allowing lower spine to arch aggressively.',
            ],
            regression: 'Vertical Couch Stretch (passive 60s hold)',
            progression: 'Full Upright Wall-Flush Hip Flexor Lift-Offs',
          },
          {
            id: 'mob-adv-anklepails',
            name: 'Ankle Dorsiflexion PAILs & RAILs',
            cue: 'Keep heel anchored firmly on floor throughout both PAILs push and RAILs pull.',
            sets: '2 cycles / side',
            reps: '60s hold -> 12s P + 12s R',
            tempo: '',
            rest: '20s',
            media: ph('mobility', 'Ankle Dorsiflexion PAILs & RAILs — end-range ankle strength'),
            steps: [
              'Hold deep kneeling ankle bend (knee nicely over toes, heel firmly down) for 60s.',
              'PAILs: press ball of front foot smoothly down like a gas pedal for 12s.',
              'RAILs: engage shin muscles (tibialis anterior) trying to draw toes upward toward shin for 12s.',
            ],
            primaryMuscles: ['Soleus', 'Tibialis Anterior'],
            secondaryMuscles: ['Gastrocnemius', 'Foot Intrinsics'],
            mistakes: [
              'Letting heel peel upward during PAILs push.',
              'Collapsing inner knee inward.',
            ],
            regression: 'Ankle Rocks (2 x 10 slow)',
            progression: 'Pair directly before Goblet Squat sets',
          },
          {
            id: 'mob-adv-windmill',
            name: 'Thoracic Windmill',
            cue: 'Hold 3s deep exhales at outer thoracic reach while pinning top knee firmly down.',
            sets: '2 / side',
            reps: '8 slow reps',
            tempo: '',
            rest: '20s',
            media: ph('mobility', 'Thoracic Windmill — end-range mid-back breath pause'),
            steps: [
              'Set top knee heavily onto block and sweep top arm calmly around overhead into open rotation.',
              'Pause 3 full seconds on deep exhale letting shoulder blade settle peacefully toward floor.',
            ],
            primaryMuscles: ['Thoracic Spine', 'Pectorals'],
            secondaryMuscles: ['Intercostals', 'Shoulders'],
            mistakes: [
              'Lifting top knee off block just to touch shoulder flat.',
              'Holding breath while stretching.',
            ],
            regression: 'Shorter 1s pause Thoracic Windmill',
            progression: 'Seated Thoracic Rotation with light dowel',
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

  // Exercises with identical execution across all athletes (reuse animation & show standard label)
  if (
    n.includes('bench press') ||
    n.includes('shoulder press') ||
    n.includes('overhead press') ||
    n.includes('chest-supported row') ||
    n.includes('plank') ||
    n.includes('hollow body') ||
    n.includes('cat-cow') ||
    n.includes('90/90') ||
    n.includes('thoracic windmill')
  ) {
    if (!n.includes('plank-to-push') && !n.includes('planche')) {
      return null;
    }
  }

  // 1) Goblet / Back Squat
  if (trackId === 'muscle-building' && id.includes('squat')) {
    return {
      summary:
        'A wider pelvis and Q-angle can increase inward knee-cave (valgus) tendency. Set stance slightly wider with a 15–30° toe-out to align hips cleanly.',
      steps: [
        'Take a shoulder-width or slightly wider stance and turn toes out 15–30 degrees.',
        'Screw feet into floor ("spread the floor") and track knees over your 2nd–3rd toe throughout.',
        'Lower until the hip crease clears cleanly below knee level, then drive upward strongly through glutes.',
      ],
      cues: [
        'Toes out 15–30°',
        'Spread the floor',
        'Knees over 2nd–3rd toe',
        'Optional warm-up: light mini-band above knees',
      ],
      mistakes: [
        'Letting knees drift inward when initiating the ascent.',
        'Cutting depth high before the hip crease clears below the knee.',
      ],
      regression: 'Light mini-band above knees + Box Goblet Squat',
      progression: 'Add 1–2s pause at depth keeping knees aligned',
      notes:
        'Common tendency due to pelvic geometry, not a fixed rule — use the stance width and toe angle where hips move cleanly.',
    };
  }

  // 2) Romanian Deadlift
  if (trackId === 'muscle-building' && id.includes('rdl')) {
    return {
      summary:
        'Same hip-hinge pattern with emphasis on glute and hamstring loading and a comfortable hip-width stance.',
      steps: [
        'Take a slightly wider hip-width stance if hips are wide so knees and torso travel unobstructed.',
        'Hold soft knees fixed (~10–15°) and hinge hips backward until hamstrings and glutes hit clear tension at mid-shin.',
        'Drive hips forward to stand tall, finishing with a clean glute squeeze without leaning backward.',
      ],
      cues: [
        'Slightly wider hip stance if needed',
        'Soft knees locked in angle',
        'Glute squeeze at lockout without hyperextending low back',
      ],
      mistakes: [
        'Over-arching the lower back or leaning backward past vertical at top.',
        'Bending knees deeper halfway down into a squat.',
      ],
      regression: 'Reduced-ROM hip hinge to top of knee',
      progression: 'Add 1–2s paused stretch near mid-shin',
      notes:
        'Hamstrings and glutes load strongest at the bottom hinge position.',
    };
  }

  // 3) Push-Up Ladder & Weighted Push-Up
  if (n.includes('push-up')) {
    const levelRec =
      level === 'Beginner'
        ? 'Start on an elevated incline box or controlled knee push-up rather than forcing slumped floor reps.'
        : level === 'Intermediate'
          ? 'Perform full floor push-ups once 3 x 12 crisp incline reps are mastered.'
          : 'Progress to wide/archer push-ups or plate/band loading with zero hip sag.';
    return {
      summary:
        'The plank and pressing mechanics are identical; starting on incline or knee progressions builds cleaner upper-body pushing strength.',
      steps: [
        levelRec,
        'Place hands directly beneath shoulders and keep elbows angled ~45° from ribcage.',
        'Brace ribs down cleanly and move torso and hips as one rigid unit through full range of motion.',
      ],
      cues: [
        'Hands under shoulders',
        'Elbows ~45 degrees',
        'Ribs tucked, zero hip sag',
      ],
      mistakes: [
        'Allowing elbows to flare out 90° or hips to dip before chest rises.',
        'Cutting chest depth high above floor/box.',
      ],
      regression: 'Sturdy box Incline Push-Up (30–45° torso angle)',
      progression: 'Standard Push-Up -> Archer or Ring Push-Up',
      notes:
        'Relative upper-body starting strength varies widely; prioritize full range and a strict torso line over rep count.',
    };
  }

  // 4) Assisted Dips, Pull-Ups, Ring Dips
  if (
    n.includes('dip') ||
    n.includes('pull-up') ||
    id === 'cal-beg-hang'
  ) {
    return {
      summary:
        'Same pulling and dipping movement patterns; using band assistance, scapular pulls, inverted rows, and 3–5s negatives builds strength cleanly.',
      steps: [
        'Default Beginner start: loop a sturdy resistance band under one knee/foot (Band-Assisted Pull-Up or Dip) or begin with Inverted Rows.',
        'Depress shoulder blades smoothly downward away from ears before bending elbows.',
        'Use slow 3–5s eccentrics (negatives) with zero early kipping.',
      ],
      cues: [
        'Assisted regression as default Beginner path',
        'Depress scapulae before pulling',
        'No kipping · 3–5s negatives',
      ],
      mistakes: [
        'Swinging hips to clear the bar or shrugging shoulders up into neck.',
        'Skipping bottom straight-arm extension.',
      ],
      regression: 'Scapular Pulls + Inverted Row or Band-Assisted Dip',
      progression: 'Slow unassisted negatives -> strict full-ROM reps',
      notes:
        'Assisted progressions train clean shoulder mechanics through exact full range of motion.',
    };
  }

  // 5) Calisthenics Skills
  if (trackId === 'calisthenics') {
    return {
      summary:
        'Same skill mechanics, paired with wrist prep and active joint-control cues to avoid passive end-range hyperextension.',
      steps: [
        'Spend 2–3 minutes on wrist circles, palm pulses, and gentle leans before straight-arm holds.',
        'Keep elbows and knees active rather than locking backward past neutral alignment.',
        'Push hands firmly into floor or parallettes so shoulders stay actively protracted instead of hanging in joints.',
      ],
      cues: [
        'Wrist-prep warm-up first',
        'Don’t hyperextend elbows or knees at lockout',
        'Keep shoulders actively protracted',
      ],
      mistakes: [
        'Locking backward past neutral straightness instead of using active triceps tension.',
        'Sinking shoulder blades downward while holding support positions.',
      ],
      regression: 'Shorter 5–10s holds on parallettes (easier wrist angle)',
      progression: 'Hold active protraction with neutral straight-arm alignment',
      notes:
        'Greater joint mobility is common — build strength in neutral straight alignment rather than passive end range.',
    };
  }

  // 6) Yoga, Pilates, Mobility
  if (trackId === 'yoga' || trackId === 'pilates' || trackId === 'mobility') {
    return {
      summary:
        'Same alignment technique with active joint-control cues and optional prenatal or postpartum adjustments.',
      steps: [
        'Work into poses with active muscular engagement rather than sinking passively into ligaments.',
        'Keep a subtle micro-bend in elbows and knees during weight-bearing postures if joints hyperextend.',
        'Use bolsters, blocks, or elevated wedges during pregnancy or postpartum recovery; avoid deep twists or flat supine holds late in pregnancy.',
      ],
      cues: [
        'If you are hypermobile, work to muscular control, not the end range.',
        'Keep a micro-bend in the elbows and knees.',
        'Consult your coach or doctor for pregnancy / postpartum modifications.',
      ],
      mistakes: [
        'Locking knees backward aggressively in standing flows or forward folds.',
        'Forcing deep spinal twists past easy breathing.',
      ],
      regression: 'Elevate torso on bolster/incline wedge or place blocks under hands',
      progression: 'Control steady breaths inside active end-range stability',
      notes:
        'Optional pregnancy and postpartum modifications available (avoid deep twists and lying flat on back later in pregnancy). Consult your coach or doctor.',
    };
  }

  // 7) HIIT
  if (trackId === 'hiit') {
    return {
      summary:
        'Same work-to-rest intervals with low-impact, pelvic-floor-friendly breathing and a strict "no jumping" step-out option.',
      steps: [
        'Swap any rapid rebound for quiet step-outs or brisk marches to keep pelvic impact low.',
        'Exhale smoothly on effort rather than holding breath against braced abs.',
        'Keep ribcage stacked over pelvis across all rounds ("no jumping" alternative always available).',
      ],
      cues: [
        'Low-impact "no jumping" alternative',
        'Swap jumps for step-outs',
        'Exhale smoothly on effort for pelvic-floor support',
      ],
      mistakes: [
        'Holding breath during rapid lunges or squats, creating downward abdominal pressure.',
        'Letting posture collapse forward when breathing rate rises.',
      ],
      regression: 'Strict "no jumping" marching + incline box step-out option',
      progression: 'Faster rhythmic step-out cadence with calm breath control',
      notes:
        'Pelvic-floor-friendly scaling keeps conditioning effective without unnecessary high-impact spikes.',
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
