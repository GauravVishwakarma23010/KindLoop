import React, { useMemo, useState } from 'react';
import {
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Clock,
  Users,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CITIES } from '../data/seedData';
import Modal from '../components/Modal';

export default function NgoDirectoryPage() {
  const { ngos, categories, navigate } = useApp();
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedNgo, setSelectedNgo] = useState(null);

  const verifiedNgos = useMemo(
    () => ngos.filter((n) => n.verificationStatus === 'VERIFIED'),
    [ngos]
  );

  const orgTypes = useMemo(
    () => ['ALL', ...Array.from(new Set(verifiedNgos.map((n) => n.type)))],
    [verifiedNgos]
  );

  const catMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return verifiedNgos.filter((ngo) => {
      if (cityFilter !== 'ALL' && ngo.city !== cityFilter) return false;
      if (typeFilter !== 'ALL' && ngo.type !== typeFilter) return false;
      if (categoryFilter !== 'ALL' && !ngo.acceptedCategories.includes(categoryFilter)) return false;
      if (q) {
        const hay = `${ngo.name} ${ngo.locality} ${ngo.city} ${ngo.pincodes.join(' ')} ${ngo.urgentNeeds.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [verifiedNgos, search, cityFilter, typeFilter, categoryFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand">
            Verified Directory
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Verified NGOs, Orphanages &amp; Shelters
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
            Every listed partner has passed Admin document verification and accepts doorstep pickup
            requests directly in their service pincodes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('ngo-onboarding')}
          className="rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-bold text-ink hover:border-brand/60 cursor-pointer"
        >
          + Register Your NGO
        </button>
      </div>

      {/* Filters */}
      <div className="mt-8 card-surface rounded-2xl p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search NGO name, area, pincode (e.g., 560038), or urgent need..."
              className="w-full rounded-xl border border-line bg-surface-muted/40 py-2.5 pl-10 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            >
              <option value="ALL">All Cities</option>
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            >
              {orgTypes.map((t) => (
                <option key={t} value={t}>
                  {t === 'ALL' ? 'All Types' : t}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              {categories.filter((c) => c.isActive).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Showing <strong className="text-ink">{filtered.length}</strong> of {verifiedNgos.length} verified partners
          </span>
          {(search || cityFilter !== 'ALL' || typeFilter !== 'ALL' || categoryFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCityFilter('ALL');
                setTypeFilter('ALL');
                setCategoryFilter('ALL');
              }}
              className="font-semibold text-brand hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 card-surface rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-bold text-ink">No verified NGOs match those filters</p>
          <p className="mt-1 text-sm text-ink-muted">
            Try clearing your search or selecting a broader city/category.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ngo) => (
            <div key={ngo.id} className="card-surface flex flex-col rounded-2xl p-6 hover:border-brand/50">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-strong">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified
                    </span>
                    <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary">
                      {ngo.type}
                    </span>
                    {!ngo.acceptingRequests && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                        Paused
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2.5 font-display text-lg font-bold text-ink">{ngo.name}</h2>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-muted">
                    <MapPin className="h-3.5 w-3.5" />
                    {ngo.locality} · {ngo.city}
                  </p>
                </div>
                {ngo.rating > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {ngo.rating}
                  </span>
                )}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-ink-secondary">{ngo.mission}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {ngo.acceptedCategories.slice(0, 4).map((cid) => (
                  <span
                    key={cid}
                    className="rounded-md border border-line bg-surface-muted/60 px-2 py-0.5 text-[11px] font-medium text-ink-secondary"
                  >
                    {catMap[cid] || cid}
                  </span>
                ))}
                {ngo.acceptedCategories.length > 4 && (
                  <span className="rounded-md bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                    +{ngo.acceptedCategories.length - 4} more
                  </span>
                )}
              </div>

              <div className="mt-4 rounded-xl bg-warm-soft/70 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-warm">Urgent Needs</p>
                <p className="mt-1 text-xs font-medium text-ink">
                  {ngo.urgentNeeds.join(' · ')}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between text-[11px] text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  ~{ngo.avgResponseHours || 6}h response
                </span>
                <span className="font-mono">
                  {ngo.pincodes.slice(0, 3).join(', ')}
                  {ngo.pincodes.length > 3 ? ` +${ngo.pincodes.length - 3}` : ''}
                </span>
              </div>

              <div className="mt-5 flex gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedNgo(ngo)}
                  className="flex-1 rounded-xl border border-line bg-surface-muted py-2 text-xs font-semibold text-ink hover:border-line-strong cursor-pointer"
                >
                  View Profile
                </button>
                <button
                  type="button"
                  disabled={!ngo.acceptingRequests}
                  onClick={() => navigate('donate', { ngoId: ngo.id })}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-brand py-2 text-xs font-bold text-brand-ink hover:bg-brand-strong disabled:opacity-45 cursor-pointer"
                >
                  Donate <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Profile Modal */}
      <Modal
        open={!!selectedNgo}
        onClose={() => setSelectedNgo(null)}
        title={selectedNgo?.name || ''}
        subtitle={selectedNgo ? `${selectedNgo.type} · ${selectedNgo.city}` : ''}
        size="lg"
      >
        {selectedNgo && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-strong">
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Verified ({selectedNgo.verifiedAt || 'Active'})
              </span>
              <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-ink-secondary">
                {selectedNgo.taxStatus}
              </span>
              <span className="font-mono text-xs text-ink-muted">
                Darpan: {selectedNgo.darpanId || '—'}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-ink-secondary">{selectedNgo.mission}</p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-surface-muted/40 p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                  <Users className="h-4 w-4 text-brand" />
                  Beneficiaries Supported
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  {selectedNgo.beneficiarySummary}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-surface-muted/40 p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                  <Clock className="h-4 w-4 text-brand" />
                  Pickup Operations
                </p>
                <p className="mt-1.5 text-xs text-ink-secondary">{selectedNgo.pickupHours}</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Capacity: up to {selectedNgo.pickupCapacityPerDay} pickups/day · {selectedNgo.totalCompleted} completed
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">Service Pincodes</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedNgo.pincodes.map((pin) => (
                  <span key={pin} className="rounded-lg border border-line bg-surface px-2.5 py-1 font-mono text-xs font-semibold text-ink">
                    {pin}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">Accepted Categories</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedNgo.acceptedCategories.map((cid) => (
                  <span key={cid} className="rounded-lg bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-strong">
                    {catMap[cid] || cid}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setSelectedNgo(null)}
                className="rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink-secondary cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={!selectedNgo.acceptingRequests}
                onClick={() => {
                  const id = selectedNgo.id;
                  setSelectedNgo(null);
                  navigate('donate', { ngoId: id });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-5 py-2 text-xs font-bold text-brand-ink hover:bg-brand-strong disabled:opacity-45 cursor-pointer"
              >
                Schedule Pickup with NGO <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
