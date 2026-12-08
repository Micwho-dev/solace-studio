import { useEffect, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { AppLayout } from '../../components/layout/AppLayout';

export function MemberProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();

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
    </AppLayout>
  );
}
