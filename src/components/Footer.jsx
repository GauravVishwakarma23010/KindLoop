import React from 'react';
import { Leaf, ShieldCheck, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CITIES } from '../data/seedData';
import ThemeToggle from './ThemeToggle';

export default function Footer() {
  const { navigate, resetDemoData } = useApp();

  return (
    <footer className="mt-20 border-t border-line bg-surface no-print">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-brand-ink">
                <Leaf className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-extrabold text-ink">KindLoop</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              A transparent, community-powered web platform connecting unused clothes and
              household essentials with verified NGOs, orphanages, and shelters.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-surface-muted px-3 py-1 text-xs font-medium text-ink-secondary">
              <ShieldCheck className="h-3.5 w-3.5 text-brand" />
              Zero cash or resale in Phase 1
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">Platform</h4>
            <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
              <li>
                <button type="button" onClick={() => navigate('donate')} className="hover:text-brand cursor-pointer">
                  Schedule Doorstep Pickup
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('ngos')} className="hover:text-brand cursor-pointer">
                  Verified NGO Directory
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('track')} className="hover:text-brand cursor-pointer">
                  Track a Donation
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('ngo-onboarding')} className="hover:text-brand cursor-pointer">
                  NGO / Beneficiary Onboarding
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">Active Cities</h4>
            <div className="mt-3 flex flex-wrap gap-2">
              {CITIES.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => navigate('ngos')}
                  className="rounded-lg border border-line bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink-secondary hover:border-brand/50 hover:text-ink cursor-pointer"
                >
                  {city}
                </button>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-ink-muted">
              Physical doorstep pickup is performed directly by verified partner NGOs &amp; their
              volunteers after slot confirmation.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">Appearance &amp; Demo</h4>
            <div className="mt-3 flex flex-col items-start gap-3">
              <ThemeToggle showLabel />
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-muted px-3 py-1.5 text-xs font-semibold text-ink-secondary hover:border-brand/50 hover:text-ink cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo Data
              </button>
              <p className="text-xs text-ink-muted leading-relaxed">
                All actions persist locally in your browser so you can test Donor, NGO, and Admin
                workflows end-to-end.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row">
          <p>© {new Date().getFullYear()} KindLoop Donation &amp; Reuse Platform. Built for social impact.</p>
          <p>Inspired by Unified Mentor &amp; Share At Door Step reuse models.</p>
        </div>
      </div>
    </footer>
  );
}
