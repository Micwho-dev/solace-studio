import { useEffect, useState } from 'react';
import type { Profile } from './types';

export function useDebouncedValue<T>(value: T, delayMs = 280): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export function formatPhp(amount: number): string {
  return `₱${Number(amount).toLocaleString('en-PH', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export interface PlanEvaluation {
  canBook: boolean;
  reason: string | null;
  expiresOn: Date | null;
  daysLeft: number | null;
  isExpired: boolean;
  isInactive: boolean;
  limitReached: boolean;
  remainingThisMonth: number | null;
}

/**
 * Mirrors the PostgreSQL check_booking_plan_rules() trigger logic in the UI
 * so the Book button can display clear disabled reasons before submission.
 */
export function evaluateMemberPlan(
  profile: Profile | null,
  monthlyBookedCount: number,
  targetClassDate: Date = new Date()
): PlanEvaluation {
  if (!profile) {
    return {
      canBook: false,
      reason: 'Sign in to reserve classes.',
      expiresOn: null,
      daysLeft: null,
      isExpired: false,
      isInactive: false,
      limitReached: false,
      remainingThisMonth: null,
    };
  }

  if (profile.role === 'admin') {
    return {
      canBook: true,
      reason: null,
      expiresOn: null,
      daysLeft: null,
      isExpired: false,
      isInactive: false,
      limitReached: false,
      remainingThisMonth: null,
    };
  }

  const plan = profile.membership_plans;
  if (!profile.membership_plan_id || !plan) {
    return {
      canBook: false,
      reason: 'Choose a membership plan before booking.',
      expiresOn: null,
      daysLeft: null,
      isExpired: false,
      isInactive: false,
      limitReached: false,
      remainingThisMonth: null,
    };
  }

  if (!plan.is_active) {
    return {
      canBook: false,
      reason: 'Your current plan is inactive. Switch to an active plan.',
      expiresOn: null,
      daysLeft: null,
      isExpired: false,
      isInactive: true,
      limitReached: false,
      remainingThisMonth: null,
    };
  }

  let expiresOn: Date | null = null;
  let daysLeft: number | null = null;
  let isExpired = true;

  if (profile.membership_started_on) {
    const start = new Date(`${profile.membership_started_on}T00:00:00`);
    expiresOn = new Date(start);
    expiresOn.setDate(expiresOn.getDate() + plan.duration_days);

    const targetDay = new Date(
      targetClassDate.getFullYear(),
      targetClassDate.getMonth(),
      targetClassDate.getDate()
    );
    const expiryDay = new Date(
      expiresOn.getFullYear(),
      expiresOn.getMonth(),
      expiresOn.getDate()
    );
    isExpired = expiryDay < targetDay;

    const today = new Date();
    const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    daysLeft = Math.max(
      Math.ceil((expiryDay.getTime() - todayDay.getTime()) / (1000 * 60 * 60 * 24)),
      0
    );
  }

  if (isExpired) {
    return {
      canBook: false,
      reason: 'Your plan has expired. Please renew to book.',
      expiresOn,
      daysLeft: 0,
      isExpired: true,
      isInactive: false,
      limitReached: false,
      remainingThisMonth: 0,
    };
  }

  const limit = plan.monthly_class_limit;
  const remainingThisMonth =
    limit === null ? null : Math.max(limit - monthlyBookedCount, 0);
  const limitReached = limit !== null && monthlyBookedCount >= limit;

  if (limitReached) {
    return {
      canBook: false,
      reason: `You have used all ${limit} classes in your ${plan.name} plan this month.`,
      expiresOn,
      daysLeft,
      isExpired: false,
      isInactive: false,
      limitReached: true,
      remainingThisMonth: 0,
    };
  }

  return {
    canBook: true,
    reason: null,
    expiresOn,
    daysLeft,
    isExpired: false,
    isInactive: false,
    limitReached: false,
    remainingThisMonth,
  };
}

import { getCancellationCutoffInfo } from './siteConfig';

export function isWithinCancelCutoff(startsAtIso: string, cutoffHours = 2): boolean {
  return getCancellationCutoffInfo(startsAtIso, cutoffHours).isPastCutoff;
}
