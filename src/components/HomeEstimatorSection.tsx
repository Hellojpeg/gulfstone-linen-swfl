import { useState, type JSX } from 'react';
import { ArrowRight, Check, SlidersHorizontal, Sparkles } from 'lucide-react';
import { SUBSCRIPTION_TIERS } from '../data/cleaningData';
import type { TierId } from '../types/cleaning';
import { Reveal } from './Reveal';

interface AddOnOption {
  id: string;
  label: string;
  detail: string;
  monthlyDelta: number;
}

const ADD_ONS: AddOnOption[] = [
  {
    id: 'summer-kitchen',
    label: 'Outdoor Summer Kitchen & Lanai Glass',
    detail: 'Salt-spray removal + stainless grill detailing',
    monthlyDelta: 95,
  },
  {
    id: 'snowbird-reset',
    label: 'Snowbird Pre-Arrival Staging',
    detail: 'Fresh linens, A/C check & full reset before you fly in',
    monthlyDelta: 75,
  },
  {
    id: 'pet-hepa',
    label: 'Pet Hair & HEPA Allergen Boost',
    detail: 'Deep upholstery & dander extraction every visit',
    monthlyDelta: 65,
  },
  {
    id: 'linen-press',
    label: 'Resort Linen Wash & Steam Press',
    detail: 'Primary & guest suite sheets laundered & hotel-pressed',
    monthlyDelta: 120,
  },
];

export interface EstimatorApplyPayload {
  tierId: TierId;
  homeSizeLabel: string;
  summaryNote: string;
}

interface HomeEstimatorSectionProps {
  onApplyEstimate: (payload: EstimatorApplyPayload) => void;
}

function getRecommendedTierId(sqft: number, addOnCount: number): TierId {
  if (sqft >= 4200 || (sqft >= 3600 && addOnCount >= 3)) {
    return 'sanctuary-reserve';
  }
  if (sqft >= 2200 || addOnCount >= 2) {
    return 'gulf-estate';
  }
  return 'coastal-breeze';
}

function mapSqftToHomeSizeOption(sqft: number): string {
  if (sqft < 2200) return 'Under 2,200 sq ft';
  if (sqft <= 4200) return '2,200 – 4,200 sq ft';
  return '4,200 – 6,500+ sq ft';
}

