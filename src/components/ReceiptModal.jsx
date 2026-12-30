import React from 'react';
import { Leaf, Printer, ShieldCheck } from 'lucide-react';
import Modal from './Modal';
import { useApp } from '../context/AppContext';
import { estimateWeightKg, formatDate, sumItems } from '../utils/format';

export default function ReceiptModal({ donation, onClose }) {
  const { ngos, categories } = useApp();
  if (!donation) return null;
  const ngo = ngos.find((n) => n.id === donation.organizationId);
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  return (
    <Modal
      open={!!donation}
      onClose={onClose}
      title="Donation Acknowledgment Receipt"
      subtitle={`Tracking ID: ${donation.trackingCode}`}
      size="lg"
    >
      <div className="print-area rounded-2xl border border-line bg-surface-muted/30 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-brand-ink">
              <Leaf className="h-5 w-5" />
            </span>
            <div>
              <h4 className="font-display text-lg font-extrabold text-ink">KindLoop</h4>
              <p className="text-xs text-ink-muted">Non-Monetary Donation &amp; Reuse Receipt</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-mono text-sm font-bold text-ink">{donation.trackingCode}</p>
            <p className="text-xs text-ink-muted">Issued {formatDate(donation.updatedAt)}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">Donor</p>
            <p className="mt-1 text-sm font-bold text-ink">{donation.donorName}</p>
            <p className="mt-0.5 text-xs text-ink-secondary">
              {donation.pickupAddress.street}, {donation.pickupAddress.city} — {donation.pickupAddress.pincode}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">Recipient Organization</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-ink">
              {ngo?.name || 'Verified Partner NGO'}
              <ShieldCheck className="h-4 w-4 text-brand" />
            </p>
            <p className="mt-0.5 text-xs text-ink-secondary">
              {ngo?.registrationNumber || 'Registered Non-Profit'} · {ngo?.city}
            </p>
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-xl border border-line bg-surface">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface-muted text-ink-muted">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Item</th>
                <th className="px-3.5 py-2.5 font-semibold">Category</th>
                <th className="px-3.5 py-2.5 font-semibold">Condition</th>
                <th className="px-3.5 py-2.5 text-right font-semibold">Qty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {donation.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-3.5 py-2.5 font-medium text-ink">{item.name}</td>
                  <td className="px-3.5 py-2.5 text-ink-secondary">{catMap[item.categoryId] || 'General'}</td>
                  <td className="px-3.5 py-2.5 text-ink-secondary">{item.condition}</td>
                  <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-ink">{item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand-soft/60 px-4 py-3 text-xs">
          <span className="font-semibold text-brand-strong">
            Total Items Reused: {sumItems(donation)}
          </span>
          <span className="font-mono font-semibold text-brand-strong">
            Est. Landfill Diverted: ~{estimateWeightKg(donation, categories)} kg
          </span>
        </div>

        {donation.distributionNote && (
          <p className="mt-3 text-xs text-ink-secondary">
            <strong className="text-ink">Distribution note:</strong> {donation.distributionNote}
          </p>
        )}

        <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
          This digital acknowledgment confirms non-monetary in-kind items donated for community
          reuse. No cash value or tax-deduction appraisal is asserted by KindLoop.
        </p>
      </div>

      <div className="mt-4 flex justify-end gap-2 no-print">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink-secondary hover:text-ink cursor-pointer"
        >
          Close
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-brand-ink hover:bg-brand-strong cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          Print / Save PDF
        </button>
      </div>
    </Modal>
  );
}
