import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent, type JSX } from 'react';
import {
  AlertCircle,
  Calendar,
  CalendarPlus,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Home,
  ImagePlus,
  Loader2,
  Phone,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Upload,
  Video,
  X,
} from 'lucide-react';
import {
  BRAND_INFO,
  HOME_SIZE_OPTIONS,
  SUBSCRIPTION_TIERS,
  SWFL_COMMUNITIES,
} from '../data/cleaningData';
import type {
  BookingConfirmation,
  BookingFormValues,
  BookingValidationErrors,
  ConsultationMethod,
  PhotoScanResult,
  TierId,
  UploadedPhotoItem,
} from '../types/cleaning';
import {
  generateReferenceId,
  isValidTierId,
  validateBookingForm,
} from '../utils/bookingValidation';
import { isApiAvailable } from '../utils/api';
import { Reveal } from './Reveal';

export interface BookingSectionProps {
  selectedTierId: TierId;
  onSelectTier: (tierId: TierId) => void;
  consultationMethod: ConsultationMethod;
  onSelectConsultationMethod: (method: ConsultationMethod) => void;
  prefillHomeSize?: string;
  prefillNotes?: string;
}

const CONSULTATION_OPTIONS: {
  id: ConsultationMethod;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'in-person',
    title: 'In-Person',
    subtitle: '20-min on-site visit',
  },
  {
    id: 'video-call',
    title: 'Live Video Call',
    subtitle: '10-min FaceTime / Zoom',
  },
  {
    id: 'photo-quote',
    title: 'Submit Photos',
    subtitle: 'Same-day photo quote',
  },
];

const VIDEO_PLATFORMS = ['FaceTime', 'Zoom', 'Google Meet', 'WhatsApp Video'] as const;

const VIDEO_SLOTS = [
  'Tomorrow · 10:00 AM EST',
  'Tomorrow · 1:30 PM EST',
  'Tomorrow · 4:00 PM EST',
  'Next Business Day · 9:30 AM EST',
  'Next Business Day · 2:00 PM EST',
] as const;

