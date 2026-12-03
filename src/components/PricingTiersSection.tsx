import type { JSX } from 'react';
import { ArrowRight, Check, Minus, Sparkles } from 'lucide-react';
import {
  COMPARISON_FEATURES,
  SUBSCRIPTION_TIERS,
} from '../data/cleaningData';
import type { TierId } from '../types/cleaning';
import { Reveal } from './Reveal';

export interface PricingTiersSectionProps {
  selectedTierId: TierId;
  onSelectTier: (tierId: TierId, options?: { scrollToBooking?: boolean }) => void;
}

export function PricingTiersSection({
  selectedTierId,
  onSelectTier,
}: PricingTiersSectionProps): JSX.Element {
  return (
    <section
      id="tiers"
      data-testid="tiers-section"
      aria-labelledby="tiers-heading"
      className="bg-canvas py-16 sm:py-24"
    >
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold-accent uppercase">
            Simple Flat-Rate Monthly Plans
          </p>
          <h2
            id="tiers-heading"
            className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-5xl"
          >
            Buy Back Your Weekends. Keep Your Home Resort-Ready.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">
            No hourly surprises. No chasing flaky cleaners. Pick your monthly
            cadence—every plan includes your dedicated in-house crew, stone-safe
            chemistry, and our 48-hour fix-it-free guarantee.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3 lg:items-stretch xl:gap-10">
          {SUBSCRIPTION_TIERS.map((tier, index) => {
            const isSelected = tier.id === selectedTierId;

            return (
              <Reveal key={tier.id} delayMs={index * 100} className="flex">
                <article
                  data-testid={`tier-card-${tier.id}`}
                  data-selected={isSelected ? 'true' : 'false'}
                  className={[
                    'group relative flex w-full flex-col overflow-hidden rounded-2xl bg-surface transition-all duration-300 hover:-translate-y-1.5',
                    isSelected
                      ? 'border-2 border-emerald ring-4 ring-emerald/15 shadow-xl'
                      : tier.featured
                        ? 'border-2 border-gold-accent/60 shadow-lg hover:border-emerald/60 hover:shadow-xl'
                        : 'border border-border shadow-sm hover:border-emerald/50 hover:shadow-xl',
                  ].join(' ')}
                >
                  <div className="relative overflow-hidden bg-surface-sand">
                    <img
                      src={tier.image.src}
                      alt={tier.image.alt}
                      width={tier.image.width}
                      height={tier.image.height}
                      loading="lazy"
                      className="block w-full aspect-[4/3] object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0F2430]/80 via-[#0F2430]/30 to-transparent"
                    />
                    <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
                      <span
                        className={[
                          'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide shadow-sm backdrop-blur-md',
                          tier.featured
                            ? 'bg-champagne-bg/95 text-ink'
                            : 'bg-ink/85 text-white',
                        ].join(' ')}
                      >
                        {tier.featured && (
                          <Sparkles className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                        )}
                        {tier.badge}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald px-3 py-1 text-xs font-semibold text-white shadow-sm">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Active Plan
                        </span>
                      )}
                    </div>
                    <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
                      <div>
                        <p className="text-[11px] font-semibold tracking-[0.14em] text-gold-light uppercase">
                          {tier.cadence}
                        </p>
                        <h3 className="font-serif text-2xl font-semibold leading-tight text-white drop-shadow-xs sm:text-3xl">
                          {tier.name}
                        </h3>
                      </div>
                      <p className="rounded-full border border-white/25 bg-[#0F2430]/80 px-3.5 py-1 font-serif text-2xl font-bold text-white backdrop-blur-md">
                        {tier.formattedPrice}
                        <span className="font-sans text-xs font-medium text-white/80">/mo</span>
                      </p>
                    </div>
                  </div>

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p className="rounded-lg bg-surface-sand px-3 py-2 text-xs font-semibold tracking-wide text-ink">
                    {tier.homeScope}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                    {tier.tagline}
                  </p>

                  <div className="mt-5 border-t border-border pt-5">
                    <p className="text-xs font-semibold tracking-[0.14em] text-gold-accent uppercase">
                      Included in Monthly Plan
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {tier.includedHighlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex items-start gap-2.5 text-sm text-ink"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald"
                            aria-hidden="true"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-2">
                    <button
                      type="button"
                      data-testid={`select-tier-${tier.id}`}
                      aria-pressed={isSelected}
                      onClick={() =>
                        onSelectTier(tier.id, { scrollToBooking: true })
                      }
                      className={[
                        'btn-sheen inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all duration-200 cursor-pointer',
                        isSelected
                          ? 'bg-emerald text-white hover:bg-emerald-hover shadow-sm'
                          : 'border border-emerald bg-surface text-emerald hover:bg-emerald hover:text-white',
                      ].join(' ')}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Selected — Claim Walkthrough</span>
                        </>
                      ) : (
                        <>
                          <span>Lock In {tier.name}</span>
                          <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
              </Reveal>
            );
          })}
        </div>

        {/* Comparison Matrix */}
        <Reveal>
        <div
          data-testid="comparison-matrix"
          className="mt-16 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8 xl:p-10"
        >
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-gold-accent uppercase">
                No Hidden Fees · Zero Guesswork
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
                Compare Every Plan Side By Side
              </h3>
            </div>
            <p className="text-sm text-ink-muted">
              Upgrade, downgrade, or pause anytime with 7 days&apos; notice.
            </p>
          </div>

          {/* Desktop Comparison Table */}
          <div className="hidden md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border">
                  <th
                    scope="col"
                    className="w-2/5 py-4 pr-4 text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase"
                  >
                    Service Standard
                  </th>
                  {SUBSCRIPTION_TIERS.map((tier) => {
                    const isSelected = tier.id === selectedTierId;
                    return (
                      <th
                        key={tier.id}
                        scope="col"
                        className={[
                          'w-1/5 px-4 py-4 text-center align-top rounded-t-xl transition-colors',
                          isSelected ? 'bg-surface-sand' : '',
                        ].join(' ')}
                      >
                        <div className="flex flex-col items-center gap-1">
                          {tier.featured && (
                            <span className="rounded-full bg-champagne-bg px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                              Most Popular
                            </span>
                          )}
                          <span className="font-serif text-xl font-semibold text-ink">
                            {tier.name}
                          </span>
                          <span className="text-sm font-semibold text-emerald">
                            {tier.formattedPrice}/mo
                          </span>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {COMPARISON_FEATURES.map((row) => (
                  <tr key={row.id} className="hover:bg-canvas/60">
                    <th
                      scope="row"
                      className="py-3.5 pr-4 text-sm font-medium text-ink"
                    >
                      {row.feature}
                    </th>
                    {SUBSCRIPTION_TIERS.map((tier) => {
                      const isSelected = tier.id === selectedTierId;
                      const value = row.values[tier.id];
                      return (
                        <td
                          key={tier.id}
                          className={[
                            'px-4 py-3.5 text-center text-sm',
                            isSelected ? 'bg-surface-sand/75 font-medium text-ink' : 'text-ink-muted',
                          ].join(' ')}
                        >
                          {typeof value === 'boolean' ? (
                            value ? (
                              <span className="inline-flex items-center justify-center">
                                <Check
                                  className="h-5 w-5 text-emerald"
                                  aria-label={`Included in ${tier.name}`}
                                />
                              </span>
                            ) : (
                              <span className="inline-flex items-center justify-center">
                                <Minus
                                  className="h-4 w-4 text-ink-muted/60"
                                  aria-label={`Not included in ${tier.name}`}
                                />
                              </span>
                            )
                          ) : (
                            <span>{value}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-border">
                  <td className="py-5 pr-4 text-sm font-medium text-ink-muted">
                    $0 due today. Lock in your free 20-minute walkthrough.
                  </td>
                  {SUBSCRIPTION_TIERS.map((tier) => {
                    const isSelected = tier.id === selectedTierId;
                    return (
                      <td
                        key={tier.id}
                        className={[
                          'px-3 py-5 text-center rounded-b-xl',
                          isSelected ? 'bg-surface-sand/75' : '',
                        ].join(' ')}
                      >
                        <button
                          type="button"
                          data-testid={`matrix-select-${tier.id}`}
                          aria-pressed={isSelected}
                          onClick={() =>
                            onSelectTier(tier.id, { scrollToBooking: true })
                          }
                          className={[
                            'inline-flex w-full items-center justify-center rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer',
                            isSelected
                              ? 'bg-emerald text-white hover:bg-emerald-hover'
                              : 'border border-emerald bg-surface text-emerald hover:bg-emerald hover:text-white',
                          ].join(' ')}
                        >
                          {isSelected ? 'Selected Plan' : `Choose ${tier.name}`}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Mobile Stacked Comparison Cards (Zero Horizontal Overflow at 375px) */}
          <div className="space-y-4 md:hidden">
            {SUBSCRIPTION_TIERS.map((tier) => {
              const isSelected = tier.id === selectedTierId;
              return (
                <div
                  key={tier.id}
                  className={[
                    'rounded-xl border p-4',
                    isSelected
                      ? 'border-emerald bg-surface-sand/70 ring-2 ring-emerald/15'
                      : 'border-border bg-canvas/50',
                  ].join(' ')}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif text-xl font-semibold text-ink">
                          {tier.name}
                        </h4>
                        {tier.featured && (
                          <span className="rounded-full bg-champagne-bg px-2 py-0.5 text-[11px] font-semibold text-ink">
                            Most Popular
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-emerald">
                        {tier.cadence}
                      </p>
                    </div>
                    <p className="font-serif text-2xl font-bold text-ink">
                      {tier.formattedPrice}
                      <span className="font-sans text-xs font-normal text-ink-muted">
                        /mo
                      </span>
                    </p>
                  </div>

                  <dl className="mt-3 divide-y divide-border/70 text-xs">
                    {COMPARISON_FEATURES.map((row) => {
                      const val = row.values[tier.id];
                      return (
                        <div
                          key={row.id}
                          className="flex items-center justify-between gap-3 py-2"
                        >
                          <dt className="text-ink-muted">{row.feature}</dt>
                          <dd className="shrink-0 font-semibold text-ink text-right">
                            {typeof val === 'boolean' ? (
                              val ? (
                                <span className="inline-flex items-center gap-1 text-emerald">
                                  <Check className="h-4 w-4" aria-hidden="true" />
                                  Included
                                </span>
                              ) : (
                                <span className="text-ink-muted/70">—</span>
                              )
                            ) : (
                              val
                            )}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>

                  <button
                    type="button"
                    data-testid={`mobile-matrix-select-${tier.id}`}
                    aria-pressed={isSelected}
                    onClick={() =>
                      onSelectTier(tier.id, { scrollToBooking: true })
                    }
                    className={[
                      'mt-4 inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer',
                      isSelected
                        ? 'bg-emerald text-white hover:bg-emerald-hover'
                        : 'border border-emerald bg-surface text-emerald hover:bg-emerald hover:text-white',
                    ].join(' ')}
                  >
                    {isSelected ? 'Selected Plan — Request Quote' : `Choose ${tier.name}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
}
