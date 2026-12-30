import React from 'react';
import { Check, Clock, AlertTriangle, XCircle } from 'lucide-react';
import { LIFECYCLE_STEPS, STATUS_META } from '../data/seedData';
import { formatDateTime } from '../utils/format';

export default function StatusTimeline({ donation }) {
  if (!donation) return null;
  const currentMeta = STATUS_META[donation.status] || { step: 0 };
  const isTerminalIssue = ['CANCELLED', 'DECLINED', 'DISPUTED'].includes(donation.status);

  return (
    <div className="space-y-6">
      {/* Horizontal stepper */}
      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-[540px] items-start justify-between">
          {LIFECYCLE_STEPS.map((stepKey, idx) => {
            const done = !isTerminalIssue && currentMeta.step > idx;
            const active = !isTerminalIssue && currentMeta.step === idx;
            const label = STATUS_META[stepKey]?.label || stepKey;

            return (
              <div key={stepKey} className="relative flex flex-1 flex-col items-center text-center">
                {idx > 0 && (
                  <div
                    className={`absolute left-[-50%] top-4 h-0.5 w-full ${
                      done || active ? 'bg-brand' : 'bg-line'
                    }`}
                  />
                )}
                <div
                  className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold ${
                    done
                      ? 'border-brand bg-brand text-brand-ink'
                      : active
                      ? 'border-brand bg-brand-soft text-brand-strong ring-4 ring-brand/15'
                      : 'border-line bg-surface text-ink-muted'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" strokeWidth={2.5} /> : idx + 1}
                </div>
                <span
                  className={`mt-2 max-w-[92px] text-[11px] leading-tight font-semibold ${
                    done || active ? 'text-ink' : 'text-ink-muted'
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Special alert if disputed/cancelled/declined */}
      {isTerminalIssue && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          {donation.status === 'DISPUTED' ? (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          ) : (
            <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
          )}
          <div>
            <p className="font-semibold">{STATUS_META[donation.status]?.label}</p>
            <p className="mt-0.5 text-xs opacity-90">{STATUS_META[donation.status]?.description}</p>
          </div>
        </div>
      )}

      {/* Chronological event feed */}
      <div className="space-y-3 border-l-2 border-line pl-4">
        {[...(donation.timeline || [])].reverse().map((ev, i) => (
          <div key={`${ev.at}-${i}`} className="relative">
            <span
              className={`absolute -left-[23px] top-1.5 h-3 w-3 rounded-full border-2 border-surface ${
                i === 0 ? 'bg-brand' : 'bg-line-strong'
              }`}
            />
            <div className="rounded-xl border border-line bg-surface-muted/50 px-3.5 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink">
                  {STATUS_META[ev.status]?.label || ev.status}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted">
                  <Clock className="h-3 w-3" />
                  {formatDateTime(ev.at)}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-secondary">{ev.note}</p>
              <p className="mt-1 text-[11px] font-medium text-ink-muted">By {ev.actor}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
