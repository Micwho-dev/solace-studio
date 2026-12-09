import { useMemo, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { useAdminStore } from '../../lib/adminStoreContext';
import { downloadCsv, type PaymentStatus } from '../../lib/adminMockData';
import { useToast } from '../../lib/toast';

export function AdminPaymentsPage() {
  const { payments, plans, refundPayment } = useAdminStore();
  const { showToast } = useToast();

  const [planFilter, setPlanFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentStatus>('all');
  const [fromDate, setFromDate] = useState('2026-12-01');
  const [refundId, setRefundId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      payments.filter((p) => {
        if (planFilter !== 'all' && p.planName !== planFilter) return false;
        if (statusFilter !== 'all' && p.status !== statusFilter) return false;
        if (fromDate && p.date < fromDate) return false;
        return true;
      }),
    [payments, planFilter, statusFilter, fromDate]
  );

  const totalPaid = filtered
    .filter((p) => p.status === 'Paid')
    .reduce((s, p) => s + p.amountPhp, 0);
  const totalRefunded = filtered
    .filter((p) => p.status === 'Refunded')
    .reduce((s, p) => s + p.amountPhp, 0);

  function handleExportCsv() {
    downloadCsv(
      'solace-payments.csv',
      ['Date', 'Member', 'Plan', 'Amount (PHP)', 'Method', 'Status', 'Receipt'],
      filtered.map((p) => [
        p.date,
        p.memberName,
        p.planName,
        p.amountPhp,
        p.method,
        p.status,
        p.receiptNo,
      ])
    );
    showToast(`Exported ${filtered.length} transactions to CSV.`, 'success');
  }

  return (
    <AdminLayout
      title="Payments"
      subtitle="Audit membership charges, pending receipts, and issue refunds cleanly."
      actions={
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium"
          style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
        >
          <Download size={14} /> Export CSV
        </button>
      }
    >
      {/* Totals Strip */}
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="theme-surface rounded-[var(--radius-card)] border p-4">
          <span className="text-[11px] uppercase" style={{ color: 'var(--muted)' }}>
            Settled Total
          </span>
          <p className="font-editorial tabular-nums mt-1 text-2xl">
            ₱{totalPaid.toLocaleString('en-PH')}
          </p>
        </div>
        <div className="theme-surface rounded-[var(--radius-card)] border p-4">
          <span className="text-[11px] uppercase" style={{ color: 'var(--muted)' }}>
            Refunded Total
          </span>
          <p className="font-editorial tabular-nums mt-1 text-2xl" style={{ color: 'var(--danger)' }}>
            ₱{totalRefunded.toLocaleString('en-PH')}
          </p>
        </div>
        <div className="theme-surface rounded-[var(--radius-card)] border p-4">
          <span className="text-[11px] uppercase" style={{ color: 'var(--muted)' }}>
            Matching Receipts
          </span>
          <p className="font-editorial tabular-nums mt-1 text-2xl">{filtered.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          aria-label="Filter from date"
          className="min-h-[40px] rounded-full border px-3.5 text-xs"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
        />
        <select
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          aria-label="Filter by plan"
          className="min-h-[40px] rounded-full border px-4 text-xs font-medium"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
        >
          <option value="all">All plans</option>
          {plans.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | PaymentStatus)}
          aria-label="Filter by payment status"
          className="min-h-[40px] rounded-full border px-4 text-xs font-medium"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
        >
          <option value="all">All statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      <div
        className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr
                className="border-b text-[11px] font-medium uppercase tracking-[0.12em]"
                style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
              >
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Member</th>
                <th className="px-4 py-3.5">Plan</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Method</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Receipt</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 tabular-nums text-xs">{p.date}</td>
                  <td className="px-4 py-3 font-medium">{p.memberName}</td>
                  <td className="px-4 py-3 text-xs">{p.planName}</td>
                  <td className="px-4 py-3 tabular-nums text-xs font-semibold">
                    ₱{p.amountPhp.toLocaleString('en-PH')}
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--muted)' }}>
                    {p.method}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span
                      style={{
                        color:
                          p.status === 'Refunded'
                            ? 'var(--danger)'
                            : p.status === 'Pending'
                              ? '#e07b5a'
                              : 'var(--success)',
                      }}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px]" style={{ color: 'var(--muted)' }}>
                    {p.receiptNo}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {p.status === 'Paid' && (
                      <button
                        type="button"
                        onClick={() => setRefundId(p.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[11px]"
                        style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                      >
                        <RotateCcw size={11} /> Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(refundId)}
        title="Issue payment refund?"
        description="This marks the transaction as Refunded and logs the adjustment in studio totals."
        confirmLabel="Confirm refund"
        onCancel={() => setRefundId(null)}
        onConfirm={() => {
          if (refundId) {
            refundPayment(refundId);
            showToast('Transaction marked Refunded.', 'info');
          }
          setRefundId(null);
        }}
      />
    </AdminLayout>
  );
}
