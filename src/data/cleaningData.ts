import type {
  BrandInfo,
  ComparisonFeatureRow,
  ExperienceHighlight,
  FaqItem,
  ImageAsset,
  ProcessStep,
  SubscriptionTier,
  TrustPillar,
} from '../types/cleaning';

export const BRAND_INFO: BrandInfo = {
  name: 'Gulfstone & Linen',
  descriptor: 'Five-Star Home Care · Zero Effort',
  serviceFootprint: 'Naples · Bonita Springs · Estero · Marco Island · Fort Myers · Sanibel & Captiva',
  shortLocations: 'Naples · Marco Island · Sanibel',
  phone: '(239) 555-0184',
  phoneHref: 'tel:+12395550184',
  email: 'concierge@gulfstoneandlinen.example',
  address: '742 5th Ave S, Suite 210, Naples, FL 34102',
  hours: 'Mon–Sat · 7:30 AM – 6:00 PM EST',
  guaranteeLabel: '48-Hr "Spotless Or Free" Guarantee',
  insuranceLabel: '$2M Bonded & Insured',
};

export const HERO_IMAGE: ImageAsset = {
  src: '/images/hero-swfl-estate.jpg',
  alt: 'Sun-drenched Naples luxury waterfront great room with honed limestone floors, crisp linen seating, and floor-to-ceiling sliding glass opening onto a resort pool lanai',
  width: 1600,
  height: 900,
  aspectClass: 'aspect-[16/9]',
};

export const SHOWCASE_IMAGE: ImageAsset = {
  src: '/images/showcase-coastal-lanai.jpg',
  alt: 'Spotless Southwest Florida indoor-outdoor covered lanai and stainless summer kitchen overlooking a waterfront pool at golden hour',
  width: 1350,
  height: 900,
  aspectClass: 'aspect-[3/2]',
};

export const SUBSCRIPTION_TIERS: SubscriptionTier[] = [
  {
    id: 'coastal-breeze',
    name: 'Coastal Breeze',
    badge: 'Lock-And-Leave',
    featured: false,
    monthlyPrice: 480,
    formattedPrice: '$480',
    cadence: 'Bi-Weekly (2 visits / mo)',
    visitsPerMonth: '2 scheduled visits monthly',
    homeScope: 'Condos & residences up to 2,200 sq ft',
    tagline: 'Never spend another Southwest Florida weekend scrubbing floors or wiping salt dust. Built for condos and residences up to 2,200 sq ft.',
    image: {
      src: '/images/tier-coastal-breeze.jpg',
      alt: 'Bright Southwest Florida coastal condo kitchen and dining nook with white quartz waterfall island and sunlit palm views',
      width: 1200,
      height: 900,
      aspectClass: 'aspect-[4/3]',
    },
    includedHighlights: [
      'Full kitchen & bath reset — sanitized to hotel grade',
      'pH-neutral marble & stone care (zero etching, ever)',
      'Streak-free interior glass & mirror polish',
      'Hospital-grade HEPA allergen vacuuming',
      'Primary suite fresh linen staging',
      'Gulf salt-film & humidity dust removal',
    ],
  },
  {
    id: 'gulf-estate',
    name: 'Gulf Estate',
    badge: 'Best Value · Most Popular',
    featured: true,
    monthlyPrice: 890,
    formattedPrice: '$890',
    cadence: 'Weekly (4 visits / mo)',
    visitsPerMonth: '4 scheduled visits monthly',
    homeScope: 'Coastal homes 2,200 – 4,200 sq ft',
    tagline: 'The "never think about cleaning again" plan. Same vetted 2-person crew every week—so your home stays 5-star guest-ready 365 days a year.',
    image: {
      src: '/images/tier-gulf-estate.jpg',
      alt: 'Immaculate Southwest Florida primary bathroom sanctuary with honed marble double vanity, brushed brass fixtures, and soaking tub',
      width: 1200,
      height: 900,
      aspectClass: 'aspect-[4/3]',
    },
    includedHighlights: [
      'Everything in Coastal Breeze, doubled in frequency',
      'Same vetted 2-person crew every single week',
      'Lanai glass & stainless summer kitchen detailing',
      'Honed marble, travertine & hardwood conditioning',
      'Up to 3 guest suites rotated & hotel-folded',
      'Cabinetry fronts & luxury appliance detailing',
    ],
  },
  {
    id: 'sanctuary-reserve',
    name: 'Sanctuary Reserve',
    badge: 'All-Inclusive Estate',
    featured: false,
    monthlyPrice: 1650,
    formattedPrice: '$1,650',
    cadence: 'Twice-Weekly (8 visits / mo)',
    visitsPerMonth: '8 scheduled visits monthly',
    homeScope: 'Waterfront estates 4,200+ sq ft',
    tagline: 'Your private estate on total autopilot. Twice-weekly white-glove care, pre-arrival staging before you fly in, and 24-hour priority refreshes before you host.',
    image: {
      src: '/images/tier-sanctuary-reserve.jpg',
      alt: 'Grand Marco Island waterfront living pavilion with white coffered ceilings, wide-plank European oak flooring, and Gulf water horizon views',
      width: 1200,
      height: 900,
      aspectClass: 'aspect-[4/3]',
    },
    includedHighlights: [
      'Everything in Gulf Estate — twice every week',
      'Priority 2-person estate team locked to your schedule',
      'Pre-arrival & post-departure seasonal staging',
      'Hurricane-track & outdoor lanai deep care',
      'Full estate linen wash, fold & steam press',
      '24-hr priority refresh before dinners & guests',
    ],
  },
];

