import type { JSX } from 'react';
import { CalendarCheck, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { TRUST_PILLARS } from '../data/cleaningData';
import type { TrustPillar } from '../types/cleaning';
import { Reveal } from './Reveal';

function renderPillarIcon(iconName: TrustPillar['iconName']): JSX.Element {
  const iconClass = 'h-5 w-5 text-emerald';
  switch (iconName) {
    case 'shield':
      return <ShieldCheck className={iconClass} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={iconClass} aria-hidden="true" />;
    case 'users':
      return <Users className={iconClass} aria-hidden="true" />;
    case 'calendar':
      return <CalendarCheck className={iconClass} aria-hidden="true" />;
  }
}

export function TrustBar(): JSX.Element {
  return (
    <section
      data-testid="trust-bar"
      aria-label="Coastal care standards"
      className="border-y border-border bg-surface-sand/70 py-10 sm:py-12"
    >
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {TRUST_PILLARS.map((pillar, index) => (
            <Reveal key={pillar.id} delayMs={index * 80} className="h-full">
              <div className="flex h-full items-start gap-3.5 rounded-xl border border-border/80 bg-surface p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-emerald/40 hover:shadow-md">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-champagne-bg">
                  {renderPillarIcon(pillar.iconName)}
                </div>
                <div className="min-w-0">
                  <h2 className="font-sans text-sm font-semibold leading-snug text-ink sm:text-base">
                    {pillar.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {pillar.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
