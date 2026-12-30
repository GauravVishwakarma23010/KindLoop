import React, { useState } from 'react';
import {
  Leaf,
  Menu,
  X,
  Bell,
  ShieldCheck,
  UserCircle2,
  Building2,
  LayoutDashboard,
  PlusCircle,
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const {
    route,
    navigate,
    currentUser,
    notifications,
    setAuthModalOpen,
    markNotificationsRead,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const roleNotifs = notifications.filter((n) => n.role === currentUser.role);
  const unreadCount = roleNotifs.filter((n) => !n.read).length;

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'ngos', label: 'Verified NGOs' },
    { id: 'track', label: 'Track Pickup' },
    ...(currentUser.role === 'DONOR' ? [{ id: 'donor', label: 'My Donations' }] : []),
    ...(currentUser.role === 'NGO' ? [{ id: 'ngo', label: 'NGO Portal' }] : []),
    ...(currentUser.role === 'ADMIN' ? [{ id: 'admin', label: 'Admin' }] : []),
  ];

  const handleNav = (id) => {
    navigate(id);
    setMobileOpen(false);
    setNotifOpen(false);
  };

  const roleBadge = {
    DONOR: { label: 'Donor', icon: UserCircle2, cls: 'bg-brand-soft text-brand-strong' },
    NGO: { label: 'NGO', icon: Building2, cls: 'bg-warm-soft text-warm' },
    ADMIN: { label: 'Admin', icon: ShieldCheck, cls: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300' },
  }[currentUser.role] || { label: 'Donor', icon: UserCircle2, cls: 'bg-brand-soft text-brand-strong' };

  const RoleIcon = roleBadge.icon;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-brand-ink shadow-sm group-hover:scale-105 transition-transform">
            <Leaf className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <div className="text-left leading-tight">
            <span className="block font-display text-lg font-extrabold tracking-tight text-ink">
              KindLoop
            </span>
            <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Donate &amp; Reuse
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = route === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium cursor-pointer ${
                  active
                    ? 'bg-brand-soft text-brand-strong'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((o) => !o);
                if (!notifOpen && unreadCount > 0) markNotificationsRead(currentUser.role);
              }}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-secondary hover:border-brand/50 hover:text-ink cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-warm px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-surface p-3 shadow-xl animate-fade-up z-50">
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    {currentUser.role} Alerts
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs text-ink-muted hover:text-ink cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                {roleNotifs.length === 0 ? (
                  <p className="py-6 text-center text-xs text-ink-muted">
                    No notifications yet.
                  </p>
                ) : (
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-0.5">
                    {roleNotifs.slice(0, 6).map((n) => (
                      <div
                        key={n.id}
                        className="rounded-xl border border-line bg-surface-muted/60 p-2.5 text-left"
                      >
                        <p className="text-xs font-semibold text-ink">{n.title}</p>
                        <p className="mt-0.5 text-xs text-ink-muted leading-relaxed">{n.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Role / Account Switcher */}
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer border border-transparent hover:border-line-strong ${roleBadge.cls}`}
            title="Switch role or sign in"
          >
            <RoleIcon className="h-3.5 w-3.5" />
            <span>{roleBadge.label}</span>
          </button>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={() => handleNav('donate')}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-brand-ink shadow-sm hover:bg-brand-strong cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            Donate Items
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-line bg-surface px-4 pb-5 pt-3 md:hidden animate-fade-up">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold cursor-pointer ${
                  route === link.id
                    ? 'bg-brand-soft text-brand-strong'
                    : 'text-ink-secondary hover:bg-surface-muted'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('ngo-onboarding')}
              className="rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-ink-secondary hover:bg-surface-muted cursor-pointer"
            >
              Register an NGO
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setAuthModalOpen(true);
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-surface-muted px-3 py-2.5 text-xs font-semibold text-ink cursor-pointer"
            >
              <LayoutDashboard className="h-4 w-4" />
              Switch Role ({currentUser.role})
            </button>
            <button
              type="button"
              onClick={() => handleNav('donate')}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand px-3 py-2.5 text-xs font-semibold text-brand-ink cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              Donate Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
