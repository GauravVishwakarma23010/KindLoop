import React, { useEffect, useState } from 'react';
import {
  Search,
  MapPin,
  ShieldCheck,
  Phone,
  FileText,
  KeyRound,
  CalendarClock,
  Package,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import StatusBadge from '../components/StatusBadge';
import StatusTimeline from '../components/StatusTimeline';
import ReceiptModal from '../components/ReceiptModal';
import { estimateWeightKg, sumItems } from '../utils/format';

export default function TrackDonationPage() {
  const { donations, ngos, categories, trackCodeQuery, setTrackCodeQuery } = useApp();
  const [input, setInput] = useState(trackCodeQuery || 'DRP-2026-00482');
  const [receiptDonation, setReceiptDonation] = useState(null);

  useEffect(() => {
    if (trackCodeQuery) setInput(trackCodeQuery);
  }, [trackCodeQuery]);

  const matched = donations.find(
    (d) => d.trackingCode.toLowerCase() === (trackCodeQuery || '').trim().toLowerCase()
  );
  const ngo = matched ? ngos.find((n) => n.id === matched.organizationId) : null;
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  const handleSubmit = (e) => {
    e.preventDefault();
    setTrackCodeQuery(input.trim().toUpperCase());
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">
          Real-Time Transparency
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-ink sm:text-4xl">
          Track Your Donation
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-ink-secondary">
          Enter your tracking code to follow every verified milestone from pickup confirmation to
          final distribution.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-line bg-surface p-2 shadow-sm"
      >
        <Search className="ml-2.5 h-5 w-5 text-ink-muted" />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g., DRP-2026-00482"
          className="w-full bg-transparent px-1 py-2 font-mono text-sm text-ink placeholder:font-sans placeholder:text-ink-muted focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 whitespace-nowrap rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-brand-ink hover:bg-brand-strong cursor-pointer"
        >
          Track Status
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-ink-muted">
        <span>Try sample codes:</span>
        {donations.slice(0, 4).map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => {
              setInput(d.trackingCode);
              setTrackCodeQuery(d.trackingCode);
            }}
            className="rounded-lg border border-line bg-surface px-2.5 py-1 font-mono text-[11px] font-semibold text-ink-secondary hover:border-brand/60 hover:text-brand cursor-pointer"
          >
            {d.trackingCode}
          </button>
        ))}
      </div>

      {!matched ? (
        <div className="mt-10 card-surface rounded-2xl p-10 text-center">
          <p className="font-display text-lg font-bold text-ink">No donation found for "{trackCodeQuery}"</p>
          <p className="mt-1 text-sm text-ink-muted">
            Double-check the tracking code or pick one of the sample IDs above.
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-6">
          {/* Summary Card */}
          <div className="card-surface rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Tracking Reference
                </p>
                <h2 className="mt-0.5 font-mono text-2xl font-bold text-ink">
                  {matched.trackingCode}
                </h2>
                <p className="mt-1 text-xs text-ink-secondary">
                  Donor: <strong className="text-ink">{matched.donorName}</strong> ·{' '}
                  {sumItems(matched)} items (~{estimateWeightKg(matched, categories)} kg est.)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={matched.status} />
                <button
                  type="button"
                  onClick={() => setReceiptDonation(matched)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-brand/50 cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Receipt
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-line bg-surface-muted/50 p-4">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand" />
                  Recipient NGO
                </p>
                <p className="mt-1.5 text-sm font-bold text-ink">{ngo?.name}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{ngo?.type} · {ngo?.city}</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface-muted/50 p-4">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <CalendarClock className="h-3.5 w-3.5 text-brand" />
                  Scheduled Pickup
                </p>
                <p className="mt-1.5 font-mono text-sm font-bold text-ink">{matched.scheduledDate}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{matched.scheduledSlot}</p>
              </div>
              <div className="rounded-2xl border border-brand/25 bg-brand-soft/60 p-4">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-strong">
                  <KeyRound className="h-3.5 w-3.5" />
                  Handover OTP
                </p>
                <p className="mt-1.5 font-mono text-xl font-extrabold tracking-[0.2em] text-brand-strong">
                  {matched.handoverOtp}
                </p>
                <p className="text-[11px] text-ink-secondary">Share at doorstep handover</p>
              </div>
            </div>

            {matched.assignedStaffName && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-xs">
                <span className="text-ink-secondary">
                  Assigned volunteer: <strong className="text-ink">{matched.assignedStaffName}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-ink">
                  <Phone className="h-3.5 w-3.5 text-brand" />
                  {matched.assignedStaffPhone}
                </span>
              </div>
            )}

            <div className="mt-8">
              <h3 className="mb-4 font-display text-base font-bold text-ink">Lifecycle Progress</h3>
              <StatusTimeline donation={matched} />
            </div>
          </div>

          {/* Items & Address */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="card-surface rounded-2xl p-6">
              <h3 className="inline-flex items-center gap-2 font-display text-base font-bold text-ink">
                <Package className="h-4 w-4 text-brand" />
                Listed Items ({sumItems(matched)})
              </h3>
              <div className="mt-4 space-y-3">
                {matched.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-line bg-surface-muted/40 p-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-ink">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-ink-muted">
                        {catMap[item.categoryId]} · {item.condition} · {item.sizeOrAge || 'Standard'}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-ink">×{item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-surface rounded-2xl p-6">
              <h3 className="inline-flex items-center gap-2 font-display text-base font-bold text-ink">
                <MapPin className="h-4 w-4 text-brand" />
                Pickup Location
              </h3>
              <p className="mt-3 text-sm font-medium text-ink">{matched.pickupAddress.street}</p>
              {matched.pickupAddress.landmark && (
                <p className="mt-1 text-xs text-ink-muted">Landmark: {matched.pickupAddress.landmark}</p>
              )}
              <p className="mt-1 text-xs text-ink-secondary">
                {matched.pickupAddress.city}, {matched.pickupAddress.state} —{' '}
                <span className="font-mono font-semibold">{matched.pickupAddress.pincode}</span>
              </p>
              {matched.notes && (
                <div className="mt-4 rounded-xl bg-surface-muted p-3 text-xs text-ink-secondary">
                  <strong className="text-ink">Pickup note:</strong> {matched.notes}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ReceiptModal donation={receiptDonation} onClose={() => setReceiptDonation(null)} />
    </div>
  );
}
