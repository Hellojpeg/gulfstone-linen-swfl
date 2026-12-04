import { useState, type JSX } from 'react';
import {
  CheckCircle2,
  Lock,
  PauseCircle,
  PlaneLanding,
  ShieldCheck,
  Sparkles,
  Wine,
} from 'lucide-react';
import { isApiAvailable } from '../utils/api';
import { Reveal } from './Reveal';

interface SanctuaryPortalSectionProps {
  onRequestQuote: () => void;
}

export function SanctuaryPortalSection({
  onRequestQuote,
}: SanctuaryPortalSectionProps): JSX.Element {
  const [snowbirdStandby, setSnowbirdStandby] = useState(false);
  const [rswDate, setRswDate] = useState('2026-12-20');
  const [rswScheduled, setRswScheduled] = useState(false);
  const [hostingRequested, setHostingRequested] = useState(false);

  async function syncPortal(patch: {
    snowbirdStandby?: boolean;
    rswArrivalDate?: string | null;
    hostingRefreshRequested?: boolean;
  }): Promise<void> {
    if (!isApiAvailable()) return;
    try {
      await fetch('/api/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
    } catch {
      // Keep UI responsive even when backend is offline
    }
  }

  function handleToggleSnowbird(): void {
    const next = !snowbirdStandby;
    setSnowbirdStandby(next);
    void syncPortal({ snowbirdStandby: next });
  }

  function handleScheduleRsw(): void {
    if (!rswDate) return;
    setRswScheduled(true);
    setSnowbirdStandby(false);
    void syncPortal({ snowbirdStandby: false, rswArrivalDate: rswDate });
  }

  function handleHostingRefresh(): void {
    const next = !hostingRequested;
    setHostingRequested(next);
    void syncPortal({ hostingRefreshRequested: next });
  }

  return (
    <section
      id="portal"
      data-testid="sanctuary-portal-section"
      aria-labelledby="portal-heading"
      className="bg-surface-sand/80 py-16 sm:py-24"
    >
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.2em] text-gold-accent uppercase">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Included Free With Every Monthly Plan</span>
            </p>
            <h2
              id="portal-heading"
              className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl xl:text-5xl"
            >
              The Owner Sanctuary Portal — Control Your Home From Anywhere.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              Test-drive the member controls below. Whether you&apos;re in Naples
              or flying south into RSW, your residence stays one tap away.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestQuote}
            className="btn-sheen inline-flex shrink-0 items-center justify-center rounded-full bg-emerald px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-emerald-hover cursor-pointer"
          >
            Unlock Portal With Any Plan
          </button>
        </Reveal>

        <Reveal delayMs={90}>
          <div className="mt-10 overflow-hidden rounded-3xl border border-border bg-surface shadow-xl">
            {/* Mock Browser / App Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-ink px-6 py-4 text-canvas">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold-light/20 text-gold-light">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-serif text-lg font-semibold leading-tight text-white">
                    Port Royal Residence · Interactive Member Preview
                  </p>
                  <p className="text-xs text-[#E5E0D5]">
                    Plan: Gulf Estate ($890/mo) · Lead Steward: Elena M.
                  </p>
                </div>
              </div>
              <span
                data-testid="portal-status-pill"
                className={[
                  'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold',
                  snowbirdStandby
                    ? 'bg-champagne-bg text-ink'
                    : 'bg-emerald text-white',
                ].join(' ')}
              >
                <span className="h-2 w-2 rounded-full bg-current" />
                {snowbirdStandby
                  ? 'Snowbird Standby Active (Bi-Weekly Check-Ins)'
                  : 'Weekly Care Active · Next Visit Thu 9:00 AM'}
              </span>
            </div>

            {/* 3 Interactive Member Controls + Live Lock-Up Proof */}
            <div className="grid grid-cols-1 gap-6 p-6 sm:p-8 lg:grid-cols-12">
              {/* Control 1: Flying Into RSW */}
              <div className="flex flex-col justify-between rounded-2xl border border-border bg-canvas p-5 lg:col-span-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-champagne-bg text-emerald">
                      <PlaneLanding className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-ink">
                        I&apos;m Flying Into RSW
                      </h3>
                      <p className="text-xs text-ink-muted">
                        Pre-arrival linen, A/C &amp; lanai reset
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-ink-muted sm:text-sm">
                    Pick your arrival date and our crew stages crisp linens,
                    polishes sliders, and chills the house before touchdown.
                  </p>
                  <div className="mt-4">
                    <label
                      htmlFor="portal-rsw-date"
                      className="block text-xs font-semibold text-ink"
                    >
                      Arrival Date
                    </label>
                    <input
                      id="portal-rsw-date"
                      type="date"
                      value={rswDate}
                      onChange={(e) => {
                        setRswDate(e.target.value);
                        setRswScheduled(false);
                      }}
                      className="mt-1.5 block w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-emerald focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="portal-rsw-btn"
                  onClick={handleScheduleRsw}
                  className={[
                    'mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold transition-colors cursor-pointer sm:text-sm',
                    rswScheduled
                      ? 'bg-emerald text-white'
                      : 'bg-ink text-gold-light hover:bg-emerald hover:text-white',
                  ].join(' ')}
                >
                  {rswScheduled ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Pre-Arrival Reset Locked For {rswDate}</span>
                    </>
                  ) : (
                    <span>Schedule Pre-Arrival Reset</span>
                  )}
                </button>
              </div>

              {/* Control 2: Snowbird Standby + Pre-Hosting Refresh */}
              <div className="flex flex-col gap-5 lg:col-span-4">
                <div className="rounded-2xl border border-border bg-canvas p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-champagne-bg text-emerald">
                        <PauseCircle className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-serif text-xl font-semibold text-ink">
                          Snowbird Standby
                        </h3>
                        <p className="text-xs text-ink-muted">
                          One-tap off-season pause
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={snowbirdStandby}
                      data-testid="portal-snowbird-toggle"
                      onClick={handleToggleSnowbird}
                      className={[
                        'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer',
                        snowbirdStandby ? 'bg-emerald' : 'bg-border',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
                          snowbirdStandby ? 'translate-x-6' : 'translate-x-1',
                        ].join(' ')}
                      />
                    </button>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                    {snowbirdStandby
                      ? 'Standby ON — Switched to bi-weekly absentee humidity & security check-ins with zero penalty.'
                      : 'Heading north? Toggle on to step down to bi-weekly absentee check-ins with 7 days notice.'}
                  </p>
                </div>

                <div className="flex flex-1 flex-col justify-between rounded-2xl border border-border bg-canvas p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-champagne-bg text-emerald">
                      <Wine className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-ink">
                        24-Hr Pre-Hosting Polish
                      </h3>
                      <p className="text-xs text-ink-muted">
                        Dinner party or weekend guests?
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="portal-hosting-btn"
                    onClick={handleHostingRefresh}
                    className={[
                      'mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm',
                      hostingRequested
                        ? 'border-emerald bg-emerald text-white'
                        : 'border-emerald bg-surface text-emerald hover:bg-emerald hover:text-white',
                    ].join(' ')}
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {hostingRequested
                        ? 'Priority Refresh Requested (24-Hr Window)'
                        : 'Request 24-Hr Pre-Hosting Refresh'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Live Post-Visit Proof & Lock-Up Log */}
              <div className="flex flex-col justify-between rounded-2xl border border-border bg-canvas p-5 lg:col-span-4">
                <div>
                  <p className="text-xs font-semibold tracking-[0.14em] text-gold-accent uppercase">
                    Latest Post-Visit Proof Log
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-ink">
                    Verified Lock-Up Report
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-xs text-ink">
                    <li className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 border border-border/70">
                      <span className="text-ink-muted">50-Point Checklist</span>
                      <span className="font-semibold text-emerald">50 / 50 Passed</span>
                    </li>
                    <li className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 border border-border/70">
                      <span className="text-ink-muted">Stone &amp; Lanai Glass</span>
                      <span className="font-semibold text-emerald">Photo Verified</span>
                    </li>
                    <li className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 border border-border/70">
                      <span className="text-ink-muted">Indoor Humidity</span>
                      <span className="font-semibold text-ink">47% · Optimal</span>
                    </li>
                    <li className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 border border-border/70">
                      <span className="text-ink-muted">Smart Lock &amp; Alarm</span>
                      <span className="font-semibold text-emerald">Re-Armed 11:42 AM</span>
                    </li>
                  </ul>
                </div>
                <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
                  Sent automatically via SMS &amp; email after every visit so
                  absentee owners always know their estate is spotless and
                  secure.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
