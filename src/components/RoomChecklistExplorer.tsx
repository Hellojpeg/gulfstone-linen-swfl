import { useState, type JSX } from 'react';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { Reveal } from './Reveal';

interface RoomChecklist {
  id: string;
  label: string;
  headline: string;
  subcopy: string;
  items: string[];
}

const ROOM_CHECKLISTS: RoomChecklist[] = [
  {
    id: 'kitchen',
    label: 'Kitchen & Quartz',
    headline: 'Zero Grease. Zero Streaks. Showroom Quartz & Cabinetry.',
    subcopy:
      'Every countertop, Sub-Zero/Wolf front, and island waterfall detailed with pH-neutral stone-safe formulas.',
    items: [
      'Hand-buffed quartz, marble & quartzite islands (zero acidic sprays)',
      'Stainless steel & panel-ready appliance fronts polished streak-free',
      'Cabinetry fronts, brass pulls & hood vent degreased by hand',
      'Sink basin & brushed fixtures sanitized and dried to a mirror sheen',
      'Inside microwave, coffee bar & small-appliance reset',
      'Floors HEPA-vacuumed and damp-mopped with sealed-stone care',
    ],
  },
  {
    id: 'bath',
    label: 'Primary Bath & Marble',
    headline: 'Five-Star Resort Spa Reset — Every Single Visit.',
    subcopy:
      'Calacatta marble vanities, frameless glass enclosures, and freestanding tubs treated without harsh descalers.',
    items: [
      'Frameless shower glass cleared of hard-water haze & soap film',
      'Honed marble & travertine vanities sanitized with pH-neutral stone care',
      'Mirrors, sconces & champagne brass hardware buffed fingerprint-free',
      'Freestanding soaking tub scrubbed, rinsed & hand-dried',
      'Plush spa towels rolled or hotel-folded on travertine trays',
      'Baseboards, vents & tile grout lines detailed with microfiber',
    ],
  },
  {
    id: 'lanai',
    label: 'Lanai & Impact Glass',
    headline: 'Crystal-Clear Gulf Views & Sunset-Ready Outdoor Dining.',
    subcopy:
      'Southwest Florida salt spray and coastal sand erased from sliders, recessed tracks, and summer kitchens.',
    items: [
      'Interior & accessible exterior impact-glass sliders stripped of salt film',
      'Recessed pocketing door tracks vacuumed free of sand & coastal grit',
      'Outdoor stainless summer kitchen counters & grill hood wiped down',
      'Covered lanai dining tables, ceiling fans & wicker frames dusted',
      'Stone & paver threshold swept clean so sand stays outside',
      'Poolside glass railings & patio light fixtures spot-polished',
    ],
  },
  {
    id: 'suites',
    label: 'Suites & Great Room',
    headline: 'Walk In. Exhale. Resort-Crisp From Entry To Primary Suite.',
    subcopy:
      'Wide-plank oak, linen sectionals, and guest bedrooms finished to five-star hospitality standards.',
    items: [
      'Primary & guest beds stripped, rotated & crisp hotel-folded',
      'HEPA allergen vacuuming across rugs, upholstery & baseboards',
      'Wide-plank European oak & honed limestone damp-conditioned',
      'Plantation shutters, crown molding & ceiling fans hand-dusted',
      'Throw pillows, drapery folds & tabletop decor neatly staged',
      'Final 50-point Lead Steward white-glove inspection before lock-up',
    ],
  },
];

interface RoomChecklistExplorerProps {
  onRequestQuote: () => void;
}

export function RoomChecklistExplorer({
  onRequestQuote,
}: RoomChecklistExplorerProps): JSX.Element {
  const [activeRoomId, setActiveRoomId] = useState<string>(ROOM_CHECKLISTS[0].id);
  const activeRoom =
    ROOM_CHECKLISTS.find((room) => room.id === activeRoomId) ?? ROOM_CHECKLISTS[0];

  return (
    <section
      id="checklist"
      data-testid="room-checklist-section"
      aria-labelledby="checklist-heading"
      className="bg-canvas py-16 sm:py-24"
    >
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.2em] text-gold-accent uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Our 50-Point Coastal Inspection</span>
            </p>
            <h2
              id="checklist-heading"
              className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl xl:text-5xl"
            >
              See Exactly What Gets Detailed In Every Room.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Room checklist categories"
            className="flex flex-wrap gap-2"
          >
            {ROOM_CHECKLISTS.map((room) => {
              const isSelected = room.id === activeRoomId;
              return (
                <button
                  key={room.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-testid={`room-tab-${room.id}`}
                  onClick={() => setActiveRoomId(room.id)}
                  className={[
                    'rounded-full px-4 py-2.5 text-xs font-semibold transition-all duration-200 cursor-pointer sm:text-sm',
                    isSelected
                      ? 'bg-emerald text-white shadow-sm'
                      : 'border border-border bg-surface text-ink hover:border-emerald/50 hover:bg-surface-sand',
                  ].join(' ')}
                >
                  {room.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div
            key={activeRoom.id}
            role="tabpanel"
            className="animate-panel-in mt-8 rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-10"
          >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-4">
                <span className="inline-flex rounded-full bg-champagne-bg px-3 py-1 text-xs font-semibold text-ink">
                  {activeRoom.label}
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl">
                  {activeRoom.headline}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
                  {activeRoom.subcopy}
                </p>
                <button
                  type="button"
                  onClick={onRequestQuote}
                  className="btn-sheen group mt-6 inline-flex items-center gap-2 rounded-full bg-emerald px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-hover cursor-pointer"
                >
                  <span>Get This Standard In Your Home</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </button>
              </div>

              <div className="lg:col-span-8">
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {activeRoom.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 rounded-xl border border-border/80 bg-canvas p-4 text-sm leading-relaxed text-ink"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
