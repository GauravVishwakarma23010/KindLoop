import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  FileText,
  Layers,
  Package,
  Plus,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { exportDonationsCsv, formatDate, isSlaBreached, sumItems } from '../utils/format';

export default function AdminDashboardPage() {
  const {
    ngos,
    donations,
    disputes,
    categories,
    verifyNgo,
    resolveDispute,
    upsertCategory,
    toggleCategoryActive,
  } = useApp();

  const [tab, setTab] = useState('overview'); // overview | verify | donations | disputes | taxonomy
  const [selectedPending, setSelectedPending] = useState(null);
  const [reviewRemarks, setReviewRemarks] = useState('');
  const [disputeModal, setDisputeModal] = useState(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [restoreStatus, setRestoreStatus] = useState('RECEIVED_VERIFIED');
  const [catForm, setCatForm] = useState({ name: '', description: '', conditionRules: '', avgKgPerItem: 0.5, icon: 'Package' });
  const [cityFilter, setCityFilter] = useState('ALL');

  const pendingNgos = ngos.filter((n) => n.verificationStatus !== 'VERIFIED' && n.verificationStatus !== 'REJECTED');
  const verifiedNgos = ngos.filter((n) => n.verificationStatus === 'VERIFIED');
  const openDisputes = disputes.filter((d) => d.status === 'OPEN' || d.status === 'INVESTIGATING');
  const slaBreaches = donations.filter(isSlaBreached);
  const ngoMap = useMemo(() => Object.fromEntries(ngos.map((n) => [n.id, n.name])), [ngos]);

  const byStatus = useMemo(() => {
    const counts = {};
    donations.forEach((d) => {
      counts[d.status] = (counts[d.status] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [donations]);

  const byCity = useMemo(() => {
    const counts = {};
    donations.forEach((d) => {
      counts[d.pickupAddress.city] = (counts[d.pickupAddress.city] || 0) + sumItems(d);
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [donations]);

  const maxCityVal = Math.max(1, ...byCity.map((c) => c[1]));
  const maxStatusVal = Math.max(1, ...byStatus.map((s) => s[1]));

  const filteredDonations = donations.filter(
    (d) => cityFilter === 'ALL' || d.pickupAddress.city === cityFilter
  );

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    upsertCategory({
      ...catForm,
      avgKgPerItem: Number(catForm.avgKgPerItem) || 0.5,
      examples: [catForm.name],
    });
    setCatForm({ name: '', description: '', conditionRules: '', avgKgPerItem: 0.5, icon: 'Package' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Admin Control Center
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink">
            Trust, Verification &amp; Impact Ops
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Review NGO applications, monitor SLA alerts, manage item categories, and resolve disputes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => exportDonationsCsv(donations, ngos)}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-xs font-bold text-brand-ink hover:bg-brand-strong cursor-pointer"
        >
          <Download className="h-4 w-4" />
          Export Donations CSV
        </button>
      </div>

      {/* KPI Strip */}
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: 'Verified NGOs', value: verifiedNgos.length, sub: `${pendingNgos.length} awaiting review`, icon: ShieldCheck },
          { label: 'Total Donations', value: donations.length, sub: `${donations.reduce((a, d) => a + sumItems(d), 0)} total items`, icon: Package },
          { label: 'Open Disputes', value: openDisputes.length, sub: 'Needs Admin action', icon: AlertTriangle, alert: openDisputes.length > 0 },
          { label: 'SLA Alerts (>24h)', value: slaBreaches.length, sub: 'Unaccepted requests', icon: BarChart3, alert: slaBreaches.length > 0 },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="card-surface rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <Icon className={`h-5 w-5 ${k.alert ? 'text-rose-500' : 'text-brand'}`} />
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold text-ink">{k.value}</p>
              <p className="text-xs font-bold text-ink-secondary">{k.label}</p>
              <p className="text-[11px] text-ink-muted">{k.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-line pb-3">
        {[
          { id: 'overview', label: 'Analytics Overview' },
          { id: 'verify', label: `Verification Queue (${pendingNgos.length})` },
          { id: 'donations', label: `Live Donations (${donations.length})` },
          { id: 'disputes', label: `Disputes (${openDisputes.length})` },
          { id: 'taxonomy', label: `Categories (${categories.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer ${
              tab === t.id ? 'bg-brand text-brand-ink' : 'bg-surface-muted text-ink-secondary hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="card-surface rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-ink">Donations by Lifecycle Status</h2>
            <div className="mt-5 space-y-3.5">
              {byStatus.map(([status, count]) => (
                <div key={status}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink-secondary">{status.replace(/_/g, ' ')}</span>
                    <span className="font-mono font-bold text-ink">{count}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full bg-brand transition-all duration-500"
                      style={{ width: `${(count / maxStatusVal) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-ink">Items Collected by City</h2>
            <div className="mt-5 space-y-3.5">
              {byCity.map(([city, qty]) => (
                <div key={city}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink-secondary">{city}</span>
                    <span className="font-mono font-bold text-ink">{qty} items</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full bg-warm transition-all duration-500"
                      style={{ width: `${(qty / maxCityVal) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VERIFICATION QUEUE */}
      {tab === 'verify' && (
        <div className="mt-6 space-y-4">
          {pendingNgos.length === 0 ? (
            <div className="card-surface rounded-2xl p-10 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-brand" />
              <p className="mt-3 font-display text-base font-bold text-ink">Queue is empty!</p>
              <p className="mt-1 text-xs text-ink-muted">All submitted NGOs have been reviewed.</p>
            </div>
          ) : (
            pendingNgos.map((ngo) => (
              <div key={ngo.id} className="card-surface rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-ink">{ngo.name}</h3>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                        {ngo.verificationStatus.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      {ngo.type} · {ngo.city} · Reg: <span className="font-mono">{ngo.registrationNumber}</span>
                    </p>
                    <p className="mt-2 text-xs text-ink-secondary">{ngo.mission}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {ngo.documents.map((doc) => (
                        <span
                          key={doc.id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-ink"
                        >
                          <FileText className="h-3.5 w-3.5 text-brand" />
                          {doc.type}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPending(ngo);
                      setReviewRemarks('');
                    }}
                    className="rounded-xl bg-brand px-4 py-2 text-xs font-bold text-brand-ink cursor-pointer"
                  >
                    Inspect &amp; Verify
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* LIVE DONATIONS */}
      {tab === 'donations' && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink"
            >
              <option value="ALL">All Cities</option>
              {Array.from(new Set(donations.map((d) => d.pickupAddress.city))).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="card-surface overflow-x-auto rounded-2xl">
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead className="border-b border-line bg-surface-muted text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Tracking ID</th>
                  <th className="px-4 py-3 font-semibold">Donor</th>
                  <th className="px-4 py-3 font-semibold">NGO</th>
                  <th className="px-4 py-3 font-semibold">City</th>
                  <th className="px-4 py-3 font-semibold">Items</th>
                  <th className="px-4 py-3 font-semibold">Scheduled</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredDonations.map((d) => (
                  <tr key={d.id} className="hover:bg-surface-muted/40">
                    <td className="px-4 py-3 font-mono font-bold text-ink">
                      {d.trackingCode}
                      {isSlaBreached(d) && (
                        <span className="ml-2 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
                          SLA
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-secondary">{d.donorName}</td>
                    <td className="px-4 py-3 text-ink-secondary">{ngoMap[d.organizationId] || '—'}</td>
                    <td className="px-4 py-3 text-ink-muted">{d.pickupAddress.city}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-ink">{sumItems(d)}</td>
                    <td className="px-4 py-3 text-ink-muted">{formatDate(d.scheduledDate)}</td>
                    <td className="px-4 py-3"><StatusBadge status={d.status} compact /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DISPUTES */}
      {tab === 'disputes' && (
        <div className="mt-6 space-y-4">
          {disputes.length === 0 ? (
            <div className="card-surface rounded-2xl p-10 text-center text-sm text-ink-muted">
              No disputes recorded.
            </div>
          ) : (
            disputes.map((dsp) => (
              <div key={dsp.id} className="card-surface rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-ink">{dsp.trackingCode}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          dsp.status === 'RESOLVED'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
                        }`}
                      >
                        {dsp.status}
                      </span>
                      <span className="text-xs font-semibold text-ink-muted">{dsp.category}</span>
                    </div>
                    <p className="mt-2 text-xs text-ink-secondary">{dsp.description}</p>
                    <p className="mt-1 text-[11px] text-ink-muted">
                      Raised by {dsp.raisedBy} on {formatDate(dsp.createdAt)}
                    </p>
                    {dsp.resolutionNote && (
                      <p className="mt-2 rounded-lg bg-brand-soft/60 px-3 py-1.5 text-xs font-medium text-brand-strong">
                        Resolution: {dsp.resolutionNote}
                      </p>
                    )}
                  </div>
                  {dsp.status !== 'RESOLVED' && (
                    <button
                      type="button"
                      onClick={() => {
                        setDisputeModal(dsp);
                        setResolutionNote('');
                      }}
                      className="rounded-xl bg-brand px-4 py-2 text-xs font-bold text-brand-ink cursor-pointer"
                    >
                      Resolve Dispute
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAXONOMY */}
      {tab === 'taxonomy' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-3">
            {categories.map((cat) => (
              <div key={cat.id} className="card-surface flex items-center justify-between gap-4 rounded-2xl p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-brand" />
                    <p className="text-sm font-bold text-ink">{cat.name}</p>
                    <span className="font-mono text-[11px] text-ink-muted">~{cat.avgKgPerItem} kg/item</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">{cat.conditionRules}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCategoryActive(cat.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                    cat.isActive
                      ? 'bg-brand-soft text-brand-strong'
                      : 'bg-surface-muted text-ink-muted'
                  }`}
                >
                  {cat.isActive ? 'Active' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddCategory} className="lg:col-span-5 card-surface h-fit rounded-2xl p-6 space-y-4">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-ink">
              <Plus className="h-4 w-4 text-brand" />
              Add Item Category
            </h2>
            <input
              required
              type="text"
              placeholder="Category name (e.g., Sports Equipment)"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            />
            <textarea
              rows={2}
              placeholder="Short description"
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="w-full rounded-xl border border-line bg-surface-muted/40 p-3 text-sm text-ink focus:border-brand focus:outline-none"
            />
            <input
              type="text"
              placeholder="Condition guidelines"
              value={catForm.conditionRules}
              onChange={(e) => setCatForm({ ...catForm, conditionRules: e.target.value })}
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            />
            <input
              type="number"
              step="0.1"
              min="0.1"
              value={catForm.avgKgPerItem}
              onChange={(e) => setCatForm({ ...catForm, avgKgPerItem: e.target.value })}
              placeholder="Avg kg per item"
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-brand py-2.5 text-sm font-bold text-brand-ink cursor-pointer"
            >
              Add Category
            </button>
          </form>
        </div>
      )}

      {/* Verification Inspection Modal */}
      <Modal
        open={!!selectedPending}
        onClose={() => setSelectedPending(null)}
        title={`Verify ${selectedPending?.name || ''}`}
        subtitle="Inspect submitted documents before publishing to donors."
        size="md"
      >
        {selectedPending && (
          <div className="space-y-4">
            <div className="rounded-xl border border-line bg-surface-muted/40 p-3.5 text-xs space-y-1">
              <p><strong className="text-ink">Reg #:</strong> <span className="font-mono">{selectedPending.registrationNumber}</span></p>
              <p><strong className="text-ink">Darpan ID:</strong> <span className="font-mono">{selectedPending.darpanId}</span></p>
              <p><strong className="text-ink">Contact:</strong> {selectedPending.contactName} ({selectedPending.contactEmail})</p>
              <p><strong className="text-ink">Beneficiaries:</strong> {selectedPending.beneficiarySummary}</p>
            </div>
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">Uploaded Private Documents</p>
              <div className="space-y-2">
                {selectedPending.documents.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 text-xs">
                    <span className="font-medium text-ink">{doc.type}</span>
                    <span className="font-mono text-[11px] text-brand">{doc.fileName}</span>
                  </div>
                ))}
              </div>
            </div>
            <textarea
              rows={2}
              value={reviewRemarks}
              onChange={(e) => setReviewRemarks(e.target.value)}
              placeholder="Admin review remarks (optional for approval, recommended for rejection)"
              className="w-full rounded-xl border border-line bg-surface-muted/40 p-3 text-xs text-ink focus:border-brand focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  verifyNgo(selectedPending.id, 'VERIFIED', reviewRemarks || 'Documents verified and approved.');
                  setSelectedPending(null);
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand py-2.5 text-xs font-bold text-brand-ink cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" /> Approve &amp; Publish
              </button>
              <button
                type="button"
                onClick={() => {
                  verifyNgo(selectedPending.id, 'REJECTED', reviewRemarks || 'Insufficient documentation.');
                  setSelectedPending(null);
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                <XCircle className="h-4 w-4" /> Reject
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Dispute Resolution Modal */}
      <Modal
        open={!!disputeModal}
        onClose={() => setDisputeModal(null)}
        title="Resolve Dispute"
        subtitle={disputeModal?.trackingCode}
        size="sm"
      >
        <div className="space-y-4">
          <select
            value={restoreStatus}
            onChange={(e) => setRestoreStatus(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5 text-xs text-ink"
          >
            <option value="RECEIVED_VERIFIED">Restore Donation → Received &amp; Verified</option>
            <option value="PICKUP_SCHEDULED">Re-schedule Pickup</option>
            <option value="CANCELLED">Void / Cancel Donation</option>
          </select>
          <textarea
            rows={3}
            value={resolutionNote}
            onChange={(e) => setResolutionNote(e.target.value)}
            placeholder="Describe how this issue was resolved..."
            className="w-full rounded-xl border border-line bg-surface-muted/40 p-3 text-xs text-ink"
          />
          <button
            type="button"
            onClick={() => {
              resolveDispute(disputeModal.id, 'RESOLVED', resolutionNote || 'Resolved by Admin.', restoreStatus);
              setDisputeModal(null);
            }}
            className="w-full rounded-xl bg-brand py-2.5 text-xs font-bold text-brand-ink cursor-pointer"
          >
            Mark Resolved
          </button>
        </div>
      </Modal>
    </div>
  );
}