export function HomeEstimatorSection({
  onApplyEstimate,
}: HomeEstimatorSectionProps): JSX.Element {
  const [sqft, setSqft] = useState<number>(3000);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([
    'summer-kitchen',
  ]);

  const recommendedTierId = getRecommendedTierId(sqft, selectedAddOns.length);
  const recommendedTier =
    SUBSCRIPTION_TIERS.find((t) => t.id === recommendedTierId) ??
    SUBSCRIPTION_TIERS[1];

  const addOnTotal = selectedAddOns.reduce((sum, id) => {
    const match = ADD_ONS.find((item) => item.id === id);
    if (!match) return sum;
    // Sanctuary Reserve already includes summer-kitchen, snowbird-reset, and linen-press
    if (
      recommendedTierId === 'sanctuary-reserve' &&
      (id === 'summer-kitchen' || id === 'snowbird-reset' || id === 'linen-press')
    ) {
      return sum;
    }
    if (recommendedTierId === 'gulf-estate' && id === 'summer-kitchen') {
      return sum;
    }
    return sum + match.monthlyDelta;
  }, 0);

  const estimatedMonthly = recommendedTier.monthlyPrice + addOnTotal;

  function toggleAddOn(id: string): void {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleLockInEstimate(): void {
    const chosenLabels = ADD_ONS.filter((a) => selectedAddOns.includes(a.id)).map(
      (a) => a.label
    );
    const summaryNote =
      chosenLabels.length > 0
        ? `Estimated ~${sqft.toLocaleString()} sq ft. Priorities: ${chosenLabels.join(', ')}.`
        : `Estimated ~${sqft.toLocaleString()} sq ft.`;

    onApplyEstimate({
      tierId: recommendedTierId,
      homeSizeLabel: mapSqftToHomeSizeOption(sqft),
      summaryNote,
    });
  }

  return (
    <section
      id="estimator"
      data-testid="estimator-section"
      aria-labelledby="estimator-heading"
      className="bg-surface-sand/65 py-16 sm:py-20"
    >
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <Reveal>
          <div className="rounded-3xl border border-border bg-surface p-6 shadow-md sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center xl:gap-14">
              {/* Left Controls */}
              <div className="lg:col-span-7">
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-gold-accent uppercase">
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>60-Second Home Estimator</span>
                </p>
                <h2
                  id="estimator-heading"
                  className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl"
                >
                  Not Sure Which Tier Fits? Slide Your Square Footage.
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
                  Dial in your home size and coastal priorities to see your
                  matched monthly plan—no email required.
                </p>

                {/* Square Footage Slider */}
                <div className="mt-7 rounded-2xl border border-border bg-canvas p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <label
                      htmlFor="sqft-slider"
                      className="text-sm font-semibold text-ink"
                    >
                      Approximate Living Area
                    </label>
                    <p
                      data-testid="estimator-sqft-value"
                      className="font-serif text-3xl font-bold text-emerald"
                    >
                      {sqft >= 6500 ? '6,500+' : sqft.toLocaleString()}{' '}
                      <span className="font-sans text-xs font-semibold text-ink-muted uppercase">
                        sq ft
                      </span>
                    </p>
                  </div>
                  <input
                    id="sqft-slider"
                    data-testid="estimator-sqft-slider"
                    type="range"
                    min={1200}
                    max={6500}
                    step={200}
                    value={sqft}
                    onChange={(e) => setSqft(Number(e.target.value))}
                    className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-border accent-emerald"
                  />
                  <div className="mt-2 flex justify-between text-[11px] font-medium text-ink-muted">
                    <span>1,200 sq ft Condo</span>
                    <span>3,500 sq ft Home</span>
                    <span>6,500+ sq ft Estate</span>
                  </div>
                </div>

                {/* Add-On Priorities */}
                <div className="mt-5">
                  <p className="text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">
                    Select What Matters Most In Your Home
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {ADD_ONS.map((addon) => {
                      const active = selectedAddOns.includes(addon.id);
                      const includedInPlan =
                        (recommendedTierId === 'sanctuary-reserve' &&
                          (addon.id === 'summer-kitchen' ||
                            addon.id === 'snowbird-reset' ||
                            addon.id === 'linen-press')) ||
                        (recommendedTierId === 'gulf-estate' &&
                          addon.id === 'summer-kitchen');

                      return (
                        <button
                          key={addon.id}
                          type="button"
                          aria-pressed={active}
                          data-testid={`estimator-addon-${addon.id}`}
                          onClick={() => toggleAddOn(addon.id)}
                          className={[
                            'flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all duration-200 cursor-pointer',
                            active
                              ? 'border-emerald bg-emerald/8 ring-1 ring-emerald/25'
                              : 'border-border bg-canvas hover:border-emerald/50',
                          ].join(' ')}
                        >
                          <span
                            className={[
                              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors',
                              active
                                ? 'border-emerald bg-emerald text-white'
                                : 'border-border bg-surface text-transparent',
                            ].join(' ')}
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-semibold text-ink sm:text-sm">
                              {addon.label}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-ink-muted">
                              {includedInPlan
                                ? `Included free in ${recommendedTier.name}`
                                : addon.detail}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Live Recommendation Card */}
              <div className="lg:col-span-5">
                <div
                  data-testid="estimator-recommendation"
                  className="rounded-2xl border border-gold-light/40 bg-ink p-6 text-canvas shadow-xl sm:p-8"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-light/20 px-3 py-1 text-xs font-semibold text-gold-light">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Recommended Match
                    </span>
                    <span className="text-xs font-medium text-[#E5E0D5]">
                      {recommendedTier.cadence}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-3xl font-semibold text-white sm:text-4xl">
                    {recommendedTier.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#E5E0D5]">
                    {recommendedTier.tagline}
                  </p>

                  <div className="mt-6 border-y border-white/15 py-5">
                    <p className="text-xs font-semibold tracking-[0.14em] text-gold-light uppercase">
                      Estimated Flat Monthly Rate
                    </p>
                    <p className="mt-1 font-serif text-4xl font-bold text-white sm:text-5xl">
                      ${estimatedMonthly.toLocaleString()}
                      <span className="font-sans text-sm font-medium text-[#E5E0D5]">
                        /month
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-[#E5E0D5]">
                      Base {recommendedTier.formattedPrice}/mo
                      {addOnTotal > 0
                        ? ` + $${addOnTotal}/mo custom add-ons`
                        : ' · Selected priorities included'}
                    </p>
                  </div>

                  <button
                    type="button"
                    data-testid="estimator-apply-btn"
                    onClick={handleLockInEstimate}
                    className="btn-sheen group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold-light px-6 py-4 text-sm font-semibold text-ink shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ecd5ab] cursor-pointer sm:text-base"
                  >
                    <span>Lock In {recommendedTier.name} &amp; Pre-Fill Quote</span>
                    <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                  </button>
                  <p className="mt-3 text-center text-xs text-[#E5E0D5]/80">
                    $0 due today · Confirm via in-person, video call, or photos.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
