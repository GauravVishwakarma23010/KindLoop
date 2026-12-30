import React, { useState } from 'react';
import { UserCircle2, Building2, ShieldCheck, ArrowRight } from 'lucide-react';
import Modal from './Modal';
import { useApp } from '../context/AppContext';
import { CITIES } from '../data/seedData';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, currentUser, switchRole, registerDonor } = useApp();
  const [tab, setTab] = useState('switch'); // switch | register
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: CITIES[0],
  });

  const handleRegister = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    registerDonor(form);
    setForm({ name: '', email: '', phone: '', city: CITIES[0] });
  };

  return (
    <Modal
      open={authModalOpen}
      onClose={() => setAuthModalOpen(false)}
      title="Account & Role Switcher"
      subtitle="Explore Donor, NGO, and Admin portals instantly — or register a new donor profile."
      size="md"
    >
      <div className="mb-5 grid grid-cols-2 rounded-xl border border-line bg-surface-muted p-1">
        <button
          type="button"
          onClick={() => setTab('switch')}
          className={`rounded-lg py-2 text-xs font-semibold cursor-pointer ${
            tab === 'switch' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
          }`}
        >
          Switch Demo Role
        </button>
        <button
          type="button"
          onClick={() => setTab('register')}
          className={`rounded-lg py-2 text-xs font-semibold cursor-pointer ${
            tab === 'register' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
          }`}
        >
          Register Donor
        </button>
      </div>

      {tab === 'switch' ? (
        <div className="space-y-3">
          {[
            {
              role: 'DONOR',
              title: 'Donor — Aarav Sharma',
              desc: 'List items, schedule doorstep pickups, view tracking OTPs & receipts.',
              icon: UserCircle2,
              accent: 'bg-brand-soft text-brand-strong',
            },
            {
              role: 'NGO',
              title: 'NGO Coordinator — Meera Nair',
              desc: 'Accept pickup requests, verify OTP handover, log distribution updates.',
              icon: Building2,
              accent: 'bg-warm-soft text-warm',
            },
            {
              role: 'ADMIN',
              title: 'Platform Admin — Rohan Kulkarni',
              desc: 'Verify NGOs, monitor SLAs, manage taxonomy, resolve disputes & export CSV.',
              icon: ShieldCheck,
              accent: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300',
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = currentUser.role === item.role;
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => switchRole(item.role, { redirect: true })}
                className={`flex w-full items-center gap-3.5 rounded-2xl border p-4 text-left cursor-pointer ${
                  active
                    ? 'border-brand bg-brand-soft/40'
                    : 'border-line bg-surface hover:border-brand/50 hover:bg-surface-muted/50'
                }`}
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.accent}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-ink">{item.title}</p>
                    {active && (
                      <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-brand-ink">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">{item.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-ink-muted" />
              </button>
            );
          })}
        </div>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-secondary">Full Name *</label>
            <input
              required
              type="text"
              placeholder="e.g., Ananya Rao"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">Email *</label>
              <input
                required
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">Phone Number</label>
              <input
                type="tel"
                placeholder="+91-98XXX-XXXXX"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-secondary">City</label>
            <select
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-brand py-2.5 text-sm font-semibold text-brand-ink hover:bg-brand-strong cursor-pointer"
          >
            Create Donor Account
          </button>
        </form>
      )}
    </Modal>
  );
}
