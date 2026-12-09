import { useEffect, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { useTrainingProfile } from '../../lib/trainingProfileContext';
import { BODY_TYPES, TRAINING_GOALS } from '../../lib/bodyTypeMatching';
import { AppLayout } from '../../components/layout/AppLayout';

export function MemberProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const { trainingProfile, openPersonalizeModal } = useTrainingProfile();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setPhone(profile.phone ?? '');
    }
  }, [profile]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!user) return;

    setSaving(true);
    const { error: dbErr } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        phone: phone.trim() ? phone.trim() : null,
      })
      .eq('id', user.id);

    setSaving(false);

    if (dbErr) {
      setError(dbErr.message);
      showToast(dbErr.message, 'error');
      return;
    }

    await refreshProfile();
    showToast('Profile updated.', 'success');
  }

  return (
    <AppLayout
      mode="member"
      title="Your profile"
      subtitle="Update your studio contact details."
    >
      <form
        onSubmit={handleSubmit}
        className="theme-surface max-w-xl space-y-5 rounded-[var(--radius-card)] border p-6 sm:p-8"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {error && (
          <div
            role="alert"
            className="rounded-xl border px-4 py-3 text-sm"
            style={{
              backgroundColor: 'var(--danger-soft)',
              borderColor: 'var(--danger)',
              color: 'var(--danger)',
            }}
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="profile-name"
            className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em]"
            style={{ color: 'var(--muted)' }}
          >
            Full name
          </label>
          <input
            id="profile-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          />
        </div>

        <div>
          <label
            htmlFor="profile-phone"
            className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em]"
            style={{ color: 'var(--muted)' }}
          >
            Phone number
          </label>
          <input
            id="profile-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+63 917 555 0101"
            className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          />
        </div>

        <div className="grid gap-4 border-t pt-4 sm:grid-cols-2" style={{ borderColor: 'var(--hairline)' }}>
          <div>
            <p className="text-xs uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
              Email
            </p>
            <p className="mt-1 text-sm font-medium">{profile?.email}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
              Account role
            </p>
            <p className="mt-1 text-sm font-medium capitalize">
              {profile?.role ?? 'user'}
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition-transform hover:scale-[1.01] disabled:opacity-60"
          style={{
            backgroundColor: 'var(--accent-strong)',
            color: 'var(--accent-on-strong)',
          }}
        >
          {saving && <Loader2 size={16} className="animate-spin" />}
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>

      {/* Personalized Training Profile Section */}
      <section
        className="theme-surface mt-6 max-w-xl rounded-[var(--radius-card)] border p-6 sm:p-8"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p
              className="text-xs font-medium uppercase tracking-[0.14em]"
              style={{ color: 'var(--accent-ink)' }}
            >
              Training Personalization
            </p>
            <h2 className="font-editorial mt-1 text-xl font-normal">
              {trainingProfile
                ? BODY_TYPES.find((b) => b.id === trainingProfile.bodyType)?.label ??
                  'Your build profile'
                : 'No build matched yet'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openPersonalizeModal({ intent: 'edit', step: 1 })}
            className="inline-flex min-h-[40px] items-center rounded-full border px-4 text-xs font-medium transition-colors hover:border-[var(--accent)]"
            style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
          >
            Edit my training profile
          </button>
        </div>

        {trainingProfile ? (
          <div className="mt-4 space-y-2 text-sm" style={{ color: 'var(--muted)' }}>
            <p>
              Level: <strong style={{ color: 'var(--ink)' }}>{trainingProfile.level}</strong>{' '}
              · {trainingProfile.preferredDuration} min · {trainingProfile.daysPerWeek}x/week ·
              Demo figure:{' '}
              <strong className="capitalize" style={{ color: 'var(--ink)' }}>
                {trainingProfile.figure}
              </strong>
            </p>
            {trainingProfile.goals.length > 0 && (
              <p>
                Goals:{' '}
                <strong style={{ color: 'var(--ink)' }}>
                  {trainingProfile.goals
                    .map(
                      (id) => TRAINING_GOALS.find((g) => g.id === id)?.label ?? id
                    )
                    .join(', ')}
                </strong>
              </p>
            )}
            <p className="pt-1 text-xs">
              Body types are a starting point, not a label. Everyone is different, and you can
              choose any class.
            </p>
          </div>
        ) : (
          <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
            Match your build, goals, and experience level to highlight recommended studio tracks
            and classes.
          </p>
        )}
      </section>
    </AppLayout>
  );
}
