import type { JSX } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { BRAND_INFO, HERO_IMAGE } from '../data/cleaningData';

interface HeroSectionProps {
  onExploreTiers: () => void;
  onRequestQuote: () => void;
}

export function HeroSection({
  onExploreTiers,
  onRequestQuote,
}: HeroSectionProps): JSX.Element {
  return (
    <section
      id="hero"
      data-testid="hero-section"
      className="relative w-full bg-canvas"
    >
      {/* Full-bleed 16:9 architectural hero photo with desktop editorial overlay */}
      <div className="relative w-full overflow-hidden bg-ink">
        <div className="animate-hero-media group relative w-full overflow-hidden">
          <img
            src={HERO_IMAGE.src}
            alt={HERO_IMAGE.alt}
            width={HERO_IMAGE.width}
            height={HERO_IMAGE.height}
            className="block w-full aspect-[16/9] object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.025]"
          />
          {/* Directional luxury scrim on desktop so right half of the waterfront room shines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#0B1C26]/90 via-[#0B1C26]/58 to-[#0B1C26]/10 lg:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B1C26]/65 to-transparent"
          />

          {/* Floating Architectural Caption Pill */}
          <div className="animate-float-gentle pointer-events-none absolute bottom-3 right-3 max-w-[calc(100%-1.5rem)] rounded-full border border-white/25 bg-[#0F2430]/80 px-3.5 py-1.5 text-white shadow-lg backdrop-blur-md sm:bottom-5 sm:right-6 sm:px-4 sm:py-2 lg:bottom-6 lg:right-12 xl:right-16">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
              <span className="truncate text-xs font-semibold tracking-wide text-canvas sm:text-sm">
                Same Dedicated Crew Every Visit · {BRAND_INFO.shortLocations}
              </span>
            </div>
          </div>
        </div>

        {/* Hero Copy: Overlaid cleanly on lg+, stacked below photo on mobile for crisp readability */}
        <div className="bg-canvas px-4 pb-10 pt-7 sm:px-8 sm:pb-12 sm:pt-9 lg:pointer-events-none lg:absolute lg:inset-0 lg:flex lg:items-center lg:bg-transparent lg:px-12 lg:py-0 xl:px-16 2xl:px-24">
          <div className="min-w-0 max-w-2xl lg:pointer-events-auto lg:max-w-[36rem] xl:max-w-[42rem]">
            <p className="animate-hero-1 inline-flex items-center rounded-full bg-champagne-bg px-3.5 py-1 text-xs font-semibold tracking-[0.16em] text-ink uppercase lg:border lg:border-white/20 lg:bg-white/15 lg:text-gold-light lg:backdrop-blur-md">
              NAPLES · MARCO ISLAND · SANIBEL
            </p>

            <h1 className="animate-hero-2 mt-4 font-display text-4xl font-semibold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:mt-4 lg:text-[3rem] lg:text-white lg:drop-shadow-sm xl:text-[3.85rem] 2xl:text-[4.35rem]">
              Walk Into A 5-Star Home Every Week. Without Lifting A Finger.
            </h1>

            <p className="animate-hero-3 mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg lg:text-[1.05rem] lg:text-white/90 xl:text-lg">
              Your same vetted crew. Stone-safe coastal care. One flat monthly
              plan for Southwest Florida homes—backed by our 48-hour &ldquo;spotless
              or we return free&rdquo; guarantee.
            </p>

            <div className="animate-hero-4 mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:mt-7">
              <button
                type="button"
                onClick={onExploreTiers}
                className="btn-sheen group inline-flex items-center justify-center gap-2 rounded-full bg-emerald px-7 py-3.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-hover hover:shadow-lg cursor-pointer sm:text-base lg:bg-gold-light lg:text-ink lg:hover:bg-[#ecd5ab]"
              >
                <span>See Monthly Plans</span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onRequestQuote}
                className="inline-flex items-center justify-center rounded-full border border-ink/25 bg-surface px-7 py-3.5 text-sm font-semibold text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/50 hover:bg-surface-sand cursor-pointer sm:text-base lg:border-white/40 lg:bg-white/10 lg:text-white lg:backdrop-blur-md lg:hover:border-white/70 lg:hover:bg-white/20"
              >
                Claim Free Walkthrough
              </button>
            </div>

            <ul className="animate-hero-5 mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-5 text-sm font-medium text-ink-muted lg:border-white/20 lg:text-white/90">
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald lg:text-gold-light" aria-hidden="true" />
                <span>{BRAND_INFO.insuranceLabel}</span>
              </li>
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald lg:text-gold-light" aria-hidden="true" />
                <span>Zero-Etch Stone Safe</span>
              </li>
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald lg:text-gold-light" aria-hidden="true" />
                <span>Spotless Or We Return Free</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
