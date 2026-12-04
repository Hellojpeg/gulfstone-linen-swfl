export type TierId = 'coastal-breeze' | 'gulf-estate' | 'sanctuary-reserve';

export type ConsultationMethod = 'in-person' | 'video-call' | 'photo-quote';

export interface UploadedPhotoItem {
  id: string;
  name: string;
  sizeLabel: string;
}

export interface BrandInfo {
  name: string;
  descriptor: string;
  serviceFootprint: string;
  shortLocations: string;
  phone: string;
  phoneHref: string;
  email: string;
  address: string;
  hours: string;
  guaranteeLabel: string;
  insuranceLabel: string;
}

export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  aspectClass: string;
}

export interface ExperienceHighlight {
  id: string;
  title: string;
  description: string;
  detailTag: string;
}

export interface SubscriptionTier {
  id: TierId;
  name: string;
  badge: string;
  featured: boolean;
  monthlyPrice: number;
  formattedPrice: string;
  cadence: string;
  visitsPerMonth: string;
  homeScope: string;
  tagline: string;
  image: ImageAsset;
  includedHighlights: string[];
}

export interface ComparisonFeatureRow {
  id: string;
  feature: string;
  values: Record<TierId, string | boolean>;
}

export interface TrustPillar {
  id: string;
  title: string;
  description: string;
  iconName: 'shield' | 'sparkles' | 'users' | 'calendar';
}

export interface ProcessStep {
  stepNumber: string;
  title: string;
  description: string;
  highlight: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface BookingFormValues {
  tierId: TierId;
  consultationMethod: ConsultationMethod;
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

export interface PhotoScanResult {
  detectedSurfaces: string[];
  recommendedProtocol: string;
  recommendedTierId: TierId;
  recommendedTierName: string;
  estimatedMonthly: string;
  confidenceLabel: string;
}

export type BookingValidationErrors = Partial<Record<keyof BookingFormValues, string>>;

export interface BookingConfirmation {
  referenceId: string;
  submittedAt: string;
  values: BookingFormValues;
  tier: SubscriptionTier;
}
