import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileUp,
  Lock,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CITIES } from '../data/seedData';

export default function NgoOnboardingPage() {
  const { categories, submitNgoOnboarding, switchRole, navigate } = useApp();
  const activeCategories = categories.filter((c) => c.isActive);

  const [form, setForm] = useState({
    name: '',
    type: 'NGO',
    city: CITIES[0],
    locality: '',
    pincodesRaw: '',
    registrationNumber: '',
    darpanId: '',
    taxStatus: '12A & 80G Registered',
    mission: '',
    beneficiarySummary: '',
    urgentNeedsRaw: '',
    pickupHours: 'Mon–Sat, 09:00–18:00',
    pickupCapacityPerDay: 6,
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    acceptedCategories: ['cat_clothes', 'cat_winter'],
  });

  const [docs, setDocs] = useState([
    { id: 'd_init_1', type: 'Registration / Trust Certificate', fileName: '' },
    { id: 'd_init_2', type: 'Address Proof / Utility Bill', fileName: '' },
  ]);
  const [submittedId, setSubmittedId] = useState('');
  const [error, setError] = useState('');

  const toggleCat = (id) => {
    setForm((prev) => ({
      ...prev,
      acceptedCategories: prev.acceptedCategories.includes(id)
        ? prev.acceptedCategories.filter((x) => x !== id)
        : [...prev.acceptedCategories, id],
    }));
  };

  const handleFilePick = (idx, file) => {
    if (!file) return;
    setDocs((prev) => prev.map((d, i) => (i === idx ? { ...d, fileName: file.name } : d)));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.registrationNumber.trim() || !form.contactEmail.trim()) {
      return setError('Please complete all required organization fields.');
    }
    if (form.acceptedCategories.length === 0) {
      return setError('Select at least one item category you accept.');
    }
    const uploaded = docs.filter((d) => d.fileName);
    if (uploaded.length === 0) {
      return setError('Attach at least one verification document file (e.g., registration PDF).');
    }

    const id = submitNgoOnboarding({
      name: form.name.trim(),
      type: form.type,
      city: form.city,
      locality: form.locality.trim() || form.city,
      pincodes: form.pincodesRaw
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean),
      registrationNumber: form.registrationNumber.trim(),
      darpanId: form.darpanId.trim() || 'Pending',
      taxStatus: form.taxStatus,
      mission: form.mission.trim(),
      beneficiarySummary: form.beneficiarySummary.trim(),
      urgentNeeds: form.urgentNeedsRaw
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      pickupHours: form.pickupHours,
      pickupCapacityPerDay: Number(form.pickupCapacityPerDay) || 5,
      contactName: form.contactName.trim(),
      contactPhone: form.contactPhone.trim(),
      contactEmail: form.contactEmail.trim(),
      acceptedCategories: form.acceptedCategories,
      documents: uploaded.map((d, i) => ({
        id: `doc_${Date.now()}_${i}`,
        type: d.type,
        fileName: d.fileName,
        status: 'PENDING',
      })),
    });
    setSubmittedId(id);
  };

  if (submittedId) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center animate-fade-up">
        <div className="card-surface rounded-3xl p-10">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-ink">
            Application Sent for Admin Verification
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            <strong>{form.name}</strong> is now in status{' '}
            <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-xs font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
              PENDING_VERIFICATION
            </span>
            . Profiles stay hidden from donors until an Admin approves your uploaded documents.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => switchRole('ADMIN', { redirect: true })}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-brand-ink cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              Review in Admin Queue
            </button>
            <button
              type="button"
              onClick={() => navigate('ngos')}
              className="rounded-full border border-line-strong bg-surface px-6 py-2.5 text-sm font-semibold text-ink cursor-pointer"
            >
              Browse Directory
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-strong">
          <Building2 className="h-3.5 w-3.5" />
          NGO / Beneficiary Onboarding Module
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
          Register Your Organization
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-ink-secondary">
          Join KindLoop to receive pre-screened clothes and household donations directly from local
          households. Individual beneficiary PII is never displayed publicly.
        </p>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {/* Org Details */}
        <div className="card-surface rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-ink">1. Organization Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">Organization Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Jyoti Care Foundation"
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">Organization Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
              >
                <option>NGO</option>
                <option>Orphanage</option>
                <option>Old-Age Home</option>
                <option>Shelter</option>
                <option>Community Center</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">Legal Registration No. *</label>
              <input
                required
                type="text"
                value={form.registrationNumber}
                onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                placeholder="KA/BLR/TRUST/2023/1234"
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 font-mono text-sm text-ink focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">NGO Darpan ID (optional)</label>
              <input
                type="text"
                value={form.darpanId}
                onChange={(e) => setForm({ ...form, darpanId: e.target.value })}
                placeholder="KA/2023/0000000"
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 font-mono text-sm text-ink focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">City</label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">Service Pincodes (comma-separated)</label>
              <input
                type="text"
                value={form.pincodesRaw}
                onChange={(e) => setForm({ ...form, pincodesRaw: e.target.value })}
                placeholder="560038, 560008, 560034"
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 font-mono text-sm text-ink focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-secondary">Mission Summary</label>
            <textarea
              rows={2}
              value={form.mission}
              onChange={(e) => setForm({ ...form, mission: e.target.value })}
              placeholder="Briefly describe who you serve and how donated items are used."
              className="w-full rounded-xl border border-line bg-surface-muted/40 p-3 text-sm text-ink focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-secondary">
              Aggregate Beneficiary Summary (no personal names/IDs)
            </label>
            <input
              type="text"
              value={form.beneficiarySummary}
              onChange={(e) => setForm({ ...form, beneficiarySummary: e.target.value })}
              placeholder="e.g., 45 children ages 6–14 across 1 residential home"
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            />
          </div>
        </div>

        {/* Accepted Items & Operations */}
        <div className="card-surface rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-ink">2. Accepted Items &amp; Pickup Capacity</h2>
          <div className="flex flex-wrap gap-2">
            {activeCategories.map((cat) => {
              const checked = form.acceptedCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCat(cat.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    checked
                      ? 'border-brand bg-brand-soft text-brand-strong'
                      : 'border-line bg-surface text-ink-secondary hover:border-brand/40'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">Urgent Needs (comma-separated)</label>
              <input
                type="text"
                value={form.urgentNeedsRaw}
                onChange={(e) => setForm({ ...form, urgentNeedsRaw: e.target.value })}
                placeholder="Winter blankets, School shoes"
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">Max Pickups Per Day</label>
              <input
                type="number"
                min={1}
                max={50}
                value={form.pickupCapacityPerDay}
                onChange={(e) => setForm({ ...form, pickupCapacityPerDay: e.target.value })}
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">Authorized Rep Name *</label>
              <input
                required
                type="text"
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">Phone</label>
              <input
                type="tel"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">Official Email *</label>
              <input
                required
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Private Verification Docs */}
        <div className="card-surface rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-ink">3. Verification Documents</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-strong">
              <Lock className="h-3 w-3" /> Private encrypted storage
            </span>
          </div>
          <p className="text-xs text-ink-muted">
            Accessible only to authorized KindLoop Admins via short-lived signed URLs during review.
          </p>

          <div className="space-y-3">
            {docs.map((doc, idx) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-muted/40 p-3.5"
              >
                <div className="flex-1 min-w-[200px]">
                  <p className="text-xs font-bold text-ink">{doc.type}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                    {doc.fileName || 'No file selected yet'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand hover:text-brand cursor-pointer">
                    <FileUp className="h-3.5 w-3.5" />
                    {doc.fileName ? 'Replace' : 'Upload File'}
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => handleFilePick(idx, e.target.files?.[0])}
                    />
                  </label>
                  {docs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setDocs((p) => p.filter((_, i) => i !== idx))}
                      className="p-1.5 text-ink-muted hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setDocs((prev) => [
                ...prev,
                { id: `d_${Date.now()}`, type: 'Supporting Document (12A / 80G / ID)', fileName: '' },
              ])
            }
            className="text-xs font-bold text-brand hover:underline cursor-pointer"
          >
            + Add another document row
          </button>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('ngos')}
            className="rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-2.5 text-sm font-bold text-brand-ink shadow-sm hover:bg-brand-strong cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            Submit for Verification
          </button>
        </div>
      </form>
    </div>
  );
}
