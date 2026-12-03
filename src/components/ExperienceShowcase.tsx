import type { JSX } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { EXPERIENCE_HIGHLIGHTS, SHOWCASE_IMAGE } from '../data/cleaningData';
import { Reveal } from './Reveal';

interface ExperienceShowcaseProps {
  onRequestQuote: () => void;
}

export function ExperienceShowcase({
  onRequestQuote,
}: ExperienceShowcaseProps): JSX.Element {
  return (
    <section
      id="experience"
      data-testid="experience-section"
      className="bg-surface py-16 sm:py-20 lg:py-24"
    >
      <div className="grid w-full grid-cols-1 items-center gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12 xl:gap-16 xl:px-16 2xl:px-24">
        <Reveal className="min-w-0 lg:col-span-7">
          <div className="group relative overflow-hidden rounded-2xl border border-border bg-surface-sand shadow-2xl">
            <img
              src={SHOWCASE_IMAGE.src}
              alt={SHOWCASE_IMAGE.alt}
              width={SHOWCASE_IMAGE.width}
              height={SHOWCASE_IMAGE.height}
              className="block w-full aspect-[3/2] object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.035]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0F2430]/75 to-transparent"
            />
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 sm:bottom-5 sm:left-6 sm:right-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0F2430]/75 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-canvas backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
                <span>Indoor-Outdoor Lanai &amp; Summer Kitchen Care · SWFL</span>
              </span>
            </div>
          </div>
        </Reveal>

        <div className="min-w-0 lg:col-span-5">
          <Reveal>
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-accent uppercase">
              Built Specifically For Gulf Coast Homes
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl xl:text-5xl">
              Most Cleaners Ruin Coastal Finishes. We Protect Them.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              Cheap crews bring vinegar, bleach, and rushed checklists into
              multi-million-dollar homes. We bring stone-safe chemistry, dedicated
              in-house teams, and zero shortcuts.
            </p>
          </Reveal>

          <div className="mt-7 space-y-4">
            {EXPERIENCE_HIGHLIGHTS.map((item, index) => (
              <Reveal key={item.id} delayMs={index * 90}>
                <div className="rounded-xl border border-border bg-canvas p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald/40 hover:shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-ink">
                      {item.title}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-champagne-bg px-3 py-1 text-xs font-semibold text-ink">
                      <Sparkles className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                      <span>{item.detailTag}</span>
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delayMs={240} className="mt-8">
            <button
              type="button"
              onClick={onRequestQuote}
              className="btn-sheen group inline-flex items-center justify-center gap-2 rounded-full bg-emerald px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-hover hover:shadow-md cursor-pointer sm:text-base"
            >
              <span>Lock In Your Monthly Plan</span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
