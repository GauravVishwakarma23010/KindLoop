import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  ImagePlus,
  MapPin,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CITIES, ITEM_CONDITIONS, TIME_SLOTS } from '../data/seedData';
import CategoryIcon from '../components/CategoryIcon';

export default function DonateWizardPage() {
  const {
    categories,
    ngos,
    locations,
    preselectedNgoId,
    createDonation,
    navigate,
    addLocation,
  } = useApp();

  const activeCategories = useMemo(() => categories.filter((c) => c.isActive), [categories]);
  const verifiedNgos = useMemo(
    () => ngos.filter((n) => n.verificationStatus === 'VERIFIED' && n.acceptingRequests),
    [ngos]
  );

  const [step, setStep] = useState(1); // 1: items | 2: ngo & slot | 3: review | 4: done
  const [items, setItems] = useState([
    {
      categoryId: activeCategories[0]?.id || 'cat_clothes',
      name: '',
      quantity: 4,
      condition: 'Gently Used',
      sizeOrAge: '',
      notes: '',
      photoDataUrl: '',
    },
  ]);
  const [safetyAccepted, setSafetyAccepted] = useState(false);

  const defaultLoc = locations.find((l) => l.isDefault) || locations[0];
  const [selectedLocId, setSelectedLocId] = useState(defaultLoc?.id || 'NEW');
  const [newAddress, setNewAddress] = useState({
    label: 'Pickup Address',
    street: '',
    landmark: '',
    city: CITIES[0],
    state: 'Karnataka',
    pincode: '560038',
  });

  const [selectedNgoId, setSelectedNgoId] = useState(
    preselectedNgoId && verifiedNgos.some((n) => n.id === preselectedNgoId)
      ? preselectedNgoId
      : verifiedNgos[0]?.id || ''
  );

  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);

  const [scheduledDate, setScheduledDate] = useState(tomorrow);
  const [scheduledSlot, setScheduledSlot] = useState(TIME_SLOTS[0]);
  const [pickupNotes, setPickupNotes] = useState('');
  const [createdCode, setCreatedCode] = useState('');
  const [error, setError] = useState('');

  const addItemRow = () => {
    setItems((prev) => [
      ...prev,
      {
        categoryId: activeCategories[0]?.id || 'cat_clothes',
        name: '',
        quantity: 1,
        condition: 'Gently Used',
        sizeOrAge: '',
        notes: '',
        photoDataUrl: '',
      },
    ]);
  };

  const updateItem = (idx, patch) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const removeItem = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePhotoUpload = (idx, file) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('Image must be under 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => updateItem(idx, { photoDataUrl: String(reader.result || '') });
    reader.readAsDataURL(file);
  };

  const activeAddress =
    selectedLocId === 'NEW'
      ? newAddress
      : locations.find((l) => l.id === selectedLocId) || newAddress;

  const selectedNgo = verifiedNgos.find((n) => n.id === selectedNgoId);
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const totalQty = items.reduce((a, i) => a + Number(i.quantity || 0), 0);

  const selectedCatIds = Array.from(new Set(items.map((i) => i.categoryId)));
  const recommendedNgos = useMemo(() => {
    return [...verifiedNgos].sort((a, b) => {
      const aMatch = selectedCatIds.filter((cid) => a.acceptedCategories.includes(cid)).length;
      const bMatch = selectedCatIds.filter((cid) => b.acceptedCategories.includes(cid)).length;
      const aPin = a.pincodes.includes(activeAddress.pincode) ? 2 : 0;
      const bPin = b.pincodes.includes(activeAddress.pincode) ? 2 : 0;
      return bMatch + bPin - (aMatch + aPin);
    });
  }, [verifiedNgos, selectedCatIds, activeAddress.pincode]);

  const validateStep1 = () => {
    if (items.length === 0) return 'Add at least one item to donate.';
    if (items.some((i) => !i.name.trim() || Number(i.quantity) < 1)) {
      return 'Please enter a name and valid quantity (>= 1) for every item.';
    }
    if (!safetyAccepted) {
      return 'Please confirm the hygiene & usable-condition checklist.';
    }
    return '';
  };

  const validateStep2 = () => {
    if (!selectedNgoId) return 'Please select a verified NGO.';
    if (!activeAddress.street.trim() || !activeAddress.pincode.trim()) {
      return 'Please enter a complete pickup address and pincode.';
    }
    if (!scheduledDate) return 'Choose a pickup date.';
    return '';
  };

  const handleNext = () => {
    setError('');
    if (step === 1) {
      const err = validateStep1();
      if (err) return setError(err);
    }
    if (step === 2) {
      const err = validateStep2();
      if (err) return setError(err);
    }
    setStep((s) => s + 1);
  };

  const handleConfirm = () => {
    setError('');
    if (selectedLocId === 'NEW' && newAddress.street.trim()) {
      addLocation({ ...newAddress, isDefault: false });
    }
    const code = createDonation({
      organizationId: selectedNgoId,
      items,
      pickupAddress: {
        street: activeAddress.street,
        landmark: activeAddress.landmark || '',
        city: activeAddress.city,
        state: activeAddress.state || '',
        pincode: activeAddress.pincode,
      },
      scheduledDate,
      scheduledSlot,
      notes: pickupNotes,
    });
    setCreatedCode(code);
    setStep(4);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">
          Doorstep Collection
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-ink">
          Schedule a Donation Pickup
        </h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Three quick steps — zero fees, verified NGOs, full tracking transparency.
        </p>
      </div>

      {/* Stepper */}
      {step < 4 && (
        <div className="mx-auto mt-8 flex max-w-lg items-center justify-between">
          {[
            { num: 1, label: 'Add Items' },
            { num: 2, label: 'NGO & Slot' },
            { num: 3, label: 'Confirm' },
          ].map((s, idx) => {
            const done = step > s.num;
            const active = step === s.num;
            return (
              <React.Fragment key={s.num}>
                {idx > 0 && (
                  <div className={`mx-2 h-0.5 flex-1 ${step >= s.num ? 'bg-brand' : 'bg-line'}`} />
                )}
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      done
                        ? 'bg-brand text-brand-ink'
                        : active
                        ? 'border-2 border-brand bg-brand-soft text-brand-strong'
                        : 'border border-line bg-surface text-ink-muted'
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" /> : s.num}
                  </span>
                  <span className={`text-xs font-semibold ${active || done ? 'text-ink' : 'text-ink-muted'}`}>
                    {s.label}
                  </span>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200">
          {error}
        </div>
      )}

      {/* STEP 1: ITEMS */}
      {step === 1 && (
        <div className="mt-8 space-y-5">
          {items.map((item, idx) => {
            const cat = categories.find((c) => c.id === item.categoryId);
            return (
              <div key={idx} className="card-surface rounded-2xl p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-ink">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand-strong">
                      <CategoryIcon name={cat?.icon || 'Package'} className="h-4 w-4" />
                    </span>
                    Item #{idx + 1}
                  </span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink-secondary">
                      Category *
                    </label>
                    <select
                      value={item.categoryId}
                      onChange={(e) => updateItem(idx, { categoryId: e.target.value })}
                      className="w-full rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                    >
                      {activeCategories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink-secondary">
                      Item Description / Title *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Kids Cotton T-shirts & Jeans"
                      value={item.name}
                      onChange={(e) => updateItem(idx, { name: e.target.value })}
                      className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-ink-secondary">
                        Quantity *
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={item.quantity}
                        onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })}
                        className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-ink-secondary">
                        Condition
                      </label>
                      <select
                        value={item.condition}
                        onChange={(e) => updateItem(idx, { condition: e.target.value })}
                        className="w-full rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                      >
                        {ITEM_CONDITIONS.map((cond) => (
                          <option key={cond} value={cond}>
                            {cond}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink-secondary">
                      Size / Age Group / Dimensions (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Adult M–L or Ages 6–10"
                      value={item.sizeOrAge}
                      onChange={(e) => updateItem(idx, { sizeOrAge: e.target.value })}
                      className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
                    />
                  </div>
                </div>

                {cat?.conditionRules && (
                  <p className="mt-3 rounded-lg bg-surface-muted/70 px-3 py-2 text-[11px] text-ink-muted">
                    <strong className="text-ink-secondary">Guideline:</strong> {cat.conditionRules}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-line-strong bg-surface-muted/40 px-3.5 py-2 text-xs font-semibold text-ink-secondary hover:border-brand hover:text-brand cursor-pointer">
                    <ImagePlus className="h-4 w-4" />
                    {item.photoDataUrl ? 'Change Photo' : 'Add Optional Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(idx, e.target.files?.[0])}
                    />
                  </label>
                  {item.photoDataUrl && (
                    <img
                      src={item.photoDataUrl}
                      alt={item.name || 'Item preview'}
                      className="h-12 w-12 rounded-lg border border-line object-cover"
                    />
                  )}
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={addItemRow}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line-strong bg-surface/60 py-3.5 text-xs font-bold text-ink-secondary hover:border-brand hover:text-brand cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Another Item
          </button>

          <label className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-xs text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={safetyAccepted}
              onChange={(e) => setSafetyAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--accent-brand)]"
            />
            <span>
              I confirm all listed items are <strong className="text-ink">clean, usable, and safe</strong>{' '}
              — no torn/soiled clothes, broken glass, expired goods, or hazardous materials.
            </span>
          </label>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-brand-ink hover:bg-brand-strong cursor-pointer"
            >
              Continue to NGO &amp; Slot <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: NGO & SLOT */}
      {step === 2 && (
        <div className="mt-8 space-y-6">
          {/* Pickup Address */}
          <div className="card-surface rounded-2xl p-6">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-ink">
              <MapPin className="h-4 w-4 text-brand" />
              Pickup Address
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Exact street address stays masked until your chosen NGO accepts the request.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {locations.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedLocId(loc.id)}
                  className={`rounded-xl border p-3.5 text-left cursor-pointer ${
                    selectedLocId === loc.id
                      ? 'border-brand bg-brand-soft/40'
                      : 'border-line bg-surface hover:border-brand/40'
                  }`}
                >
                  <p className="text-xs font-bold text-ink">{loc.label}</p>
                  <p className="mt-1 text-xs text-ink-secondary">{loc.street}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                    {loc.city} — {loc.pincode}
                  </p>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedLocId('NEW')}
                className={`flex items-center justify-center gap-2 rounded-xl border border-dashed p-3.5 text-xs font-bold cursor-pointer ${
                  selectedLocId === 'NEW'
                    ? 'border-brand bg-brand-soft/40 text-brand-strong'
                    : 'border-line-strong text-ink-secondary hover:border-brand'
                }`}
              >
                <Plus className="h-4 w-4" />
                Enter New Pickup Address
              </button>
            </div>

            {selectedLocId === 'NEW' && (
              <div className="mt-4 grid gap-3 rounded-xl border border-line bg-surface-muted/40 p-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-ink-secondary">Street / Flat / Building *</label>
                  <input
                    type="text"
                    value={newAddress.street}
                    onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                    placeholder="Flat No, Building, Road"
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-secondary">City</label>
                  <select
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-secondary">Pincode *</label>
                  <input
                    type="text"
                    value={newAddress.pincode}
                    onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                    placeholder="560038"
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-sm text-ink focus:border-brand focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Choose Verified NGO */}
          <div className="card-surface rounded-2xl p-6">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-ink">
              <ShieldCheck className="h-4 w-4 text-brand" />
              Choose Verified Recipient NGO
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Sorted by pincode serviceability and category match.
            </p>
            <div className="mt-4 space-y-3">
              {recommendedNgos.map((ngo) => {
                const active = selectedNgoId === ngo.id;
                const pinMatch = ngo.pincodes.includes(activeAddress.pincode);
                const catMatches = selectedCatIds.filter((c) => ngo.acceptedCategories.includes(c)).length;
                return (
                  <button
                    key={ngo.id}
                    type="button"
                    onClick={() => setSelectedNgoId(ngo.id)}
                    className={`flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-left cursor-pointer ${
                      active
                        ? 'border-brand bg-brand-soft/40'
                        : 'border-line bg-surface hover:border-brand/40'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-ink">{ngo.name}</p>
                        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-semibold text-ink-secondary">
                          {ngo.type}
                        </span>
                        {pinMatch && (
                          <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold text-brand-strong">
                            Serves {activeAddress.pincode}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-ink-muted">
                        {ngo.locality} · {ngo.city} · Matches {catMatches}/{selectedCatIds.length} category
                      </p>
                    </div>
                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                        active ? 'border-brand bg-brand text-brand-ink' : 'border-line-strong'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" strokeWidth={3} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time Slot */}
          <div className="card-surface rounded-2xl p-6">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-ink">
              <CalendarClock className="h-4 w-4 text-brand" />
              Preferred Pickup Window
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-secondary">Pickup Date *</label>
                <input
                  type="date"
                  min={tomorrow}
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-secondary">Time Slot</label>
                <div className="grid grid-cols-2 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setScheduledSlot(slot)}
                      className={`rounded-xl border py-2 font-mono text-xs font-semibold cursor-pointer ${
                        scheduledSlot === slot
                          ? 'border-brand bg-brand-soft text-brand-strong'
                          : 'border-line bg-surface text-ink-secondary hover:border-brand/40'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4">
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">
                Notes for pickup coordinator (optional)
              </label>
              <input
                type="text"
                value={pickupNotes}
                onChange={(e) => setPickupNotes(e.target.value)}
                placeholder="e.g., Ring doorbell twice or ask security at Gate 1"
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-brand-ink hover:bg-brand-strong cursor-pointer"
            >
              Review Request <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: REVIEW */}
      {step === 3 && (
        <div className="mt-8 space-y-6">
          <div className="card-surface rounded-3xl p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-ink">Review Your Donation Request</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-surface-muted/40 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">NGO Recipient</p>
                <p className="mt-1 text-sm font-bold text-ink">{selectedNgo?.name}</p>
                <p className="mt-0.5 text-xs text-ink-secondary">{selectedNgo?.type} · {selectedNgo?.city}</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface-muted/40 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">Pickup Window</p>
                <p className="mt-1 font-mono text-sm font-bold text-ink">{scheduledDate}</p>
                <p className="mt-0.5 font-mono text-xs text-ink-secondary">{scheduledSlot}</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-line bg-surface-muted/40 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">Pickup Address</p>
              <p className="mt-1 text-sm font-medium text-ink">
                {activeAddress.street}, {activeAddress.city} — {activeAddress.pincode}
              </p>
            </div>

            <div className="mt-5 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                Items ({totalQty} total)
              </p>
              {items.map((it, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3 text-xs">
                  <div>
                    <p className="font-bold text-ink">{it.name}</p>
                    <p className="text-ink-muted">{catMap[it.categoryId]} · {it.condition}</p>
                  </div>
                  <span className="font-mono font-bold text-ink">×{it.quantity}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" /> Edit Details
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-bold text-brand-ink shadow-md hover:bg-brand-strong cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Confirm &amp; Schedule Pickup
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SUCCESS */}
      {step === 4 && (
        <div className="mt-10 card-surface rounded-3xl p-8 text-center sm:p-12">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h2 className="mt-5 font-display text-2xl font-extrabold text-ink">
            Donation Request Submitted!
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            {selectedNgo?.name} has been notified. You can track live updates or switch to the NGO
            Portal to simulate accepting and collecting it.
          </p>
          <div className="mx-auto mt-6 inline-block rounded-2xl border border-brand/30 bg-brand-soft/60 px-6 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-strong">Tracking Code</p>
            <p className="font-mono text-2xl font-extrabold text-brand-strong">{createdCode}</p>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('track', { trackCode: createdCode })}
              className="rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-brand-ink hover:bg-brand-strong cursor-pointer"
            >
              Track This Donation
            </button>
            <button
              type="button"
              onClick={() => navigate('donor')}
              className="rounded-full border border-line-strong bg-surface px-6 py-2.5 text-sm font-semibold text-ink cursor-pointer"
            >
              Go to My Donations
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
