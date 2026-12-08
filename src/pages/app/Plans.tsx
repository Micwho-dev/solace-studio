import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { evaluateMemberPlan, formatPhp } from '../../lib/hooks';
import type { ClassCategory, MembershipPlan } from '../../lib/types';
import { AppLayout } from '../../components/layout/AppLayout';
import { ExerciseBoxSelector } from '../../components/booking/ExerciseBoxSelector';

export function MemberPlansPage() {
  const { user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingPlanId, setSavingPlanId] = useState<string | null>(null);
  const [savingCategory, setSavingCategory] = useState<ClassCategory | null>(null);

  useEffect(() => {
    supabase
      .from('membership_plans')
      .select('*')
      .eq('is_active', true)
      .order('price_php', { ascending: true })
      .then(({ data, error }) => {
        if (error) {
          showToast(error.message, 'error');
        } else {
          setPlans((data ?? []) as MembershipPlan[]);
        }
        setLoading(false);
      });
  }, [showToast]);

  const evalState = evaluateMemberPlan(profile, 0);

  async function choosePlan(plan: MembershipPlan) {
    if (!user) return;
    setSavingPlanId(plan.id);
    const todayIso = new Date().toISOString().slice(0, 10);

    const { error } = await supabase
      .from('profiles')
      .update({
        membership_plan_id: plan.id,
        membership_started_on: todayIso,
      })
      .eq('id', user.id);

    setSavingPlanId(null);

    if (error) {
      showToast(error.message, 'error');
      return;
    }

    await refreshProfile();
    showToast(`Activated ${plan.name} plan starting today.`, 'success');
  }

  async function chooseExerciseFocus(category: ClassCategory) {
    if (!user) return;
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
    showToast(`Selected ${category} as your primary exercise focus.`, 'success');
  }

  const chosenCategory = profile?.preferred_category ?? null;

  return (
    <AppLayout
      mode="member"
      title="Plans & exercise focus"
      subtitle="Step 1: Choose a studio plan. Step 2: Click your primary exercise box below."
    >
      {profile?.membership_plans && (
        <div
          className="mb-6 flex flex-col justify-between gap-3 rounded-[var(--radius-card)] border p-5 sm:flex-row sm:items-center"
          style={{
            background:
              'linear-gradient(125deg, color-mix(in srgb, var(--accent-soft) 65%, var(--surface)) 0%, var(--surface) 72%)',
            borderColor: evalState.isExpired ? 'var(--warning)' : 'var(--hairline)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div>
            <p className="text-xs uppercase tracking-[0.15em]" style={{ color: 'var(--accent-ink)' }}>
              Active Membership
            </p>
            <p className="font-editorial mt-1 text-xl">
              {profile.membership_plans.name}
              {chosenCategory ? ` · ${chosenCategory} focus` : ''}
            </p>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Started {profile.membership_started_on ?? '—'} ·{' '}
              {evalState.expiresOn
                ? evalState.isExpired
                  ? `Expired on ${evalState.expiresOn.toLocaleDateString()}`
                  : `Valid until ${evalState.expiresOn.toLocaleDateString()} (${evalState.daysLeft} days left)`
                : 'Not activated'}
            </p>
          </div>
          <span
            className="self-start rounded-full px-3 py-1 text-xs font-medium sm:self-center"
            style={{
              backgroundColor: evalState.isExpired
                ? 'var(--warning-soft)'
                : 'var(--success-soft)',
              color: evalState.isExpired ? 'var(--warning)' : 'var(--success)',
            }}
          >
            {evalState.isExpired ? 'Expired' : 'Active'}
          </span>
        </div>
      )}

      {/* Step 1: Membership Plans */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-editorial text-xl font-normal">
          1. Membership tiers
        </h2>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton-shimmer h-56 rounded-[var(--radius-card)]" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {plans.map((plan) => {
            const isCurrent = profile?.membership_plan_id === plan.id && !evalState.isExpired;
            const busy = savingPlanId === plan.id;

            return (
              <div
                key={plan.id}
                className="theme-surface flex flex-col justify-between rounded-[var(--radius-card)] border p-6 transition-transform duration-200 hover:-translate-y-0.5"
                style={{
                  borderColor: isCurrent ? 'var(--accent)' : 'var(--hairline)',
                  boxShadow: isCurrent ? 'var(--shadow-soft)' : 'var(--shadow-card)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-editorial text-xl font-normal">{plan.name}</h3>
                    {isCurrent && (
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent-ink)',
                        }}
                      >
                        Current
                      </span>
                    )}
                  </div>
                  <p className="font-editorial tabular-nums mt-3 text-3xl">
                    {formatPhp(plan.price_php)}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                    <span className="tabular-nums">{plan.duration_days}</span> days ·{' '}
                    <span className="tabular-nums">
                      {plan.monthly_class_limit === null
                        ? 'Unlimited classes / month'
                        : `${plan.monthly_class_limit} classes / month`}
                    </span>
                  </p>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                    {plan.description}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void choosePlan(plan)}
                  className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-transform hover:scale-[1.01] disabled:opacity-60"
                  style={
                    isCurrent
                      ? {
                          backgroundColor: 'var(--surface-elevated)',
                          border: '1px solid var(--hairline)',
                          color: 'var(--ink)',
                        }
                      : {
                          backgroundColor: 'var(--accent-strong)',
                          color: 'var(--accent-on-strong)',
                        }
                  }
                >
                  {busy ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : isCurrent ? (
                    <Check size={15} />
                  ) : null}
                  {isCurrent ? 'Renew from today' : 'Choose this plan'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Step 2: Clickable Box-Type Exercise Focus Selector */}
      <section className="mt-10">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-editorial text-xl font-normal">
              2. Choose your exercise focus
            </h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
              Click any exercise box below to tailor your timetable around Muscle Building, Yoga, Calisthenics, or another discipline.
            </p>
          </div>
          {chosenCategory && (
            <Link
              to={`/app/timetable?category=${encodeURIComponent(chosenCategory)}`}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-medium"
              style={{
                backgroundColor: 'var(--accent-strong)',
                color: 'var(--accent-on-strong)',
              }}
            >
              View {chosenCategory} classes
              <ArrowRight size={14} strokeWidth={1.6} />
            </Link>
          )}
        </div>

        <ExerciseBoxSelector
          selected={chosenCategory}
          onSelect={(cat) => void chooseExerciseFocus(cat)}
          savingCategory={savingCategory}
          layoutGroupId="plans-exercise-box"
        />
      </section>
    </AppLayout>
  );
}