export const COMPARISON_FEATURES: ComparisonFeatureRow[] = [
  {
    id: 'cadence',
    feature: 'Visit Cadence',
    values: {
      'coastal-breeze': 'Bi-Weekly (2 / mo)',
      'gulf-estate': 'Weekly (4 / mo)',
      'sanctuary-reserve': 'Twice-Weekly (8 / mo)',
    },
  },
  {
    id: 'home-size',
    feature: 'Recommended Home Size',
    values: {
      'coastal-breeze': 'Up to 2,200 sq ft',
      'gulf-estate': '2,200 – 4,200 sq ft',
      'sanctuary-reserve': '4,200+ sq ft Estates',
    },
  },
  {
    id: 'steward-team',
    feature: 'Dedicated In-House Steward Team',
    values: {
      'coastal-breeze': true,
      'gulf-estate': true,
      'sanctuary-reserve': true,
    },
  },
  {
    id: 'stone-care',
    feature: 'pH-Neutral Marble & Travertine Care',
    values: {
      'coastal-breeze': true,
      'gulf-estate': true,
      'sanctuary-reserve': true,
    },
  },
  {
    id: 'hepa',
    feature: 'HEPA Allergen Filtration',
    values: {
      'coastal-breeze': true,
      'gulf-estate': true,
      'sanctuary-reserve': true,
    },
  },
  {
    id: 'lanai-glass',
    feature: 'Lanai & Sliding Glass Detailing',
    values: {
      'coastal-breeze': 'Interior Tracks',
      'gulf-estate': 'Full Glass & Tracks',
      'sanctuary-reserve': 'Deep Track & Frame Care',
    },
  },
  {
    id: 'linen-rotation',
    feature: 'Bed Linen Rotation',
    values: {
      'coastal-breeze': 'Primary Suite',
      'gulf-estate': 'Up to 3 Suites',
      'sanctuary-reserve': 'Full Estate Suites',
    },
  },
  {
    id: 'summer-kitchen',
    feature: 'Outdoor Summer Kitchen Care',
    values: {
      'coastal-breeze': false,
      'gulf-estate': true,
      'sanctuary-reserve': true,
    },
  },
  {
    id: 'linen-press',
    feature: 'Estate Laundry & Steam Press',
    values: {
      'coastal-breeze': false,
      'gulf-estate': false,
      'sanctuary-reserve': true,
    },
  },
  {
    id: 'seasonal-staging',
    feature: 'Pre-Arrival Seasonal Staging & Priority Refresh',
    values: {
      'coastal-breeze': false,
      'gulf-estate': false,
      'sanctuary-reserve': true,
    },
  },
];

export const TRUST_PILLARS: TrustPillar[] = [
  {
    id: 'salt-air',
    title: 'Salt-Air & Humidity Shield',
    description: 'Gulf air dulls finishes fast. We strip salt film, pollen, and coastal haze before it clouds your glass and brass.',
    iconName: 'sparkles',
  },
  {
    id: 'stone-safe',
    title: 'Zero-Damage Stone Guarantee',
    description: 'One wrong cleaner can etch $40,000 marble. We use strictly pH-neutral, stone-safe formulas—zero bleach, zero acid.',
    iconName: 'shield',
  },
  {
    id: 'dedicated-stewards',
    title: 'Same Dedicated Crew. Zero Strangers.',
    description: 'Background-checked, $2M insured in-house professionals assigned to your home. Never random gig apps or revolving faces.',
    iconName: 'users',
  },
  {
    id: 'seasonal-ready',
    title: 'Snowbird Pause In One Text',
    description: 'Heading north? Pause or switch to absentee check-ins with 7 days\' notice—and land to a spotless home when you return.',
    iconName: 'calendar',
  },
];

