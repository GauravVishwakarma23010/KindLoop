import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  MapPin,
  PackageCheck,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  HeartHandshake,
  Eye,
  Lock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import CategoryIcon from '../components/CategoryIcon';
import StatusBadge from '../components/StatusBadge';
import { estimateWeightKg, sumItems } from '../utils/format';

export default function LandingPage() {
  const { navigate, ngos, categories, donations } = useApp();
  const [quickTrack, setQuickTrack] = useState('');

  const verifiedNgos = ngos.filter((n) => n.verificationStatus === 'VERIFIED');
  const activeCategories = categories.filter((c) => c.isActive);
  const completedCount = donations.filter((d) =>
    ['COLLECTED', 'RECEIVED_VERIFIED', 'DISTRIBUTED'].includes(d.status)
  ).length;
  const totalItemsReused = donations.reduce((acc, d) => acc + sumItems(d), 0) + 1840;
  const totalKgDiverted =
    Math.round(donations.reduce((acc, d) => acc + estimateWeightKg(d, categories), 0)) + 1120;

  const liveSample = donations[0];

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (!quickTrack.trim()) return;
    navigate('track', { trackCode: quickTrack.trim().toUpperCase() });
  };

  return (
    <div className="animate-fade-up">
      {/* Hero Section */}
      <section className="hero-grid-bg border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Hero Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-soft px-3.5 py-1.5 text-xs font-semibold text-brand-strong">
                <Sparkles className="h-3.5 w-3.5" />
                Verified NGOs · Doorstep Pickup · 100% Transparent
              </div>

              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[54px]">
                Give gently used essentials a{' '}
                <span className="text-brand">second life</span> in your city.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                Connect unused clothes, winterwear, books, and household items directly with
                admin-verified NGOs, orphanages, and shelters. Schedule doorstep collection in
                three simple steps and track every item until distribution.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('donate', { clearNgo: true })}
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-brand-ink shadow-md shadow-brand/20 hover:bg-brand-strong cursor-pointer"
                >
                  Schedule Doorstep Pickup
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('ngos')}
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-6 py-3.5 text-sm font-semibold text-ink hover:border-brand/60 hover:bg-surface-muted cursor-pointer"
                >
                  Browse Verified NGOs
                </button>
              </div>

              {/* Quick Tracking Lookup */}
              <form
                onSubmit={handleTrackSubmit}
                className="mt-8 flex max-w-lg items-center gap-2 rounded-2xl border border-line bg-surface p-1.5 shadow-sm"
              >
                <Search className="ml-2.5 h-4 w-4 shrink-0 text-ink-muted" />
                <input
                  type="text"
                  value={quickTrack}
                  onChange={(e) => setQuickTrack(e.target.value)}
                  placeholder="Track code (e.g., DRP-2026-00482)"
                  className="w-full bg-transparent px-1 py-2 font-mono text-xs text-ink placeholder:font-sans placeholder:text-ink-muted focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-canvas hover:opacity-90 cursor-pointer"
                >
                  Track
                </button>
              </form>
            </div>

            {/* Hero Live Card Preview */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl border border-line bg-surface p-6 shadow-xl">
                <div className="flex items-center justify-between border-b border-line pb-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                      Live Donation Tracker
                    </p>
                    <p className="mt-0.5 font-mono text-base font-bold text-ink">
                      {liveSample?.trackingCode}
                    </p>
                  </div>
                  <StatusBadge status={liveSample?.status || 'PICKUP_SCHEDULED'} />
                </div>

                <div className="mt-5 space-y-3">
                  {(liveSample?.items || []).slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-line bg-surface-muted/60 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-soft text-brand-strong">
                          <PackageCheck className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-ink">{item.name}</p>
                          <p className="text-[11px] text-ink-muted">
                            {item.condition} · {item.sizeOrAge}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-ink">
                        ×{item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-2xl bg-brand-soft/60 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-brand-strong">
                      <Truck className="h-4 w-4" />
                      Doorstep Slot
                    </span>
                    <span className="font-mono font-bold text-brand-strong">
                      {liveSample?.scheduledDate} · {liveSample?.scheduledSlot}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-brand/15 pt-2.5 text-xs">
                    <span className="text-ink-secondary">Handover OTP verification</span>
                    <span className="rounded-md bg-surface px-2 py-0.5 font-mono font-bold tracking-widest text-ink">
                      {liveSample?.handoverOtp}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-brand" />
                    Verified NGO Recipient
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('track', { trackCode: liveSample?.trackingCode })}
                    className="font-semibold text-brand hover:underline cursor-pointer"
                  >
                    Open full timeline →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Impact Metrics Strip */}
          <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: 'Verified NGOs & Shelters', value: verifiedNgos.length, suffix: '+', sub: 'Across 5 pilot cities' },
              { label: 'Items Reused', value: totalItemsReused.toLocaleString('en-IN'), suffix: '', sub: 'Clothes, books & home goods' },
              { label: 'Landfill Waste Diverted', value: totalKgDiverted.toLocaleString('en-IN'), suffix: ' kg', sub: 'Estimated impact proxy' },
              { label: 'Avg. Donor Rating', value: '4.7', suffix: ' / 5', sub: `${completedCount + 497} verified pickups` },
            ].map((stat) => (
              <div
                key={stat.label}
                className="card-surface rounded-2xl p-5"
              >
                <p className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
                  {stat.value}
                  <span className="text-brand">{stat.suffix}</span>
                </p>
                <p className="mt-1 text-xs font-bold text-ink-secondary">{stat.label}</p>
                <p className="mt-0.5 text-[11px] text-ink-muted">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-brand">How It Works</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            From closet clutter to verified impact in 3 simple steps
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'List usable items',
              desc: 'Choose categories, quantities, condition, and optional photos. Our safety checklist ensures items are ready to reuse immediately.',
              icon: PackageCheck,
            },
            {
              step: '02',
              title: 'Pick a verified NGO & slot',
              desc: 'Select an admin-verified NGO, orphanage, or shelter near your pincode and schedule a convenient doorstep collection window.',
              icon: CalendarClock,
            },
            {
              step: '03',
              title: 'Hand over with OTP & track',
              desc: 'Confirm pickup with a 4-digit handover code, receive a digital receipt, and follow status updates through final distribution.',
              icon: CheckCircle2,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.step} className="card-surface rounded-2xl p-6 hover:border-brand/40">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="font-mono text-2xl font-bold text-line-strong">
                    {card.step}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-ink">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Categories Grid */}
      <section className="border-y border-line bg-surface-muted/45">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-warm">What You Can Donate</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-ink">
                Clean, usable essentials accepted by partners
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('donate', { clearNgo: true })}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline cursor-pointer"
            >
              Start a donation list <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {activeCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate('donate', { clearNgo: true })}
                className="card-surface group rounded-2xl p-5 text-left hover:border-brand/50 hover:-translate-y-0.5 cursor-pointer"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand-strong group-hover:bg-brand group-hover:text-brand-ink transition-colors">
                  <CategoryIcon name={cat.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-ink">{cat.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted line-clamp-2">
                  {cat.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(cat.examples || []).slice(0, 2).map((ex) => (
                    <span
                      key={ex}
                      className="rounded-md bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-ink-secondary"
                    >
                      {ex}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Verified NGOs */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-widest text-brand">Trusted Partners</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-ink">
              Featured verified NGOs &amp; shelters
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('ngos')}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-bold text-ink hover:border-brand/50 cursor-pointer"
          >
            View all {verifiedNgos.length} verified partners <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {verifiedNgos.slice(0, 3).map((ngo) => (
            <div key={ngo.id} className="card-surface flex flex-col rounded-2xl p-6 hover:border-brand/50">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-strong">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified {ngo.type}
                  </span>
                  <h3 className="mt-2.5 font-display text-lg font-bold text-ink">{ngo.name}</h3>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-muted">
                    <MapPin className="h-3.5 w-3.5" />
                    {ngo.locality} · {ngo.city}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {ngo.rating}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-ink-secondary line-clamp-3">
                {ngo.mission}
              </p>

              <div className="mt-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-warm">
                  Urgent Needs
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {ngo.urgentNeeds.slice(0, 2).map((need) => (
                    <span
                      key={need}
                      className="rounded-lg bg-warm-soft px-2 py-1 text-[11px] font-semibold text-warm"
                    >
                      {need}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-auto pt-5 flex items-center justify-between border-t border-line">
                <span className="text-[11px] font-medium text-ink-muted">
                  {ngo.totalCompleted} pickups completed
                </span>
                <button
                  type="button"
                  onClick={() => navigate('donate', { ngoId: ngo.id })}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline cursor-pointer"
                >
                  Donate here <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust & Transparency Pillars */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-line bg-surface p-8 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-brand">Trust by Design</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-ink">
                Built for accountability, privacy, and zero friction
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Every organization is vetted before receiving donor requests. Personal contact
                details stay protected until a pickup slot is officially confirmed.
              </p>
              <button
                type="button"
                onClick={() => navigate('ngo-onboarding')}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-bold text-canvas hover:opacity-90 cursor-pointer"
              >
                <HeartHandshake className="h-4 w-4" />
                Register Your NGO / Orphanage
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Document Verification',
                  desc: 'Trust deed, Section 8, 12A/80G, and Darpan IDs reviewed by Admins before going live.',
                },
                {
                  icon: Lock,
                  title: 'Masked Addresses',
                  desc: 'Donors’ exact street address and phone stay hidden until the NGO accepts the slot.',
                },
                {
                  icon: Eye,
                  title: 'OTP Handover & Audit Log',
                  desc: '4-digit handover codes and immutable status timestamps prevent phantom pickups.',
                },
                {
                  icon: Truck,
                  title: 'Direct NGO Coordination',
                  desc: 'Verified partner volunteers handle collection directly—zero middlemen fees or resale.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-line bg-surface-muted/50 p-4"
                  >
                    <Icon className="h-5 w-5 text-brand" />
                    <h3 className="mt-3 text-sm font-bold text-ink">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
