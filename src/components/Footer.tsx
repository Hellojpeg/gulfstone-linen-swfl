import type { JSX } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { BRAND_INFO } from '../data/cleaningData';

export function Footer(): JSX.Element {
  return (
    <footer
      data-testid="site-footer"
      className="border-t border-white/10 bg-ink text-surface"
    >
      <div className="w-full px-4 py-14 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-semibold text-canvas">
              {BRAND_INFO.name}
            </p>
            <p className="mt-1 text-xs font-semibold tracking-[0.18em] text-gold-light uppercase">
              {BRAND_INFO.descriptor}
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#E5E0D5]">
              Flat-rate monthly residential cleaning for Southwest Florida
              homeowners who value their time and protect their finishes.
            </p>
            <p className="mt-4 text-xs font-medium tracking-wide text-gold-light">
              {BRAND_INFO.serviceFootprint}
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-[0.18em] text-gold-light uppercase">
              Navigation
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E5E0D5]">
              <li>
                <a href="#tiers" className="transition-colors hover:text-canvas">
                  Monthly Plans
                </a>
              </li>
              <li>
                <a href="#experience" className="transition-colors hover:text-canvas">
                  Coastal Care
                </a>
              </li>
              <li>
                <a href="#standards" className="transition-colors hover:text-canvas">
                  Our Standards
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-canvas">
                  Guarantee &amp; FAQ
                </a>
              </li>
              <li>
                <a href="#booking" className="transition-colors hover:text-canvas">
                  Request Quote
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold tracking-[0.18em] text-gold-light uppercase">
              Concierge Desk
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#E5E0D5]">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
                <a
                  href={BRAND_INFO.phoneHref}
                  className="transition-colors hover:text-canvas"
                >
                  {BRAND_INFO.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
                <a
                  href={`mailto:${BRAND_INFO.email}`}
                  className="break-all transition-colors hover:text-canvas"
                >
                  {BRAND_INFO.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
                <span>{BRAND_INFO.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
                <span>{BRAND_INFO.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#E5E0D5]/80 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {BRAND_INFO.name}. All rights reserved.
          </p>
          <p>
            {BRAND_INFO.insuranceLabel} · {BRAND_INFO.guaranteeLabel}
          </p>
        </div>
      </div>
    </footer>
  );
}
