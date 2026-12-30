import {
  INITIAL_CATEGORIES,
  STATUS_META,
} from '../data/seedData';

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function sumItems(donation) {
  return (donation?.items || []).reduce((acc, item) => acc + Number(item.quantity || 0), 0);
}

export function estimateWeightKg(donation, categories = INITIAL_CATEGORIES) {
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.avgKgPerItem || 0.6]));
  const total = (donation?.items || []).reduce((acc, item) => {
    const unit = catMap[item.categoryId] ?? 0.6;
    return acc + unit * Number(item.quantity || 0);
  }, 0);
  return Math.round(total * 10) / 10;
}

export function isSlaBreached(donation) {
  if (!donation || donation.status !== 'REQUESTED') return false;
  const created = new Date(donation.createdAt).getTime();
  const hours = (Date.now() - created) / (1000 * 60 * 60);
  return hours > 24;
}

export function generateTrackingCode(existingCount = 486) {
  const num = String(existingCount + 1).padStart(5, '0');
  return `DRP-2026-${num}`;
}

export function generateOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function getStatusBadgeClasses(status) {
  const tone = STATUS_META[status]?.tone || 'slate';
  const map = {
    amber: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    orange: 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30',
    blue: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
    indigo: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
    teal: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30',
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    green: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/40',
    rose: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    slate: 'bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-700/30 dark:text-stone-300 dark:border-stone-600/40',
  };
  return map[tone] || map.slate;
}

export function exportDonationsCsv(donations, ngos) {
  const ngoMap = Object.fromEntries(ngos.map((n) => [n.id, n.name]));
  const headers = [
    'Tracking Code',
    'Status',
    'Donor',
    'NGO',
    'City',
    'Pincode',
    'Item Count',
    'Scheduled Date',
    'Slot',
    'Rating',
    'Created At',
  ];
  const rows = donations.map((d) => [
    d.trackingCode,
    d.status,
    d.donorName,
    ngoMap[d.organizationId] || d.organizationId,
    d.pickupAddress.city,
    d.pickupAddress.pincode,
    sumItems(d),
    d.scheduledDate,
    d.scheduledSlot,
    d.rating ?? '',
    d.createdAt,
  ]);
  const csv = [headers, ...rows]
    .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `kindloop-donations-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
