import type {
  BookingFormValues,
  BookingValidationErrors,
  TierId,
} from '../types/cleaning';

const VALID_TIER_IDS: readonly TierId[] = [
  'coastal-breeze',
  'gulf-estate',
  'sanctuary-reserve',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidTierId(value: string): value is TierId {
  return (VALID_TIER_IDS as readonly string[]).includes(value);
}

export function validateBookingForm(
  values: BookingFormValues
): BookingValidationErrors {
  const errors: BookingValidationErrors = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  const digitsCount = values.phone.replace(/\D/g, '').length;
  if (digitsCount === 0) {
    errors.phone = 'Please enter your phone number.';
  } else if (digitsCount < 10 || digitsCount > 15) {
    errors.phone = 'Please enter a valid 10-digit phone number.';
  }

  if (!values.serviceArea.trim()) {
    errors.serviceArea = 'Please select your Southwest Florida community.';
  }

  if (!values.homeSize.trim()) {
    errors.homeSize = 'Please select your approximate residence size.';
  }

  if (!isValidTierId(values.tierId)) {
    errors.tierId = 'Please select a monthly care plan.';
  }

  return errors;
}

export function generateReferenceId(values: BookingFormValues): string {
  const seed = [
    values.tierId,
    values.fullName.trim().toLowerCase(),
    values.email.trim().toLowerCase(),
    values.phone.replace(/\D/g, ''),
    values.serviceArea.trim().toLowerCase(),
    values.homeSize.trim().toLowerCase(),
    values.preferredDate.trim(),
  ].join('|');

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const normalized = (hash >>> 0).toString(36).toUpperCase().padStart(6, '0');
  const tierCode =
    values.tierId === 'coastal-breeze'
      ? 'CB'
      : values.tierId === 'gulf-estate'
        ? 'GE'
        : 'SR';

  return `GLF-${tierCode}${normalized.slice(0, 2)}-${normalized.slice(2, 6)}`;
}
