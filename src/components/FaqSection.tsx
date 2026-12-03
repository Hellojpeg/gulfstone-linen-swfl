import { useState, type JSX } from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import { BRAND_INFO, FAQ_ITEMS } from '../data/cleaningData';
import { Reveal } from './Reveal';

export function FaqSection(): JSX.Element {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      data-testid="faq-section"
      className="bg-canvas py-16 sm:py-20 lg:py-24"
    >
      <div className="grid w-full grid-cols-1 gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:items-start lg:gap-12 lg:px-12 xl:gap-16 xl:px-16 2xl:px-24">
        <Reveal className="lg:sticky lg:top-24 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-accent uppercase">
              Straight Answers · Zero Fluff
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl xl:text-5xl">
              Questions Homeowners Ask Before Switching
            </h2>
          </div>

          <div className="mt-8 flex flex-col items-start gap-4 rounded-2xl border border-border bg-champagne-bg/65 p-6 shadow-xs sm:p-7">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald text-white">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-gold-accent uppercase">
                {BRAND_INFO.guaranteeLabel}
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
                If We Miss A Spot, We Come Back Free. Period.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                You shouldn&apos;t pay for &ldquo;mostly clean.&rdquo; Spot anything
                short of 5-star within 48 hours of your visit, tell our concierge,
                and your Lead Steward returns to fix it at $0 cost.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={100} className="lg:col-span-7">
          <div className="divide-y divide-border rounded-2xl border border-border bg-surface shadow-xs">
            {FAQ_ITEMS.map((item) => {
              const isExpanded = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              return (
                <div key={item.id} className="px-5 py-4 sm:px-7 sm:py-5">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="flex w-full items-center justify-between gap-4 text-left text-base font-semibold text-ink transition-colors hover:text-emerald cursor-pointer sm:text-lg"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-ink-muted transition-transform duration-300 ${
                          isExpanded ? 'rotate-180 text-emerald' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {isExpanded && (
                    <div
                      id={panelId}
                      className="animate-panel-in mt-3 pr-6 text-sm leading-relaxed text-ink-muted sm:text-base"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