export const EXPERIENCE_HIGHLIGHTS: ExperienceHighlight[] = [
  {
    id: 'natural-stone',
    title: 'Your Stone Costs Six Figures. We Treat It Like It.',
    detailTag: 'Stone-Safe Chemistry',
    description:
      'Honed limestone, Calacatta marble, and terrazzo cleaned exclusively with pH-neutral mineral formulas and soft microfiber—never harsh supermarket sprays.',
  },
  {
    id: 'lanai-glass',
    title: 'Glass So Clear You Forget It\'s There.',
    detailTag: 'Streak-Free Gulf Views',
    description:
      'We strip salt spray off impact sliders, vacuum sand out of recessed pocket tracks, and polish stainless summer kitchens so your lanai is always sunset-ready.',
  },
  {
    id: 'resort-linens',
    title: 'Walk In. Exhale. Done.',
    detailTag: '5-Star Resort Finish',
    description:
      'Hand-wiped lacquer millwork, gleaming brass hardware, and crisp hotel-fold linens—so every room feels like a five-star resort the second you open the door.',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    stepNumber: '01',
    title: 'Pick Your Pace',
    highlight: 'Takes 60 Seconds',
    description:
      'Choose bi-weekly, weekly, or twice-weekly care based on your square footage and how often you host. No long-term lock-ins.',
  },
  {
    stepNumber: '02',
    title: 'Walkthrough, Video Call, Or Photos',
    highlight: '$0 Due Upfront',
    description:
      'Meet in person, hop on a 10-minute FaceTime/Zoom tour from anywhere, or simply upload photos of your rooms for a same-day flat monthly quote.',
  },
  {
    stepNumber: '03',
    title: 'Home On Autopilot',
    highlight: 'Same Crew. Same Window.',
    description:
      'Your dedicated two-person crew shows up like clockwork. Going north? Pause in one text and trigger a full reset before you fly back.',
  },
];

export const SWFL_COMMUNITIES: string[] = [
  'Naples',
  'Bonita Springs',
  'Estero',
  'Marco Island',
  'Fort Myers',
  'Sanibel / Captiva',
  'Other Collier / Lee County',
];

export const HOME_SIZE_OPTIONS: string[] = [
  'Under 2,200 sq ft',
  '2,200 – 4,200 sq ft',
  '4,200 – 6,500+ sq ft',
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-seasonal',
    question: 'What if I leave for the summer? Am I stuck paying for cleanings I don\'t need?',
    answer:
      'Never. Most of our Naples, Marco Island, and Sanibel clients split their year seasonally. Give us 7 days\' notice to pause or step down to bi-weekly absentee check-ins—zero penalty—then text us your arrival date for a full pre-arrival reset.',
  },
  {
    id: 'faq-surfaces',
    question: 'Will your products ever etch my marble, travertine, or wide-plank oak?',
    answer:
      'Zero chance. Vinegar, ammonia, bleach, and acidic descalers are banned from our kits. Your crew brings strictly pH-neutral mineral stone cleaners, distilled-water glass solutions, and damp-controlled hardwood conditioners.',
  },
  {
    id: 'faq-stewards',
    question: 'Am I getting random strangers every week, or the same crew?',
    answer:
      'Same dedicated 2-person crew every visit—trained on your exact home profile. Every steward is background-checked, covered by $2M liability and fidelity bonding, and trained on HOA gate, lockbox, and alarm protocols.',
  },
  {
    id: 'faq-guarantee',
    question: 'What happens if I\'m not 100% blown away after a visit?',
    answer:
      'You\'re covered by our 48-Hour "Spotless Or We Return Free" Guarantee. Flag anything we missed within 48 hours and your Lead Steward comes back and makes it right at $0 cost. No hoops, no excuses.',
  },
  {
    id: 'faq-first-visit',
    question: 'Do I have to be home every time you clean?',
    answer:
      'Only for your free 20-minute walkthrough so we get every detail right from day one. After that, 80%+ of our clients give us gate or smart-lock access and simply walk home to a 5-star house.',
  },
];
