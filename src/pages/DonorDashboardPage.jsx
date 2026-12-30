import React, { useMemo, useState } from 'react';
import {
  PlusCircle,
  Package,
  Truck,
  CheckCircle2,
  Leaf,
  MapPin,
  Star,
  FileText,
  Trash2,
  AlertTriangle,
  Eye,
  XCircle,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CITIES } from '../data/seedData';
import StatusBadge from '../components/StatusBadge';
import ReceiptModal from '../components/ReceiptModal';
import Modal from '../components/Modal';
import { estimateWeightKg, formatDate, sumItems } from '../utils/format';

export default function DonorDashboardPage() {
  const {
    currentUser,
    donations,
    ngos,
    categories,
    locations,
    navigate,
    updateDonationStatus,
    submitFeedback,
    raiseDispute,
    addLocation,
    deleteLocation,
    setDefaultLocation,
  } = useApp();

  const [tab, setTab] = useState('donations'); // donations | addresses
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [receiptDonation, setReceiptDonation] = useState(null);
  const [ratingTarget, setRatingTarget] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [disputeTarget, setDisputeTarget] = useState(null);
  const [disputeCategory, setDisputeCategory] = useState('Pickup No-Show');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [showAddLoc, setShowAddLoc] = useState(false);
  const [locForm, setLocForm] = useState({
    label: '',
    street: '',
    landmark: '',
    city: CITIES[0],
    state: 'Karnataka',
    pincode: '',
    isDefault: false,
  });

  const ngoMap = useMemo(() => Object.fromEntries(ngos.map((n) => [n.id, n])), [ngos]);

  const myDonations = useMemo(
    () => donations.filter((d) => d.donorId === currentUser.id),
    [donations, currentUser.id]
  );

  const filtered = useMemo(() => {
    if (statusFilter === 'ALL') return myDonations;
    if (statusFilter === 'ACTIVE') {
      return myDonations.filter((d) =>
        ['REQUESTED', 'RESCHEDULE_PROPOSED', 'ACCEPTED', 'PICKUP_SCHEDULED', 'COLLECTED', 'RECEIVED_VERIFIED'].includes(d.status)
      );
    }
    return myDonations.filter((d) => d.status === statusFilter);
  }, [myDonations, statusFilter]);

  const totalItems = myDonations.reduce((acc, d) => acc + sumItems(d), 0);
  const totalKg = Math.round(
    myDonations.reduce((acc, d) => acc + estimateWeightKg(d, categories), 0) * 10
  ) / 10;
  const activeCount = myDonations.filter((d) =>
    ['REQUESTED', 'RESCHEDULE_PROPOSED', 'ACCEPTED', 'PICKUP_SCHEDULED', 'COLLECTED'].includes(d.status)
  ).length;
  const completedCount = myDonations.filter((d) => d.status === 'DISTRIBUTED').length;

  const handleSaveLoc = (e) => {
    e.preventDefault();
    if (!locForm.street.trim() || !locForm.pincode.trim()) return;
    addLocation({ ...locForm, label: locForm.label || `Home — ${locForm.city}` });
    setLocForm({ label: '', street: '', landmark: '', city: CITIES[0], state: 'Karnataka', pincode: '', isDefault: false });
    setShowAddLoc(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand">Donor Portal</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink">
            Welcome back, {currentUser.name.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Track scheduled doorstep pickups, download receipts, and view your reuse impact.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('donate', { clearNgo: true })}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-brand-ink shadow-sm hover:bg-brand-strong cursor-pointer"
        >
          <PlusCircle className="h-4 w-4" />
          New Donation
        </button>
      </div>

      {/* KPIs */}
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: 'Total Donations', value: myDonations.length, icon: Package },
          { label: 'Active Pickups', value: activeCount, icon: Truck },
          { label: 'Items Reused', value: totalItems, icon: CheckCircle2 },
          { label: 'Est. Waste Diverted', value: `${totalKg} kg`, icon: Leaf },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card-surface rounded-2xl p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
                <Icon className="h-4 w-4" />
              </span>
              <p className="mt-3 font-display text-2xl font-extrabold text-ink">{kpi.value}</p>
              <p className="text-xs font-medium text-ink-muted">{kpi.label}</p>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('donations')}
            className={`rounded-lg px-4 py-2 text-xs font-bold cursor-pointer ${
              tab === 'donations'
                ? 'bg-brand text-brand-ink'
                : 'bg-surface-muted text-ink-secondary hover:text-ink'
            }`}
          >
            Donation History ({myDonations.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('addresses')}
            className={`rounded-lg px-4 py-2 text-xs font-bold cursor-pointer ${
              tab === 'addresses'
                ? 'bg-brand text-brand-ink'
                : 'bg-surface-muted text-ink-secondary hover:text-ink'
            }`}
          >
            Saved Addresses ({locations.length})
          </button>
        </div>

        {tab === 'donations' && (
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'ACTIVE', 'DISTRIBUTED', 'CANCELLED'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={`rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                  statusFilter === f
                    ? 'border-brand bg-brand-soft text-brand-strong'
                    : 'border-line bg-surface text-ink-muted hover:text-ink'
                }`}
              >
                {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'donations' ? (
        <div className="mt-6 space-y-4">
          {filtered.length === 0 ? (
            <div className="card-surface rounded-2xl p-10 text-center">
              <p className="font-display text-base font-bold text-ink">No donations in this view</p>
              <button
                type="button"
                onClick={() => navigate('donate', { clearNgo: true })}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2 text-xs font-bold text-brand-ink cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" /> Schedule Your First Pickup
              </button>
            </div>
          ) : (
            filtered.map((d) => {
              const ngo = ngoMap[d.organizationId];
              const canCancel = ['REQUESTED', 'RESCHEDULE_PROPOSED', 'ACCEPTED', 'PICKUP_SCHEDULED'].includes(d.status);
              const canRate = ['RECEIVED_VERIFIED', 'DISTRIBUTED'].includes(d.status) && !d.rating;
              return (
                <div key={d.id} className="card-surface rounded-2xl p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-ink">{d.trackingCode}</span>
                        <StatusBadge status={d.status} />
                        {['ACCEPTED', 'PICKUP_SCHEDULED'].includes(d.status) && (
                          <span className="rounded-md border border-brand/30 bg-brand-soft px-2 py-0.5 font-mono text-[11px] font-bold text-brand-strong">
                            OTP: {d.handoverOtp}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm font-bold text-ink">
                        {d.items.map((it) => `${it.name} (×${it.quantity})`).join(' · ')}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        To <strong className="text-ink-secondary">{ngo?.name || 'Verified NGO'}</strong> ·
                        Pickup: {formatDate(d.scheduledDate)} ({d.scheduledSlot}) · {d.pickupAddress.city}
                      </p>
                      {d.distributionNote && (
                        <p className="mt-2 rounded-lg bg-brand-soft/60 px-3 py-1.5 text-xs font-medium text-brand-strong">
                          Impact update: {d.distributionNote}
                        </p>
                      )}
                      {d.rating && (
                        <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-300">
                          <Star className="h-3.5 w-3.5 fill-current" /> Rated {d.rating}/5
                          {d.feedbackComment && <span className="text-ink-muted font-normal">— "{d.feedbackComment}"</span>}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => navigate('track', { trackCode: d.trackingCode })}
                        className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface-muted px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand/50 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" /> Track
                      </button>
                      <button
                        type="button"
                        onClick={() => setReceiptDonation(d)}
                        className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface-muted px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand/50 cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" /> Receipt
                      </button>
                      {d.status === 'RESCHEDULE_PROPOSED' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateDonationStatus(d.id, 'ACCEPTED', {
                              actor: `${currentUser.name} (Donor)`,
                              note: 'Accepted NGO-proposed pickup window.',
                            })
                          }
                          className="rounded-xl bg-brand px-3 py-1.5 text-xs font-bold text-brand-ink cursor-pointer"
                        >
                          Accept New Slot
                        </button>
                      )}
                      {canRate && (
                        <button
                          type="button"
                          onClick={() => {
                            setRatingTarget(d);
                            setRatingValue(5);
                            setRatingComment('');
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-warm-soft px-3 py-1.5 text-xs font-bold text-warm cursor-pointer"
                        >
                          <Star className="h-3.5 w-3.5" /> Rate
                        </button>
                      )}
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() =>
                            updateDonationStatus(d.id, 'CANCELLED', {
                              actor: `${currentUser.name} (Donor)`,
                              note: 'Cancelled by donor prior to pickup.',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-500/10 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel
                        </button>
                      )}
                      {!['CANCELLED', 'DISPUTED'].includes(d.status) && (
                        <button
                          type="button"
                          onClick={() => setDisputeTarget(d)}
                          className="inline-flex items-center gap-1 rounded-xl border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-rose-600 cursor-pointer"
                          title="Report an issue"
                        >
                          <AlertTriangle className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          {completedCount > 0 && (
            <p className="pt-2 text-center text-xs text-ink-muted">
              You have completed <strong className="text-ink">{completedCount}</strong> full donation lifecycle(s) with verified distribution proof.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAddLoc(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-brand-ink cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Pickup Address
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {locations.map((loc) => (
              <div key={loc.id} className="card-surface rounded-2xl p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-brand" />
                      <h3 className="text-sm font-bold text-ink">{loc.label}</h3>
                      {loc.isDefault && (
                        <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold text-brand-strong">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-ink-secondary">{loc.street}</p>
                    {loc.landmark && <p className="text-xs text-ink-muted">Landmark: {loc.landmark}</p>}
                    <p className="mt-1 font-mono text-xs text-ink-muted">
                      {loc.city}, {loc.state} — {loc.pincode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteLocation(loc.id)}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 cursor-pointer"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {!loc.isDefault && (
                  <button
                    type="button"
                    onClick={() => setDefaultLocation(loc.id)}
                    className="mt-4 text-xs font-semibold text-brand hover:underline cursor-pointer"
                  >
                    Set as default pickup address
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      <ReceiptModal donation={receiptDonation} onClose={() => setReceiptDonation(null)} />

      {/* Rating Modal */}
      <Modal
        open={!!ratingTarget}
        onClose={() => setRatingTarget(null)}
        title="Rate Your Pickup Experience"
        subtitle={ratingTarget?.trackingCode}
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex justify-center gap-2 py-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRatingValue(n)}
                className="p-1 cursor-pointer"
              >
                <Star
                  className={`h-8 w-8 ${
                    n <= ratingValue ? 'fill-amber-400 text-amber-400' : 'text-line-strong'
                  }`}
                />
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            value={ratingComment}
            onChange={(e) => setRatingComment(e.target.value)}
            placeholder="Share a quick note about punctuality or volunteer courtesy..."
            className="w-full rounded-xl border border-line bg-surface-muted/40 p-3 text-sm text-ink focus:border-brand focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              submitFeedback(ratingTarget.id, ratingValue, ratingComment);
              setRatingTarget(null);
            }}
            className="w-full rounded-xl bg-brand py-2.5 text-sm font-bold text-brand-ink cursor-pointer"
          >
            Submit Rating
          </button>
        </div>
      </Modal>

      {/* Dispute Modal */}
      <Modal
        open={!!disputeTarget}
        onClose={() => setDisputeTarget(null)}
        title="Report an Issue"
        subtitle={disputeTarget?.trackingCode}
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-secondary">Issue Category</label>
            <select
              value={disputeCategory}
              onChange={(e) => setDisputeCategory(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            >
              <option>Pickup No-Show</option>
              <option>Delayed Arrival</option>
              <option>Item Count Mismatch</option>
              <option>Volunteer Conduct</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-secondary">Details</label>
            <textarea
              rows={3}
              value={disputeDesc}
              onChange={(e) => setDisputeDesc(e.target.value)}
              placeholder="Describe what happened so Admin can help quickly..."
              className="w-full rounded-xl border border-line bg-surface-muted/40 p-3 text-sm text-ink focus:border-brand focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (!disputeDesc.trim()) return;
              raiseDispute({ donationId: disputeTarget.id, category: disputeCategory, description: disputeDesc });
              setDisputeTarget(null);
              setDisputeDesc('');
            }}
            className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700 cursor-pointer"
          >
            Submit Complaint to Admin
          </button>
        </div>
      </Modal>

      {/* Add Address Modal */}
      <Modal
        open={showAddLoc}
        onClose={() => setShowAddLoc(false)}
        title="Add Pickup Address"
        size="md"
      >
        <form onSubmit={handleSaveLoc} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-secondary">Label</label>
            <input
              type="text"
              placeholder="e.g., Home, Office, Apartment Gate"
              value={locForm.label}
              onChange={(e) => setLocForm({ ...locForm, label: e.target.value })}
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-secondary">Street Address *</label>
            <input
              required
              type="text"
              value={locForm.street}
              onChange={(e) => setLocForm({ ...locForm, street: e.target.value })}
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">City</label>
              <select
                value={locForm.city}
                onChange={(e) => setLocForm({ ...locForm, city: e.target.value })}
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">Pincode *</label>
              <input
                required
                type="text"
                value={locForm.pincode}
                onChange={(e) => setLocForm({ ...locForm, pincode: e.target.value })}
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 font-mono text-sm text-ink focus:border-brand focus:outline-none"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-ink-secondary">
            <input
              type="checkbox"
              checked={locForm.isDefault}
              onChange={(e) => setLocForm({ ...locForm, isDefault: e.target.checked })}
              className="accent-[var(--accent-brand)]"
            />
            Set as default pickup address
          </label>
          <button
            type="submit"
            className="w-full rounded-xl bg-brand py-2.5 text-sm font-bold text-brand-ink cursor-pointer"
          >
            Save Address
          </button>
        </form>
      </Modal>
    </div>
  );
}
