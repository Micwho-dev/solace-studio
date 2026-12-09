import { useState, type FormEvent } from 'react';
import { Megaphone, Plus, Send, Trash2, X } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { useAdminStore } from '../../lib/adminStoreContext';
import type { AnnouncementStatus } from '../../lib/adminMockData';
import { useToast } from '../../lib/toast';

const AUDIENCES = [
  'All members',
  'Drop-In Pass',
  'Starter 4',
  'Studio 8',
  'Solace Unlimited',
  'Muscle Building',
  'Yoga',
  'Calisthenics',
  'Pilates',
  'HIIT',
  'Mobility',
];

export function AdminAnnouncementsPage() {
  const { announcements, saveAnnouncement, deleteAnnouncement } = useAdminStore();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState('All members');
  const [status, setStatus] = useState<AnnouncementStatus>('Published');
  const [publishAt, setPublishAt] = useState('2026-12-09');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function handleSave(e: FormEvent) {
    e.preventDefault();
    saveAnnouncement({
      id: `ann-${Date.now()}`,
      title: title.trim(),
      body: body.trim(),
      audience,
      status,
      publishAt,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(false);
    setTitle('');
    setBody('');
    showToast(
      status === 'Published'
        ? 'Announcement published to member dashboard.'
        : `Announcement saved as ${status}.`,
      'success'
    );
  }

  return (
    <AdminLayout
      title="Announcements"
      subtitle="Publish studio closures, schedule updates, and discipline notices directly to member accounts."
      actions={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--accent-strong)',
            color: 'var(--accent-on-strong)',
          }}
        >
          <Plus size={14} /> New announcement
        </button>
      }
    >
      <div className="space-y-4">
        {announcements.map((a) => (
          <article
            key={a.id}
            className="theme-surface rounded-[var(--radius-card)] border p-5"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em]"
                    style={{
                      borderColor:
                        a.status === 'Published' ? 'var(--success)' : '#e07b5a',
                      color:
                        a.status === 'Published' ? 'var(--success)' : '#e07b5a',
                    }}
                  >
                    <Megaphone size={11} /> {a.status}
                  </span>
                  <span
                    className="rounded-full border px-2.5 py-0.5 text-[10px]"
                    style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
                  >
                    Audience: {a.audience}
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
                    Date: {a.publishAt}
                  </span>
                </div>
                <h2 className="font-editorial mt-2 text-xl font-normal">{a.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {a.body}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {a.status !== 'Published' && (
                  <button
                    type="button"
                    onClick={() => {
                      saveAnnouncement({ ...a, status: 'Published' });
                      showToast(`Published "${a.title}" to members.`, 'success');
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--accent-strong)',
                      color: 'var(--accent-on-strong)',
                    }}
                  >
                    <Send size={12} /> Publish
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteId(a.id)}
                  aria-label={`Delete ${a.title}`}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 text-xs"
                  style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Create announcement"
        >
          <form
            onSubmit={handleSave}
            className="theme-surface w-full max-w-lg space-y-4 rounded-[var(--radius-card)] border p-6"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-normal">New announcement</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--hairline)' }}
              >
                <X size={16} />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Headline (e.g. Holiday Studio Hours)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            />
            <textarea
              rows={3}
              required
              placeholder="Write clear details for members…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-sm"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] uppercase" style={{ color: 'var(--muted)' }}>Audience</label>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="mt-1 min-h-[38px] w-full rounded-xl border px-2.5 text-xs"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  {AUDIENCES.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] uppercase" style={{ color: 'var(--muted)' }}>Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AnnouncementStatus)}
                  className="mt-1 min-h-[38px] w-full rounded-xl border px-2.5 text-xs"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  <option value="Published">Publish now</option>
                  <option value="Scheduled">Schedule</option>
                  <option value="Draft">Save draft</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] uppercase" style={{ color: 'var(--muted)' }}>Date</label>
                <input
                  type="date"
                  value={publishAt}
                  onChange={(e) => setPublishAt(e.target.value)}
                  className="mt-1 min-h-[38px] w-full rounded-xl border px-2.5 text-xs"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[40px] rounded-full border px-4 text-xs"
                style={{ borderColor: 'var(--hairline)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-full px-5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--accent-strong)',
                  color: 'var(--accent-on-strong)',
                }}
              >
                Save announcement
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete announcement?"
        description="This removes the announcement from both admin records and the member dashboard."
        confirmLabel="Delete"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteAnnouncement(deleteId);
            showToast('Announcement deleted.', 'info');
          }
          setDeleteId(null);
        }}
      />
    </AdminLayout>
  );
}
