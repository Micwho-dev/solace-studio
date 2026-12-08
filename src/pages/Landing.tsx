import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { supabase } from '../lib/supabase';
import type {
  ClassAvailability,
  MembershipPlan,
  StudioClass,
  Trainer,
} from '../lib/types';
import { LandingHeader } from '../components/layout/LandingHeader';
import { HeroSection } from '../components/landing/HeroSection';
import { PhilosophySection } from '../components/landing/PhilosophySection';
import { TimetablePreviewSection } from '../components/landing/TimetablePreviewSection';
import { ClassesIndexSection } from '../components/landing/ClassesIndexSection';
import { TrainersSection } from '../components/landing/TrainersSection';
import { PlansSection } from '../components/landing/PlansSection';
import { FooterSection } from '../components/landing/FooterSection';

export function LandingPage() {
  const [schedules, setSchedules] = useState<ClassAvailability[]>([]);
  const [classes, setClasses] = useState<StudioClass[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [timetableError, setTimetableError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadCatalog() {
      setLoading(true);
      const nowIso = new Date().toISOString();

      const [schedRes, classRes, trainerRes, planRes] = await Promise.all([
        supabase
          .from('class_availability')
          .select('*')
          .eq('status', 'scheduled')
          .gte('starts_at', nowIso)
          .order('starts_at', { ascending: true })
          .limit(6),
        supabase.from('classes').select('*').order('category').order('title'),
        supabase
          .from('trainers')
          .select('*')
          .eq('is_active', true)
          .order('full_name'),
        supabase
          .from('membership_plans')
          .select('*')
          .eq('is_active', true)
          .order('price_php', { ascending: true }),
      ]);

      if (!active) return;

      if (schedRes.error) {
        setTimetableError(schedRes.error.message);
      } else {
        setSchedules((schedRes.data ?? []) as ClassAvailability[]);
        setTimetableError(null);
      }

      if (!classRes.error) {
        setClasses((classRes.data ?? []) as StudioClass[]);
      }
      if (!trainerRes.error) {
        setTrainers((trainerRes.data ?? []) as Trainer[]);
      }
      if (!planRes.error) {
        setPlans((planRes.data ?? []) as MembershipPlan[]);
      }

      setLoading(false);
    }

    void loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen"
    >
      <LandingHeader />
      <main>
        <HeroSection />
        <PhilosophySection />
        <TimetablePreviewSection
          schedules={schedules}
          loading={loading}
          error={timetableError}
        />
        <ClassesIndexSection classes={classes} loading={loading} />
        <TrainersSection trainers={trainers} loading={loading} />
        <PlansSection plans={plans} loading={loading} />
      </main>
      <FooterSection />
    </motion.div>
  );
}
