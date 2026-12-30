import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  KeyRound,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
  Star,
  Truck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TIME_SLOTS } from '../data/seedData';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { formatDate, isSlaBreached, sumItems } from '../utils/format';

export default function NgoDashboardPage() {
  const {
    ngos,
    donations,
    categories,
    activeNgoId,
    setActiveNgoId,
    updateDonationStatus,
    updateNgoPreferences,
    navigate,
  } = useApp();

  const activeNgo = ngos.find((n) => n.id === activeNgoId) || ngos[0];
  const [tab, setTab] = useState('queue'); // queue | active | settings
  const [acceptTarget, setAcceptTarget] = useState(null);
  const [staffName, setStaffName] = useState('Ramesh Kumar');
  const [staffPhone, setStaffPhone] = useState('+91-98450-11990');
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState(TIME_SLOTS[0]);
  const [otpTarget, setOtpTarget] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [distributeTarget, setDistributeTarget] = useState(null);
  const [distNote, setDistNote] = useState('');
  const [urgentDraft, setUrgentDraft] = useState(activeNgo?.urgentNeeds.join(', ') || '');

  const orgDonations = useMemo(
    () => donations.filter((d) => d.organizationId === activeNgo?.id),
    [donations, activeNgo?.id]
  );

  const incomingQueue = orgDonations.filter((d) => ['REQUESTED', 'RESCHEDULE_PROPOSED'].includes(d.status));
  const activePickups = orgDonations.filter((d) =>
    ['ACCEPTED', 'PICKUP_SCHEDULED', 'COLLECTED', 'RECEIVED_VERIFIED', 'DISTRIBUTED'].includes(d.status)
  );

  const handleOtpConfirm = () => {
    if (!otpTarget) return;
    if (otpInput.trim() !== otpTarget.handoverOtp) {
      setOtpError(`Incorrect OTP. (Demo hint: ${otpTarget.handoverOtp})`);
      return;
    }
    updateDonationStatus(otpTarget.id, 'COLLECTED', {
      actor: activeNgo.name,
      note: `Handover confirmed with donor OTP #${otpInput.trim()}.`,
    });
    setOtpTarget(null);
    setOtpInput('');
    setOtpError('');
  };

  if (!activeNgo) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-warm">NGO Operations Portal</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-extrabold text-ink">{activeNgo.name}</h1>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                activeNgo.verificationStatus === 'VERIFIED'
                  ? 'bg-brand-soft text-brand-strong'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {activeNgo.verificationStatus.replace(/_/g, ' ')}
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            {activeNgo.type} · {activeNgo.locality}, {activeNgo.city}
          </p>
        </div>

        {/* Switch active NGO for demo */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={activeNgo.id}
            onChange={(e) => {
              setActiveNgoId(e.target.value);
              const next = ngos.find((x) => x.id === e.target.value);
              if (next) setUrgentDraft(next.urgentNeeds.join(', '));
            }}
            className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink focus:border-brand focus:outline-none"
          >
            {ngos.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name} ({n.verificationStatus === 'VERIFIED' ? 'Verified' : 'Pending'})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => navigate('ngo-onboarding')}
            className="rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-bold text-ink hover:border-brand/50 cursor-pointer"
          >
            + Onboard New NGO
          </button>
        </div>
      </div>

      {/* Accepting requests toggle banner */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-warm-soft text-warm">
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">
              {activeNgo.acceptingRequests ? 'Accepting New Donation Requests' : 'Incoming Requests Paused'}
            </p>
            <p className="text-xs text-ink-muted">
              Toggle off when your center storage is temporarily full.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={activeNgo.verificationStatus !== 'VERIFIED'}
          onClick={() =>
            updateNgoPreferences(activeNgo.id, { acceptingRequests: !activeNgo.acceptingRequests })
          }
          className={`rounded-full px-4 py-2 text-xs font-bold cursor-pointer disabled:opacity-45 ${
            activeNgo.acceptingRequests
              ? 'bg-brand text-brand-ink'
              : 'border border-line-strong bg-surface-muted text-ink-secondary'
          }`}
        >
          {activeNgo.acceptingRequests ? 'Pause Requests' : 'Resume Requests'}
        </button>
      </div>

      {/* KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: 'Incoming Queue', value: incomingQueue.length, icon: Package },
          { label: 'Total Completed', value: activeNgo.totalCompleted, icon: CheckCircle2 },
          { label: 'Avg. Donor Rating', value: activeNgo.rating > 0 ? `${activeNgo.rating} / 5` : 'New', icon: Star },
          { label: 'Daily Capacity', value: `${activeNgo.pickupCapacityPerDay} slots`, icon: Truck },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="card-surface rounded-2xl p-5">
              <Icon className="h-5 w-5 text-warm" />
              <p className="mt-3 font-display text-2xl font-extrabold text-ink">{k.value}</p>
              <p className="text-xs font-medium text-ink-muted">{k.label}</p>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-line pb-3">
        {[
          { id: 'queue', label: `Incoming Queue (${incomingQueue.length})` },
          { id: 'active', label: `Pickups & Fulfillment (${activePickups.length})` },
          { id: 'settings', label: 'Needs & Beneficiary Profile' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-xs font-bold cursor-pointer ${
              tab === t.id ? 'bg-brand text-brand-ink' : 'bg-surface-muted text-ink-secondary hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'queue' && (
        <div className="mt-6 space-y-4">
          {incomingQueue.length === 0 ? (
            <div className="card-surface rounded-2xl p-10 text-center">
              <p className="font-display text-base font-bold text-ink">All caught up!</p>
              <p className="mt-1 text-xs text-ink-muted">No pending pickup requests for {activeNgo.name}.</p>
            </div>
          ) : (
            incomingQueue.map((d) => (
              <div key={d.id} className="card-surface rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-ink">{d.trackingCode}</span>
                      <StatusBadge status={d.status} />
                      {isSlaBreached(d) && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
                          SLA &gt; 24h
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm font-bold text-ink">
                      {sumItems(d)} items: {d.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-ink-muted">
                      <Lock className="h-3.5 w-3.5 text-brand" />
                      Approximate area: <strong className="text-ink-secondary">{d.pickupAddress.city} — {d.pickupAddress.pincode}</strong>
                      <span>(exact street masked until accepted)</span>
                    </p>
                    <p className="mt-1 text-xs text-ink-secondary">
                      Preferred slot: <strong className="font-mono">{d.scheduledDate} · {d.scheduledSlot}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setAcceptTarget(d)}
                      className="rounded-xl bg-brand px-4 py-2 text-xs font-bold text-brand-ink hover:bg-brand-strong cursor-pointer"
                    >
                      Accept &amp; Assign Staff
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRescheduleTarget(d);
                        setNewDate(d.scheduledDate);
                        setNewSlot(d.scheduledSlot);
                      }}
                      className="rounded-xl border border-line bg-surface-muted px-3.5 py-2 text-xs font-semibold text-ink cursor-pointer"
                    >
                      Propose New Slot
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDonationStatus(d.id, 'DECLINED', {
                          actor: activeNgo.name,
                          note: 'Declined due to capacity limits.',
                        })
                      }
                      className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'active' && (
        <div className="mt-6 space-y-4">
          {activePickups.length === 0 ? (
            <div className="card-surface rounded-2xl p-10 text-center text-sm text-ink-muted">
              No active pickups yet. Accept a request from the queue to get started.
            </div>
          ) : (
            activePickups.map((d) => (
              <div key={d.id} className="card-surface rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-ink">{d.trackingCode}</span>
                      <StatusBadge status={d.status} />
                    </div>
                    <p className="mt-2 text-sm font-bold text-ink">
                      {d.donorName} · {sumItems(d)} items
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-ink-secondary">
                      <MapPin className="h-3.5 w-3.5 text-brand" />
                      {d.pickupAddress.street}, {d.pickupAddress.city} — {d.pickupAddress.pincode}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Slot: {formatDate(d.scheduledDate)} ({d.scheduledSlot}) · Staff:{' '}
                      {d.assignedStaffName || 'Unassigned'}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {d.status === 'ACCEPTED' && (
                      <button
                        type="button"
                        onClick={() =>
                          updateDonationStatus(d.id, 'PICKUP_SCHEDULED', {
                            actor: activeNgo.name,
                            note: 'Volunteer dispatched / slot finalized.',
                          })
                        }
                        className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                      >
                        Mark Pickup Scheduled
                      </button>
                    )}
                    {['ACCEPTED', 'PICKUP_SCHEDULED'].includes(d.status) && (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpTarget(d);
                          setOtpInput('');
                          setOtpError('');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-bold text-brand-ink cursor-pointer"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        Verify OTP &amp; Collect
                      </button>
                    )}
                    {d.status === 'COLLECTED' && (
                      <button
                        type="button"
                        onClick={() =>
                          updateDonationStatus(d.id, 'RECEIVED_VERIFIED', {
                            actor: activeNgo.name,
                            note: `All ${sumItems(d)} items logged and inspected at center.`,
                          })
                        }
                        className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                      >
                        Mark Received &amp; Verified
                      </button>
                    )}
                    {d.status === 'RECEIVED_VERIFIED' && (
                      <button
                        type="button"
                        onClick={() => {
                          setDistributeTarget(d);
                          setDistNote('');
                        }}
                        className="rounded-xl bg-brand px-3.5 py-2 text-xs font-bold text-brand-ink cursor-pointer"
                      >
                        Log Distribution Proof
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'settings' && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="card-surface rounded-2xl p-6 space-y-4">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-ink">
              <Users className="h-4 w-4 text-brand" />
              Beneficiary Summary
            </h2>
            <p className="text-xs leading-relaxed text-ink-secondary">
              {activeNgo.beneficiarySummary}
            </p>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">
                Urgent Needs (comma-separated)
              </label>
              <input
                type="text"
                value={urgentDraft}
                onChange={(e) => setUrgentDraft(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                updateNgoPreferences(activeNgo.id, {
                  urgentNeeds: urgentDraft.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              className="rounded-xl bg-brand px-4 py-2 text-xs font-bold text-brand-ink cursor-pointer"
            >
              Update Urgent Needs
            </button>
          </div>

          <div className="card-surface rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-ink">Accepted Item Categories</h2>
            <div className="flex flex-wrap gap-2">
              {categories.filter((c) => c.isActive).map((cat) => {
                const enabled = activeNgo.acceptedCategories.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      updateNgoPreferences(activeNgo.id, {
                        acceptedCategories: enabled
                          ? activeNgo.acceptedCategories.filter((x) => x !== cat.id)
                          : [...activeNgo.acceptedCategories, cat.id],
                      })
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      enabled
                        ? 'border-brand bg-brand-soft text-brand-strong'
                        : 'border-line bg-surface text-ink-muted'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Accept Modal */}
      <Modal
        open={!!acceptTarget}
        onClose={() => setAcceptTarget(null)}
        title="Accept Pickup & Assign Volunteer"
        subtitle={acceptTarget?.trackingCode}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-ink-secondary">
            Accepting reveals the donor&apos;s exact pickup street address and sends them your coordinator contact.
          </p>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-secondary">Volunteer / Staff Name</label>
            <input
              type="text"
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-secondary">Volunteer Phone</label>
            <input
              type="tel"
              value={staffPhone}
              onChange={(e) => setStaffPhone(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              updateDonationStatus(acceptTarget.id, 'ACCEPTED', {
                actor: activeNgo.name,
                staffName,
                staffPhone,
                note: `Accepted slot and assigned ${staffName}. Address unlocked.`,
              });
              setAcceptTarget(null);
            }}
            className="w-full rounded-xl bg-brand py-2.5 text-sm font-bold text-brand-ink cursor-pointer"
          >
            Confirm Acceptance
          </button>
        </div>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        open={!!rescheduleTarget}
        onClose={() => setRescheduleTarget(null)}
        title="Propose Alternate Slot"
        subtitle={rescheduleTarget?.trackingCode}
        size="sm"
      >
        <div className="space-y-4">
          <input
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink"
          />
          <select
            value={newSlot}
            onChange={(e) => setNewSlot(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink"
          >
            {TIME_SLOTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              updateDonationStatus(rescheduleTarget.id, 'RESCHEDULE_PROPOSED', {
                actor: activeNgo.name,
                newDate,
                newSlot,
                note: `Suggested alternate slot: ${newDate} (${newSlot}).`,
              });
              setRescheduleTarget(null);
            }}
            className="w-full rounded-xl bg-warm py-2.5 text-sm font-bold text-white cursor-pointer"
          >
            Send Proposal to Donor
          </button>
        </div>
      </Modal>

      {/* OTP Modal */}
      <Modal
        open={!!otpTarget}
        onClose={() => setOtpTarget(null)}
        title="Verify Handover OTP"
        subtitle={`Donation ${otpTarget?.trackingCode}`}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-ink-secondary">
            Ask the donor for their 4-digit handover code to confirm doorstep collection.{' '}
            <span className="font-mono text-ink-muted">(Demo OTP: {otpTarget?.handoverOtp})</span>
          </p>
          <input
            type="text"
            maxLength={4}
            value={otpInput}
            onChange={(e) => setOtpInput(e.target.value)}
            placeholder="4-digit code"
            className="w-full rounded-xl border border-line bg-surface-muted/40 px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.35em] text-ink focus:border-brand focus:outline-none"
          />
          {otpError && <p className="text-xs font-semibold text-rose-600">{otpError}</p>}
          <button
            type="button"
            onClick={handleOtpConfirm}
            className="w-full rounded-xl bg-brand py-2.5 text-sm font-bold text-brand-ink cursor-pointer"
          >
            Verify &amp; Mark Collected
          </button>
        </div>
      </Modal>

      {/* Distribute Modal */}
      <Modal
        open={!!distributeTarget}
        onClose={() => setDistributeTarget(null)}
        title="Confirm Distribution to Beneficiaries"
        subtitle={distributeTarget?.trackingCode}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-ink-secondary">
            Share a short, privacy-safe impact note so the donor sees how their items helped.
          </p>
          <textarea
            rows={3}
            value={distNote}
            onChange={(e) => setDistNote(e.target.value)}
            placeholder="e.g., Distributed to 12 school children during our weekly kit drive."
            className="w-full rounded-xl border border-line bg-surface-muted/40 p-3 text-sm text-ink focus:border-brand focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              updateDonationStatus(distributeTarget.id, 'DISTRIBUTED', {
                actor: activeNgo.name,
                distributionNote: distNote || 'Distributed to verified beneficiaries.',
                note: distNote || 'Items distributed to beneficiaries. Thank you!',
              });
              setDistributeTarget(null);
            }}
            className="w-full rounded-xl bg-brand py-2.5 text-sm font-bold text-brand-ink cursor-pointer"
          >
            Complete Donation Lifecycle
          </button>
        </div>
      </Modal>
    </div>
  );
}
