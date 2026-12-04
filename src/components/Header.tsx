import { useState, type JSX } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND_INFO } from '../data/cleaningData';

const NAV_LINKS = [
  { href: '#tiers', label: 'Monthly Plans' },
  { href: '#transformation', label: 'Before & After' },
  { href: '#portal', label: 'Owner Portal' },
  { href: '#faq', label: 'FAQ' },
] as const;

export function Header(): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <header
      data-testid="site-header"
      className="sticky top-0 z-50 border-b border-border/80 bg-canvas/95 backdrop-blur-md"
    >
      <div className="flex w-full items-center justify-between gap-4 px-4 py-3.5 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <a
          href="#hero"
          onClick={handleLinkClick}
          className="group flex min-w-0 flex-col leading-tight focus-visible:outline-2 focus-visible:outline-emerald"
        >
          <span className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            {BRAND_INFO.name}
          </span>
          <span className="text-[11px] font-semibold tracking-[0.18em] text-gold-accent uppercase">
            Southwest Florida
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink-muted transition-colors hover:text-ink"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#booking"
            className="btn-sheen inline-flex items-center justify-center rounded-full bg-emerald px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-hover hover:shadow-md"
          >
            Get Free Quote
          </a>
        </nav>

        <button
          type="button"
          data-testid="mobile-menu-toggle"
          aria-expanded={isOpen}
          aria-controls="mobile-nav"
          aria-label="Toggle navigation menu"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors hover:bg-surface-sand md:hidden"
        >
          {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {isOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-border bg-canvas px-4 pb-5 pt-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                className="rounded-lg px-3 py-2.5 text-base font-medium text-ink transition-colors hover:bg-surface-sand"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#booking"
              onClick={handleLinkClick}
              className="mt-2 inline-flex items-center justify-center rounded-full bg-emerald px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-hover"
            >
              Request Quote
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
