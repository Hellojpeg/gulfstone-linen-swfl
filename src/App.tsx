import { useState, type JSX } from 'react';
import { BeforeAfterShowcase } from './components/BeforeAfterShowcase';
import { BookingSection } from './components/BookingSection';
import { ConciergeChat } from './components/ConciergeChat';
import { ExperienceShowcase } from './components/ExperienceShowcase';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import {
  HomeEstimatorSection,
  type EstimatorApplyPayload,
} from './components/HomeEstimatorSection';
import { PricingTiersSection } from './components/PricingTiersSection';
import { RoomChecklistExplorer } from './components/RoomChecklistExplorer';
import { RouteAvailabilityBar } from './components/RouteAvailabilityBar';
import { SanctuaryPortalSection } from './components/SanctuaryPortalSection';
import { StandardsSection } from './components/StandardsSection';
import { TrustBar } from './components/TrustBar';
import type { ConsultationMethod, TierId } from './types/cleaning';

function scrollToSection(sectionId: string): void {
  const target = document.getElementById(sectionId);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function App(): JSX.Element {
  const [selectedTierId, setSelectedTierId] = useState<TierId>('gulf-estate');
  const [consultationMethod, setConsultationMethod] =
    useState<ConsultationMethod>('in-person');
  const [prefillHomeSize, setPrefillHomeSize] = useState<string>('');
  const [prefillNotes, setPrefillNotes] = useState<string>('');

  function handleExploreTiers(): void {
    scrollToSection('tiers');
  }

  function handleRequestQuote(): void {
    scrollToSection('booking');
  }

  function handleStartConsultation(method: ConsultationMethod): void {
    setConsultationMethod(method);
    scrollToSection('booking');
  }

  function handleApplyEstimate(payload: EstimatorApplyPayload): void {
    setSelectedTierId(payload.tierId);
    setPrefillHomeSize(payload.homeSizeLabel);
    setPrefillNotes(payload.summaryNote);
    scrollToSection('booking');
  }

  function handleSelectTier(
    tierId: TierId,
    options?: { scrollToBooking?: boolean }
  ): void {
    setSelectedTierId(tierId);
    if (options?.scrollToBooking) {
      scrollToSection('booking');
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header />
      <main id="main-content" className="flex-1">
        <HeroSection
          onExploreTiers={handleExploreTiers}
          onRequestQuote={handleRequestQuote}
        />
        <RouteAvailabilityBar onReserveSpot={handleRequestQuote} />
        <TrustBar />
        <PricingTiersSection
          selectedTierId={selectedTierId}
          onSelectTier={handleSelectTier}
        />
        <HomeEstimatorSection onApplyEstimate={handleApplyEstimate} />
        <ExperienceShowcase onRequestQuote={handleRequestQuote} />
        <BeforeAfterShowcase />
        <RoomChecklistExplorer onRequestQuote={handleRequestQuote} />
        <SanctuaryPortalSection onRequestQuote={handleRequestQuote} />
        <StandardsSection onRequestQuote={handleRequestQuote} />
        <BookingSection
          selectedTierId={selectedTierId}
          onSelectTier={handleSelectTier}
          consultationMethod={consultationMethod}
          onSelectConsultationMethod={setConsultationMethod}
          prefillHomeSize={prefillHomeSize}
          prefillNotes={prefillNotes}
        />
        <FaqSection />
      </main>
      <Footer />
      <ConciergeChat onStartConsultation={handleStartConsultation} />
    </div>
  );
}

export default App;
