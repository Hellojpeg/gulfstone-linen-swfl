import type { JSX } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';

interface RouteSlot {
  region: string;
  spotsLeft: number;
  cadence: string;
}

const DEFAULT_ROUTES: RouteSlot[] = [
  { region: 'Naples & Bonita Springs', spotsLeft: 3, cadence: 'Weekly & Bi-Weekly' },
  { region: 'Marco Island', spotsLeft: 2, cadence: 'Weekly & Estate' },
  { region: 'Sanibel, Captiva & Estero', spotsLeft: 2, cadence: 'Bi-Weekly & Weekly' },
];

interface RouteAvailabilityBarProps {
  onReserveSpot: () => void;
}

export function RouteAvailabilityBar({
  onReserveSpot,
}: RouteAvailabilityBarProps): JSX.Element {
  return (
    <section
      data-testid="route-availability-bar"
      aria-label="Current monthly route availability"
      className="border-b border-white/10 bg-ink text-canvas"
    >
      <div className="flex w-full flex-col gap-4 px-4 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12 xl:px-16 2xl:px-24">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-light opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold-light" />
          </span>
          <p className="text-xs font-semibold tracking-[0.14em] text-gold-light uppercase">
            Live Monthly Route Capacity
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
          {DEFAULT_ROUTES.map((route) => (
            <div key={route.region} className="inline-flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-light" aria-hidden="true" />
              <span className="font-medium text-[#E5E0D5]">{route.region}:</span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-white">
                {route.spotsLeft} spots left
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onReserveSpot}
          className="group inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-gold-light transition-colors hover:text-white cursor-pointer sm:text-sm"
        >
          <span>Claim Open Slot</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
