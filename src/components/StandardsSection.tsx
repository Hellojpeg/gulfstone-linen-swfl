import type { JSX } from 'react';
import { ArrowRight, PlaneLanding } from 'lucide-react';
import { PROCESS_STEPS } from '../data/cleaningData';
import { Reveal } from './Reveal';

interface StandardsSectionProps {
  onRequestQuote: () => void;
}

export function StandardsSection({
  onRequestQuote,
}: StandardsSectionProps): JSX.Element {
  return (
    <section
      id="standards"
      data-testid="standards-section"
      className="bg-ink py-16 text-surface sm:py-20 lg:py-24"
    >
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <Reveal className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-gold-light uppercase">
            How It Works · 3 Simple Steps
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-canvas sm:text-4xl xl:text-5xl">
            From Free Walkthrough To Total Autopilot In 48 Hours.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#E5E0D5]">
            Whether you live in Naples year-round or split seasons between up
            north and Marco Island, you never have to manage a cleaner again.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 xl:gap-8">
          {PROCESS_STEPS.map((step, index) => (
            <Reveal key={step.stepNumber} delayMs={index * 100} className="flex">
              <div className="flex w-full flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.04] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold-light/45 hover:bg-white/[0.07] sm:p-8">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-display text-3xl font-semibold text-gold-light">
                      {step.stepNumber}
                    </span>
                    <span className="rounded-full border border-gold-light/35 px-3 py-1 text-xs font-semibold text-gold-light">
                      {step.highlight}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-canvas">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#E5E0D5]">
                    {step.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delayMs={160}>
          <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-2xl border border-gold-light/30 bg-white/[0.06] p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="flex max-w-3xl items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-light/15 text-gold-light">
                <PlaneLanding className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-canvas sm:text-2xl">
                  Heading North? Put Your Home On Standby.
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#E5E0D5]">
                  Pause or switch to absentee check-ins with 7 days&apos; notice—zero
                  penalties. Text us your flight into RSW and walk into fresh
                  linens and a spotless lanai.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onRequestQuote}
              className="btn-sheen group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gold-light px-7 py-3.5 text-sm font-semibold text-ink shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ecd5ab] cursor-pointer sm:text-base"
            >
              <span>Claim Free Walkthrough</span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
