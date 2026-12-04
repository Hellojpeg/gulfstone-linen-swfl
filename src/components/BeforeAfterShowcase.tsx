import { useRef, useState, type JSX, type PointerEvent } from 'react';
import { MoveHorizontal, Sparkles } from 'lucide-react';
import { Reveal } from './Reveal';

interface ComparisonScene {
  id: string;
  label: string;
  imageUrl: string;
  beforeCaption: string;
  afterCaption: string;
  metricBadge: string;
}

const SCENES: ComparisonScene[] = [
  {
    id: 'lanai',
    label: 'Golden-Hour Pool Lanai',
    imageUrl: '/images/showcase-coastal-lanai.jpg',
    beforeCaption: 'Before · Salt-Hazed Sliders & Coastal Humidity Film',
    afterCaption: 'After · Gulfstone Crystal-Clear Finish',
    metricBadge: 'Distilled-Water Salt Extraction + Stone Seal',
  },
  {
    id: 'great-room',
    label: 'Naples Waterfront Great Room',
    imageUrl: '/images/hero-swfl-estate.jpg',
    beforeCaption: 'Before · Dull Limestone & Fine Gulf Dust',
    afterCaption: 'After · Satin-Buffed Stone & 5-Star Reset',
    metricBadge: 'pH-Neutral Limestone Conditioning + HEPA Reset',
  },
];

export function BeforeAfterShowcase(): JSX.Element {
  const [sceneId, setSceneId] = useState<string>(SCENES[0].id);
  const [position, setPosition] = useState<number>(52);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);

  const activeScene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];

  function updatePositionFromClientX(clientX: number): void {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(8, Math.min(92, Math.round(rawPct))));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>): void {
    isDraggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updatePositionFromClientX(event.clientX);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>): void {
    if (!isDraggingRef.current) return;
    updatePositionFromClientX(event.clientX);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>): void {
    isDraggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  return (
    <section
      id="transformation"
      data-testid="before-after-section"
      aria-labelledby="before-after-heading"
      className="bg-surface py-16 sm:py-24"
    >
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.2em] text-gold-accent uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Drag To Compare · Visual Proof</span>
            </p>
            <h2
              id="before-after-heading"
              className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl xl:text-5xl"
            >
              See What Salt-Air Protection &amp; Stone Care Actually Look Like.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {SCENES.map((scene) => {
              const isActive = scene.id === activeScene.id;
              return (
                <button
                  key={scene.id}
                  type="button"
                  aria-pressed={isActive}
                  data-testid={`scene-btn-${scene.id}`}
                  onClick={() => setSceneId(scene.id)}
                  className={[
                    'rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm',
                    isActive
                      ? 'bg-emerald text-white shadow-sm'
                      : 'border border-border bg-canvas text-ink hover:border-emerald/50',
                  ].join(' ')}
                >
                  {scene.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal delayMs={80} className="mt-8">
          <div
            ref={containerRef}
            data-testid="before-after-stage"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative aspect-[16/9] max-h-[680px] w-full select-none overflow-hidden rounded-3xl border border-border bg-ink shadow-2xl touch-none cursor-ew-resize"
          >
            {/* AFTER Layer (Full crisp luxury photo) */}
            <div
              aria-hidden="true"
              style={{ backgroundImage: `url(${activeScene.imageUrl})` }}
              className="absolute inset-0 bg-cover bg-center"
            />

            {/* BEFORE Layer (Clipped to left of slider — realistic coastal salt-haze & dull film) */}
            <div
              aria-hidden="true"
              style={{
                width: `${position}%`,
              }}
              className="absolute inset-y-0 left-0 overflow-hidden"
            >
              <div
                style={{
                  backgroundImage: `url(${activeScene.imageUrl})`,
                  width: containerRef.current?.offsetWidth
                    ? `${containerRef.current.offsetWidth}px`
                    : '100vw',
                  filter: 'saturate(0.55) contrast(0.84) brightness(0.92) sepia(0.18)',
                }}
                className="h-full bg-cover bg-center"
              />
              {/* Subtle salt-spray & humidity haze veil */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#6d6558]/30 via-[#e8e3d9]/22 to-[#8f999d]/25 backdrop-blur-[0.6px]" />
            </div>

            {/* Corner Labels */}
            <div className="pointer-events-none absolute top-4 left-4 rounded-full border border-white/25 bg-[#0F2430]/80 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#E5E0D5] backdrop-blur-md sm:top-6 sm:left-6 sm:text-xs">
              {activeScene.beforeCaption}
            </div>
            <div className="pointer-events-none absolute top-4 right-4 rounded-full border border-gold-light/40 bg-emerald/90 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-white backdrop-blur-md sm:top-6 sm:right-6 sm:text-xs">
              {activeScene.afterCaption}
            </div>

            {/* Bottom Protocol Pill */}
            <div className="pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 rounded-full border border-white/25 bg-[#0F2430]/80 px-4 py-1.5 text-xs font-semibold text-gold-light backdrop-blur-md sm:inline-flex">
              {activeScene.metricBadge}
            </div>

            {/* Draggable Divider Line & Handle */}
            <div
              style={{ left: `${position}%` }}
              className="pointer-events-none absolute inset-y-0 -translate-x-1/2"
            >
              <div className="h-full w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.6)]" />
              <div className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-emerald text-white shadow-xl">
                <MoveHorizontal className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Accessible Keyboard Range Control */}
          <div className="mt-4 flex items-center justify-between gap-4">
            <span className="text-xs font-semibold text-ink-muted">Before</span>
            <input
              type="range"
              min={8}
              max={92}
              value={position}
              aria-label="Compare before and after cleaning finish"
              data-testid="before-after-range"
              onChange={(e) => setPosition(Number(e.target.value))}
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-border accent-emerald"
            />
            <span className="text-xs font-semibold text-emerald">After</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