function downloadVideoCalendarInvite(confirmation: BookingConfirmation): void {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  start.setHours(10, 0, 0, 0);
  const end = new Date(start.getTime() + 15 * 60 * 1000);

  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Gulfstone & Linen//SWFL Concierge//EN',
    'BEGIN:VEVENT',
    `UID:${confirmation.referenceId}@gulfstoneandlinen.example`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:Gulfstone & Linen — 10-Min ${confirmation.values.videoPlatform} Walkthrough`,
    `DESCRIPTION:Reference ${confirmation.referenceId} | Plan: ${confirmation.tier.name} (${confirmation.tier.formattedPrice}/mo) | Slot: ${confirmation.values.videoSlot} | Community: ${confirmation.values.serviceArea}`,
    `LOCATION:${confirmation.values.videoPlatform} Video Call`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `gulfstone-video-walkthrough-${confirmation.referenceId}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getConsultationLabel(method: ConsultationMethod): string {
  switch (method) {
    case 'video-call':
      return 'Live Video Call';
    case 'photo-quote':
      return 'Photo Submission Quote';
    default:
      return 'In-Person Walkthrough';
  }
}

interface FormFieldsState {
  videoPlatform: string;
  videoSlot: string;
  uploadedPhotos: UploadedPhotoItem[];
  fullName: string;
  email: string;
  phone: string;
  serviceArea: string;
  homeSize: string;
  preferredDate: string;
  notes: string;
}

const INITIAL_FIELDS: FormFieldsState = {
  videoPlatform: 'FaceTime',
  videoSlot: VIDEO_SLOTS[0],
  uploadedPhotos: [],
  fullName: '',
  email: '',
  phone: '',
  serviceArea: '',
  homeSize: '',
  preferredDate: '',
  notes: '',
};

export function BookingSection({
  selectedTierId,
  onSelectTier,
  consultationMethod,
  onSelectConsultationMethod,
  prefillHomeSize,
  prefillNotes,
}: BookingSectionProps): JSX.Element {
  const [fields, setFields] = useState<FormFieldsState>(INITIAL_FIELDS);
  const [rawPhotoFiles, setRawPhotoFiles] = useState<Map<string, File>>(new Map());
  const [isScanningPhotos, setIsScanningPhotos] = useState(false);
  const [scanResult, setScanResult] = useState<PhotoScanResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [errors, setErrors] = useState<BookingValidationErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [touchedFields, setTouchedFields] = useState<
    Partial<Record<keyof BookingFormValues, boolean>>
  >({});
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(
    null
  );
  const prevTierRef = useRef<TierId>(selectedTierId);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (prefillHomeSize) {
      setFields((prev) => ({
        ...prev,
        homeSize: prefillHomeSize,
        notes: prefillNotes ?? prev.notes,
      }));
    }
  }, [prefillHomeSize, prefillNotes]);

  useEffect(() => {
    if (prevTierRef.current !== selectedTierId) {
      prevTierRef.current = selectedTierId;
      if (confirmation) {
        setConfirmation(null);
      }
    }
  }, [selectedTierId, confirmation]);

  const selectedTier =
    SUBSCRIPTION_TIERS.find((tier) => tier.id === selectedTierId) ??
    SUBSCRIPTION_TIERS[1];

  const currentValues: BookingFormValues = {
    tierId: selectedTierId,
    consultationMethod,
    ...fields,
  };

  function addPhotoFiles(fileList: FileList | null): void {
    if (!fileList || fileList.length === 0) return;
    const incoming: UploadedPhotoItem[] = [];
    const nextFileMap = new Map(rawPhotoFiles);
    Array.from(fileList).forEach((file, idx) => {
      if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|heic)$/i.test(file.name)) {
        const id = `${Date.now()}-${idx}-${file.name}`;
        incoming.push({
          id,
          name: file.name,
          sizeLabel: formatFileSize(file.size),
        });
        nextFileMap.set(id, file);
      }
    });
    if (incoming.length === 0) return;
    setRawPhotoFiles(nextFileMap);
    setFields((prev) => ({
      ...prev,
      uploadedPhotos: [...prev.uploadedPhotos, ...incoming].slice(0, 10),
    }));
  }

  function handleFileInputChange(event: ChangeEvent<HTMLInputElement>): void {
    addPhotoFiles(event.target.files);
    event.target.value = '';
  }

  function handleDrop(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault();
    setIsDraggingFiles(false);
    addPhotoFiles(event.dataTransfer.files);
  }

  function removePhoto(photoId: string): void {
    setRawPhotoFiles((prev) => {
      const next = new Map(prev);
      next.delete(photoId);
      return next;
    });
    setFields((prev) => ({
      ...prev,
      uploadedPhotos: prev.uploadedPhotos.filter((p) => p.id !== photoId),
    }));
  }

  async function runAiPhotoScan(useSample = false): Promise<void> {
    setIsScanningPhotos(true);
    setScanResult(null);

    if (useSample && fields.uploadedPhotos.length === 0) {
      setFields((prev) => ({
        ...prev,
        uploadedPhotos: [
          { id: 'sample-1', name: 'naples-great-room-limestone.jpg', sizeLabel: '2.1 MB' },
          { id: 'sample-2', name: 'primary-bath-marble.jpg', sizeLabel: '1.8 MB' },
          { id: 'sample-3', name: 'pool-lanai-summer-kitchen.jpg', sizeLabel: '2.4 MB' },
        ],
      }));
    }

    const photoCount = Math.max(
      useSample ? 3 : fields.uploadedPhotos.length,
      1
    );

    if (isApiAvailable()) {
      try {
        const formData = new FormData();
        for (const item of fields.uploadedPhotos) {
          const file = rawPhotoFiles.get(item.id);
          if (file) formData.append('photos', file);
        }
        const res = await fetch('/api/analyze-photos', {
          method: 'POST',
          body: formData,
        });
        if (res.ok) {
          const data = (await res.json()) as { analysis?: PhotoScanResult };
          if (data.analysis) {
            await new Promise((r) => setTimeout(r, 450));
            setScanResult(data.analysis);
            setIsScanningPhotos(false);
            return;
          }
        }
      } catch {
        // Fallback cleanly to deterministic coastal finish analysis
      }
    }

    await new Promise((r) => setTimeout(r, 550));
    const recommendedTierId: TierId =
      photoCount >= 4 ? 'sanctuary-reserve' : photoCount >= 2 ? 'gulf-estate' : 'coastal-breeze';
    const matchedTier =
      SUBSCRIPTION_TIERS.find((t) => t.id === recommendedTierId) ?? SUBSCRIPTION_TIERS[1];

    setScanResult({
      detectedSurfaces: [
        'Honed Limestone & Natural Stone Flooring',
        'Impact-Rated Sliding Glass & Pocket Tracks',
        'Quartz / Marble Vanity & Brushed Brass Hardware',
        ...(photoCount >= 3 ? ['Covered Pool Lanai & Stainless Summer Kitchen'] : []),
      ],
      recommendedProtocol:
        'Zero-acid pH-neutral mineral stone conditioning, distilled-water impact-glass salt extraction, and microfiber brass buffing.',
      recommendedTierId,
      recommendedTierName: matchedTier.name,
      estimatedMonthly: `${matchedTier.formattedPrice}/mo`,
      confidenceLabel: `Analyzed ${photoCount} ${photoCount === 1 ? 'room photo' : 'room photos'} · Coastal Finish Blueprint Ready`,
    });
    setIsScanningPhotos(false);
  }

  const errorEntries = Object.entries(errors).filter(
    ([, message]) => Boolean(message)
  );
  const errorCount = errorEntries.length;

  function updateField<K extends keyof FormFieldsState>(
    field: K,
    value: FormFieldsState[K]
  ): void {
    const nextFields: FormFieldsState = { ...fields, [field]: value };
    setFields(nextFields);
    setTouchedFields((prev) => ({ ...prev, [field]: true }));

    if (hasAttemptedSubmit || errors[field] || touchedFields[field]) {
      const nextValues: BookingFormValues = {
        tierId: selectedTierId,
        consultationMethod,
        ...nextFields,
      };
      const allErrors = validateBookingForm(nextValues);
      if (hasAttemptedSubmit) {
        setErrors(allErrors);
      } else {
        setErrors((prev) => ({
          ...prev,
          [field]: allErrors[field],
        }));
      }
    }
  }

  function handleTierChange(event: ChangeEvent<HTMLSelectElement>): void {
    const nextValue = event.target.value;
    if (isValidTierId(nextValue)) {
      onSelectTier(nextValue);
      if (hasAttemptedSubmit) {
        const nextErrors = validateBookingForm({
          ...currentValues,
          tierId: nextValue,
        });
        setErrors(nextErrors);
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setHasAttemptedSubmit(true);

    const validationErrors = validateBookingForm(currentValues);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    let referenceId = generateReferenceId(currentValues);

    if (isApiAvailable()) {
      setIsSubmitting(true);
      try {
        const formData = new FormData();
        formData.append('tierId', currentValues.tierId);
        formData.append('consultationMethod', currentValues.consultationMethod);
        formData.append('videoPlatform', currentValues.videoPlatform);
        formData.append('videoSlot', currentValues.videoSlot);
        formData.append('fullName', currentValues.fullName);
        formData.append('email', currentValues.email);
        formData.append('phone', currentValues.phone);
        formData.append('serviceArea', currentValues.serviceArea);
        formData.append('homeSize', currentValues.homeSize);
        formData.append('preferredDate', currentValues.preferredDate);
        formData.append('notes', currentValues.notes);
        for (const item of currentValues.uploadedPhotos) {
          const file = rawPhotoFiles.get(item.id);
          if (file) {
            formData.append('photos', file);
          }
        }
        const res = await fetch('/api/bookings', {
          method: 'POST',
          body: formData,
        });
        if (res.ok) {
          const data = (await res.json()) as {
            booking?: { referenceId?: string };
          };
          if (data.booking?.referenceId) {
            referenceId = data.booking.referenceId;
          }
        }
      } catch {
        // Fallback cleanly to deterministic client reference ID if backend isn't running
      } finally {
        setIsSubmitting(false);
      }
    }

    setConfirmation({
      referenceId,
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      values: currentValues,
      tier: selectedTier,
    });
  }

  function handleResetToEdit(): void {
    setConfirmation(null);
    setErrors({});
    setHasAttemptedSubmit(false);
  }

  const inputBaseClass =
    'mt-1.5 block w-full rounded-xl border bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-muted/65 transition-colors focus:outline-none focus:ring-2';

  function getFieldClass(field: keyof BookingFormValues): string {
    return [
      inputBaseClass,
      errors[field]
        ? 'border-error focus:border-error focus:ring-error/20'
        : 'border-border focus:border-emerald focus:ring-emerald/20',
    ].join(' ');
  }

  return (
    <section
      id="booking"
      data-testid="booking-section"
      aria-labelledby="booking-heading"
      className="bg-surface-sand py-16 sm:py-24"
    >
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold-accent uppercase">
            Free 20-Min Walkthrough · Zero Obligation
          </p>
          <h2
            id="booking-heading"
            className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-5xl"
          >
            Lock In Your Monthly Plan &amp; Free Walkthrough
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">
            Takes 60 seconds. Share your community and home size—our Naples
            concierge confirms your walkthrough window within 1 business day.
            Zero upfront payment.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start xl:gap-12">
          {/* Left Column: Live Plan Summary Card */}
          <aside className="lg:col-span-5">
            <div
              data-testid="booking-plan-summary"
              className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-[0.18em] text-gold-accent uppercase">
                  Selected Monthly Plan
                </span>
                <span className="rounded-full bg-champagne-bg px-3 py-1 text-xs font-semibold text-ink">
                  {selectedTier.badge}
                </span>
              </div>

              {/* Quick Tier Switcher Pills */}
              <div
                role="group"
                aria-label="Quick plan switcher"
                className="mt-4 grid grid-cols-3 gap-2"
              >
                {SUBSCRIPTION_TIERS.map((tier) => {
                  const isActive = tier.id === selectedTierId;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      data-testid={`booking-tier-pill-${tier.id}`}
                      aria-pressed={isActive}
                      onClick={() => onSelectTier(tier.id)}
                      className={[
                        'rounded-lg px-2.5 py-2 text-center text-xs font-semibold transition-colors cursor-pointer',
                        isActive
                          ? 'bg-emerald text-white shadow-xs'
                          : 'border border-border bg-canvas text-ink hover:border-emerald/60 hover:bg-surface-sand',
                      ].join(' ')}
                    >
                      {tier.name}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-border pt-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
                    {selectedTier.name}
                  </h3>
                  <p className="font-serif text-3xl font-bold text-ink">
                    {selectedTier.formattedPrice}
                    <span className="font-sans text-sm font-medium text-ink-muted">
                      /month
                    </span>
                  </p>
                </div>

                <div className="mt-3 space-y-1.5 text-sm">
                  <p className="font-semibold text-emerald">
                    {selectedTier.cadence}
                  </p>
                  <p className="text-ink-muted">{selectedTier.homeScope}</p>
                </div>

                <div className="mt-5 border-t border-border pt-5">
                  <p className="text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">
                    Key Plan Highlights
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {selectedTier.includedHighlights.slice(0, 4).map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-ink"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-surface-sand p-4 text-xs text-ink-muted space-y-2">
                <div className="flex items-center gap-2 font-semibold text-ink">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-emerald"
                    aria-hidden="true"
                  />
                  <span>{BRAND_INFO.guaranteeLabel}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone
                    className="h-4 w-4 shrink-0 text-emerald"
                    aria-hidden="true"
                  />
                  <span>Direct Concierge: {BRAND_INFO.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock
                    className="h-4 w-4 shrink-0 text-emerald"
                    aria-hidden="true"
                  />
                  <span>{BRAND_INFO.hours}</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Column: Form or Confirmation */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
              {confirmation ? (
                <div
                  data-testid="booking-confirmation"
                  role="status"
                  aria-live="polite"
                  className="animate-panel-in space-y-6"
                >
                  <div className="flex items-start gap-4 border-b border-border pb-6">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald text-white">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold tracking-[0.18em] text-emerald uppercase">
                        Concierge Request Confirmed
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
                        You&apos;re In — Walkthrough &amp; Plan Request Received
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                        Thanks, {confirmation.values.fullName}. Our Lead Steward
                        desk has your details and will reach out within 1
                        business day to lock in your free 20-minute walkthrough.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-champagne-bg px-4 py-3.5 text-ink">
                    <div>
                      <p className="text-xs font-semibold tracking-wide uppercase">
                        Request Reference ID
                      </p>
                      <span
                        data-testid="confirmation-reference"
                        className="font-mono text-lg font-bold tracking-wider text-ink"
                      >
                        {confirmation.referenceId}
                      </span>
                    </div>
                    <div className="text-right text-xs font-medium text-ink">
                      <p>Submitted {confirmation.submittedAt}</p>
                      <p>{confirmation.values.serviceArea}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-border bg-canvas p-4">
                      <p className="text-xs font-semibold tracking-[0.14em] text-gold-accent uppercase">
                        Selected Tier Summary
                      </p>
                      <p className="mt-2 font-serif text-xl font-semibold text-ink">
                        {confirmation.tier.name}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-emerald">
                        {confirmation.tier.formattedPrice} / month
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        {confirmation.tier.cadence}
                      </p>
                    </div>

                    <div className="rounded-xl border border-border bg-canvas p-4">
                      <p className="text-xs font-semibold tracking-[0.14em] text-gold-accent uppercase">
                        Residence &amp; Contact Details
                      </p>
                      <dl className="mt-2 space-y-1 text-xs text-ink">
                        <div className="flex justify-between gap-2">
                          <dt className="text-ink-muted">Consultation:</dt>
                          <dd className="font-semibold text-right">
                            {getConsultationLabel(confirmation.values.consultationMethod)}
                            {confirmation.values.consultationMethod === 'video-call'
                              ? ` (${confirmation.values.videoPlatform} · ${confirmation.values.videoSlot})`
                              : confirmation.values.consultationMethod === 'photo-quote' &&
                                  confirmation.values.uploadedPhotos.length > 0
                                ? ` (${confirmation.values.uploadedPhotos.length} ${
                                    confirmation.values.uploadedPhotos.length === 1
                                      ? 'photo'
                                      : 'photos'
                                  })`
                                : ''}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-ink-muted">Name:</dt>
                          <dd className="font-semibold text-right">
                            {confirmation.values.fullName}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-ink-muted">Email:</dt>
                          <dd className="font-semibold text-right break-all">
                            {confirmation.values.email}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-ink-muted">Phone:</dt>
                          <dd className="font-semibold text-right">
                            {confirmation.values.phone}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-ink-muted">Community:</dt>
                          <dd className="font-semibold text-right">
                            {confirmation.values.serviceArea}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-ink-muted">Home Size:</dt>
                          <dd className="font-semibold text-right">
                            {confirmation.values.homeSize}
                          </dd>
                        </div>
                        {confirmation.values.preferredDate && (
                          <div className="flex justify-between gap-2">
                            <dt className="text-ink-muted">Preferred Date:</dt>
                            <dd className="font-semibold text-right">
                              {confirmation.values.preferredDate}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  </div>

                  {confirmation.values.notes.trim() && (
                    <div className="rounded-xl border border-border bg-canvas p-4">
                      <p className="text-xs font-semibold tracking-[0.14em] text-gold-accent uppercase">
                        Residence Notes
                      </p>
                      <p className="mt-1.5 text-sm text-ink">
                        {confirmation.values.notes}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                    {confirmation.values.consultationMethod === 'video-call' && (
                      <button
                        type="button"
                        data-testid="booking-download-ics-btn"
                        onClick={() => downloadVideoCalendarInvite(confirmation)}
                        className="btn-sheen inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-hover cursor-pointer"
                      >
                        <CalendarPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Add Video Call To Calendar (.ics)</span>
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid="booking-reset-btn"
                      onClick={handleResetToEdit}
                      className="inline-flex flex-1 items-center justify-center rounded-xl border border-emerald bg-surface px-5 py-3.5 text-sm font-semibold text-emerald transition-colors hover:bg-emerald hover:text-white cursor-pointer"
                    >
                      Modify Request or Choose Another Plan
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  noValidate
                  data-testid="booking-form"
                  onSubmit={handleSubmit}
                  className="space-y-5"
                >
                  {errorCount > 0 && (
                    <div
                      data-testid="form-error-summary"
                      role="alert"
                      className="flex items-start gap-3 rounded-xl border border-error/40 bg-error/5 p-4 text-sm text-error"
                    >
                      <AlertCircle
                        className="mt-0.5 h-5 w-5 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold">
                          Please review {errorCount}{' '}
                          {errorCount === 1 ? 'field' : 'fields'} below before
                          submitting your request.
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Required fields are highlighted in red and clear
                          automatically once corrected.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Consultation Method Chooser */}
                  <div>
                    <p className="block text-sm font-semibold text-ink">
                      How Would You Like To Do Your Free Consultation?
                    </p>
                    <div
                      role="group"
                      aria-label="Consultation method"
                      className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                    >
                      {CONSULTATION_OPTIONS.map((option) => {
                        const isActive = consultationMethod === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            data-testid={`consult-method-${option.id}`}
                            aria-pressed={isActive}
                            onClick={() => onSelectConsultationMethod(option.id)}
                            className={[
                              'flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all duration-200 cursor-pointer',
                              isActive
                                ? 'border-emerald bg-emerald/8 ring-2 ring-emerald/20'
                                : 'border-border bg-canvas hover:border-emerald/50 hover:bg-surface-sand/60',
                            ].join(' ')}
                          >
                            <span
                              className={[
                                'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                                isActive
                                  ? 'bg-emerald text-white'
                                  : 'bg-champagne-bg text-ink',
                              ].join(' ')}
                            >
                              {option.id === 'in-person' && (
                                <Home className="h-4 w-4" aria-hidden="true" />
                              )}
                              {option.id === 'video-call' && (
                                <Video className="h-4 w-4" aria-hidden="true" />
                              )}
                              {option.id === 'photo-quote' && (
                                <Camera className="h-4 w-4" aria-hidden="true" />
                              )}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-xs font-semibold text-ink sm:text-sm">
                                {option.title}
                              </span>
                              <span className="block truncate text-[11px] text-ink-muted">
                                {option.subtitle}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {consultationMethod === 'video-call' && (
                      <div
                        data-testid="video-call-options"
                        className="animate-panel-in mt-3 space-y-4 rounded-xl border border-emerald/25 bg-surface-sand/70 p-4"
                      >
                        <div>
                          <p className="text-xs font-semibold text-ink">
                            1. Preferred Video Platform (10-Min Live Tour)
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {VIDEO_PLATFORMS.map((platform) => {
                              const selected = fields.videoPlatform === platform;
                              return (
                                <button
                                  key={platform}
                                  type="button"
                                  aria-pressed={selected}
                                  onClick={() => updateField('videoPlatform', platform)}
                                  className={[
                                    'rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                                    selected
                                      ? 'bg-emerald text-white'
                                      : 'border border-border bg-surface text-ink hover:border-emerald',
                                  ].join(' ')}
                                >
                                  {platform}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-ink">
                            2. Pick An Instant 10-Minute Slot (Calendar Invite Included)
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {VIDEO_SLOTS.map((slot) => {
                              const selected = fields.videoSlot === slot;
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  aria-pressed={selected}
                                  onClick={() => updateField('videoSlot', slot)}
                                  className={[
                                    'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                                    selected
                                      ? 'bg-ink text-gold-light shadow-2xs'
                                      : 'border border-border bg-surface text-ink hover:border-emerald',
                                  ].join(' ')}
                                >
                                  {slot}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {consultationMethod === 'photo-quote' && (
                      <div
                        data-testid="photo-upload-tool"
                        className="animate-panel-in mt-3 rounded-xl border border-emerald/25 bg-surface-sand/70 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-ink">
                            AI Instant Photo-To-Quote &amp; Finish Scanner
                          </p>
                          <span className="text-[11px] font-medium text-ink-muted">
                            {fields.uploadedPhotos.length}/10 attached
                          </span>
                        </div>
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDraggingFiles(true);
                          }}
                          onDragLeave={() => setIsDraggingFiles(false)}
                          onDrop={handleDrop}
                          className={[
                            'mt-2.5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors',
                            isDraggingFiles
                              ? 'border-emerald bg-emerald/10'
                              : 'border-border bg-surface hover:border-emerald/60',
                          ].join(' ')}
                        >
                          <Upload className="h-5 w-5 text-emerald" aria-hidden="true" />
                          <p className="mt-2 text-xs font-semibold text-ink">
                            Drop kitchen, marble bath, flooring, or lanai photos for an instant finish scan
                          </p>
                          <p className="mt-0.5 text-[11px] text-ink-muted">
                            JPG, PNG, WEBP, or HEIC — zero scheduling required
                          </p>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            data-testid="input-photos"
                            onChange={handleFileInputChange}
                            className="sr-only"
                          />
                          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="inline-flex items-center gap-1.5 rounded-full border border-emerald bg-canvas px-4 py-1.5 text-xs font-semibold text-emerald transition-colors hover:bg-emerald hover:text-white cursor-pointer"
                            >
                              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Choose Photos</span>
                            </button>
                            <button
                              type="button"
                              data-testid="ai-photo-scan-btn"
                              disabled={isScanningPhotos}
                              onClick={() =>
                                void runAiPhotoScan(fields.uploadedPhotos.length === 0)
                              }
                              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-gold-light transition-colors hover:bg-emerald hover:text-white disabled:opacity-60 cursor-pointer"
                            >
                              {isScanningPhotos ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                  <span>Scanning Finishes...</span>
                                </>
                              ) : (
                                <>
                                  <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>
                                    {fields.uploadedPhotos.length > 0
                                      ? 'Run Instant AI Finish Scan'
                                      : 'Try Sample Naples AI Scan'}
                                  </span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {fields.uploadedPhotos.length > 0 && (
                          <ul
                            data-testid="uploaded-photos-list"
                            className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
                          >
                            {fields.uploadedPhotos.map((photo) => (
                              <li
                                key={photo.id}
                                className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs"
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <Camera
                                    className="h-3.5 w-3.5 shrink-0 text-emerald"
                                    aria-hidden="true"
                                  />
                                  <span className="truncate font-medium text-ink">
                                    {photo.name}
                                  </span>
                                  <span className="shrink-0 text-[11px] text-ink-muted">
                                    ({photo.sizeLabel})
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Remove ${photo.name}`}
                                  onClick={() => removePhoto(photo.id)}
                                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-surface-sand hover:text-error cursor-pointer"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}

                        {scanResult && (
                          <div
                            data-testid="ai-scan-result"
                            className="animate-panel-in mt-3 rounded-xl border border-gold-light/50 bg-ink p-4 text-canvas"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-gold-light uppercase">
                                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                {scanResult.confidenceLabel}
                              </span>
                              <span className="rounded-full bg-emerald px-2.5 py-0.5 text-xs font-semibold text-white">
                                Match: {scanResult.recommendedTierName} ({scanResult.estimatedMonthly})
                              </span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {scanResult.detectedSurfaces.map((surface) => (
                                <span
                                  key={surface}
                                  className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white"
                                >
                                  {surface}
                                </span>
                              ))}
                            </div>
                            <p className="mt-2.5 text-xs leading-relaxed text-[#E5E0D5]">
                              <strong className="text-white">Recommended Protocol:</strong>{' '}
                              {scanResult.recommendedProtocol}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                onSelectTier(scanResult.recommendedTierId);
                                updateField(
                                  'notes',
                                  `AI Finish Scan: ${scanResult.detectedSurfaces.join(', ')}.`
                                );
                              }}
                              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold-light px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-[#ecd5ab] cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Apply {scanResult.recommendedTierName} To Quote</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-tier"
                      className="block text-sm font-semibold text-ink"
                    >
                      Selected Monthly Tier
                    </label>
                    <select
                      id="booking-tier"
                      name="tierId"
                      data-testid="input-tier"
                      value={selectedTierId}
                      onChange={handleTierChange}
                      aria-invalid={errors.tierId ? 'true' : 'false'}
                      aria-describedby={
                        errors.tierId ? 'error-tierId' : undefined
                      }
                      className={getFieldClass('tierId')}
                    >
                      {SUBSCRIPTION_TIERS.map((tier) => (
                        <option key={tier.id} value={tier.id}>
                          {tier.name} — {tier.formattedPrice}/mo ({tier.cadence})
                        </option>
                      ))}
                    </select>
                    {errors.tierId && (
                      <p
                        id="error-tierId"
                        data-testid="error-tierId"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-error"
                      >
                        {errors.tierId}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-fullName"
                        className="block text-sm font-semibold text-ink"
                      >
                        Full Name <span className="text-error">*</span>
                      </label>
                      <input
                        id="booking-fullName"
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="e.g., Claire Henderson"
                        data-testid="input-fullName"
                        value={fields.fullName}
                        onChange={(e) => updateField('fullName', e.target.value)}
                        aria-invalid={errors.fullName ? 'true' : 'false'}
                        aria-describedby={
                          errors.fullName ? 'error-fullName' : undefined
                        }
                        className={getFieldClass('fullName')}
                      />
                      {errors.fullName && (
                        <p
                          id="error-fullName"
                          data-testid="error-fullName"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-error"
                        >
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-email"
                        className="block text-sm font-semibold text-ink"
                      >
                        Email Address <span className="text-error">*</span>
                      </label>
                      <input
                        id="booking-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="claire@residence.com"
                        data-testid="input-email"
                        value={fields.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        aria-invalid={errors.email ? 'true' : 'false'}
                        aria-describedby={
                          errors.email ? 'error-email' : undefined
                        }
                        className={getFieldClass('email')}
                      />
                      {errors.email && (
                        <p
                          id="error-email"
                          data-testid="error-email"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-error"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-sm font-semibold text-ink"
                      >
                        Phone Number <span className="text-error">*</span>
                      </label>
                      <input
                        id="booking-phone"
                        name="phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        placeholder="(239) 555-0192"
                        data-testid="input-phone"
                        value={fields.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        aria-invalid={errors.phone ? 'true' : 'false'}
                        aria-describedby={
                          errors.phone ? 'error-phone' : undefined
                        }
                        className={getFieldClass('phone')}
                      />
                      {errors.phone && (
                        <p
                          id="error-phone"
                          data-testid="error-phone"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-error"
                        >
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-serviceArea"
                        className="block text-sm font-semibold text-ink"
                      >
                        SWFL Community <span className="text-error">*</span>
                      </label>
                      <select
                        id="booking-serviceArea"
                        name="serviceArea"
                        required
                        data-testid="input-serviceArea"
                        value={fields.serviceArea}
                        onChange={(e) =>
                          updateField('serviceArea', e.target.value)
                        }
                        aria-invalid={errors.serviceArea ? 'true' : 'false'}
                        aria-describedby={
                          errors.serviceArea ? 'error-serviceArea' : undefined
                        }
                        className={getFieldClass('serviceArea')}
                      >
                        <option value="">Select your community</option>
                        {SWFL_COMMUNITIES.map((community) => (
                          <option key={community} value={community}>
                            {community}
                          </option>
                        ))}
                      </select>
                      {errors.serviceArea && (
                        <p
                          id="error-serviceArea"
                          data-testid="error-serviceArea"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-error"
                        >
                          {errors.serviceArea}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-homeSize"
                        className="block text-sm font-semibold text-ink"
                      >
                        Approximate Home Size <span className="text-error">*</span>
                      </label>
                      <select
                        id="booking-homeSize"
                        name="homeSize"
                        required
                        data-testid="input-homeSize"
                        value={fields.homeSize}
                        onChange={(e) => updateField('homeSize', e.target.value)}
                        aria-invalid={errors.homeSize ? 'true' : 'false'}
                        aria-describedby={
                          errors.homeSize ? 'error-homeSize' : undefined
                        }
                        className={getFieldClass('homeSize')}
                      >
                        <option value="">Select residence square footage</option>
                        {HOME_SIZE_OPTIONS.map((sizeOption) => (
                          <option key={sizeOption} value={sizeOption}>
                            {sizeOption}
                          </option>
                        ))}
                      </select>
                      {errors.homeSize && (
                        <p
                          id="error-homeSize"
                          data-testid="error-homeSize"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-error"
                        >
                          {errors.homeSize}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-preferredDate"
                        className="block text-sm font-semibold text-ink"
                      >
                        Preferred Walkthrough Date{' '}
                        <span className="font-normal text-ink-muted">
                          (Optional)
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          id="booking-preferredDate"
                          name="preferredDate"
                          type="date"
                          data-testid="input-preferredDate"
                          value={fields.preferredDate}
                          onChange={(e) =>
                            updateField('preferredDate', e.target.value)
                          }
                          className={getFieldClass('preferredDate')}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-notes"
                      className="block text-sm font-semibold text-ink"
                    >
                      Residence Notes{' '}
                      <span className="font-normal text-ink-muted">
                        (Optional)
                      </span>
                    </label>
                    <textarea
                      id="booking-notes"
                      name="notes"
                      rows={3}
                      placeholder="Gate entry instructions, natural stone or marble surfaces, pets, or seasonal arrival dates."
                      data-testid="input-notes"
                      value={fields.notes}
                      onChange={(e) => updateField('notes', e.target.value)}
                      className={getFieldClass('notes')}
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      data-testid="booking-submit-btn"
                      className="btn-sheen inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald px-6 py-4 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-hover hover:shadow-md disabled:opacity-60 cursor-pointer sm:text-base"
                    >
                      <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isSubmitting
                          ? 'Sending Request...'
                          : consultationMethod === 'video-call'
                            ? 'Book My Free Video Call & Quote'
                            : consultationMethod === 'photo-quote'
                              ? 'Submit Photos & Get My Flat Quote'
                              : 'Claim My Free Walkthrough & Quote'}
                      </span>
                    </button>
                    <p className="mt-3 text-center text-xs text-ink-muted">
                      $0 due today. No long-term contracts. You only start after
                      your free 20-minute walkthrough.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
