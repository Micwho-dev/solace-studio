import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { setRedirectAfterLogin } from '../../lib/bodyTypeMatching';
import type { MembershipPlan } from '../../lib/types';

interface PlansSectionProps {
  plans: MembershipPlan[];
  loading: boolean;
}

export function PlansSection({ plans, loading }: PlansSectionProps) {
  const { user, isAdmin } = useAuth();
  const reduced = useReducedMotion();
  const targetHref = user
    ? isAdmin
      ? '/admin'
      : '/app/plans'
    : '/signup?redirect=%2Fapp%2Fplans';

  return (
    <section
      id="plans"
      className="border-b py-24 sm:py-28"
      style={{ borderColor: 'var(--hairline)' }}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <p
          className="text-xs font-medium uppercase tracking-[0.18em]"
          style={{ color: 'var(--accent-ink)' }}
        >
          Memberships
        </p>
        <h2
          className="font-editorial mt-2 font-normal"
          style={{ fontSize: 'var(--text-h2)' }}
        >
          Simple monthly plans.
        </h2>
        <p className="mt-2 max-w-xl text-sm" style={{ color: 'var(--muted)' }}>
          Pick a cadence that matches your week. Change or renew your tier anytime
          from your studio profile.
        </p>

        <div className="mt-12 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="theme-surface rounded-[var(--radius-card)] border p-6"
              >
                <div className="skeleton-shimmer h-5 w-28 rounded-full" />
                <div className="skeleton-shimmer mt-4 h-8 w-24 rounded-full" />
                <div className="skeleton-shimmer mt-4 h-14 w-full rounded-xl" />
              </div>
            ))
          ) : plans.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              No active membership plans available right now.
            </p>
          ) : (
            plans.map((plan, idx) => {
              const recommended = plan.name.toLowerCase().includes('studio 8');
              const priceLabel = `₱${Number(plan.price_php).toLocaleString('en-PH')}`;

              return (
                <motion.div
                  key={plan.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-20px' }}
                  whileHover={reduced ? undefined : { y: -4 }}
                  transition={{
                    duration: 0.28,
                    delay: idx * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`relative rounded-[var(--radius-card)] p-[1px] ${
                    recommended ? 'lg:-translate-y-2' : ''
                  }`}
                  style={{
                    background: recommended
                      ? 'linear-gradient(155deg, #e07b5a 0%, rgba(224,123,90,0.35) 55%, var(--hairline) 100%)'
                      : 'var(--hairline)',
                    boxShadow: recommended
                      ? '0 20px 50px rgba(224, 123, 90, 0.16)'
                      : 'var(--shadow-card)',
                  }}
                >
                  <div
                    className="flex h-full flex-col justify-between rounded-[calc(var(--radius-card)-1px)] p-6"
                    style={{
                      backgroundColor: recommended
                        ? 'var(--surface-elevated)'
                        : 'var(--surface)',
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-editorial text-xl font-normal">
                          {plan.name}
                        </h3>
                        {recommended && (
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                            style={{
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent-ink)',
                            }}
                          >
                            Recommended
                          </span>
                        )}
                      </div>

                      <p className="font-editorial tabular-nums mt-4 text-3xl font-normal">
                        {priceLabel}
                      </p>
                      <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                        Valid{' '}
                        <span className="tabular-nums">{plan.duration_days}</span> days
                      </p>

                      <p
                        className="mt-4 text-sm leading-relaxed"
                        style={{ color: 'var(--muted)' }}
                      >
                        {plan.description}
                      </p>

                      <ul
                        className="mt-5 space-y-2 border-t pt-4 text-xs font-medium"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        <li className="flex items-center gap-2">
                          <Check
                            size={15}
                            strokeWidth={1.85}
                            style={{ color: '#e07b5a' }}
                          />
                          <span className="tabular-nums">
                            {plan.monthly_class_limit === null
                              ? 'Unlimited classes per month'
                              : `${plan.monthly_class_limit} ${
                                  plan.monthly_class_limit === 1 ? 'class' : 'classes'
                                } per month`}
                          </span>
                        </li>
                      </ul>
                    </div>

                    <Link
                      to={targetHref}
                      onClick={() => {
                        if (!user) setRedirectAfterLogin('/app/plans');
                      }}
                      className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center rounded-full px-5 text-sm font-medium transition-transform hover:scale-[1.01] active:scale-[0.98]"
                      style={
                        recommended
                          ? {
                              backgroundColor: 'var(--accent-strong)',
                              color: 'var(--accent-on-strong)',
                            }
                          : {
                              backgroundColor: 'transparent',
                              border: '1px solid var(--hairline)',
                              color: 'var(--ink)',
                            }
                      }
                    >
                      {user ? 'Select plan' : 'Start with this plan'}
                    </Link>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
