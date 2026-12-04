import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express, { type Request, type Response } from 'express';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const CHATS_FILE = path.join(DATA_DIR, 'chats.json');
const PORTAL_FILE = path.join(DATA_DIR, 'portal-state.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

interface StoredPhoto {
  originalName: string;
  storedName: string;
  sizeBytes: number;
  mimeType: string;
}

interface StoredBooking {
  referenceId: string;
  createdAt: string;
  tierId: string;
  consultationMethod: string;
  videoPlatform?: string;
  videoSlot?: string;
  fullName: string;
  email: string;
  phone: string;
  serviceArea: string;
  homeSize: string;
  preferredDate?: string;
  notes?: string;
  photos: StoredPhoto[];
}

interface StoredChat {
  id: string;
  createdAt: string;
  message: string;
  reply: string;
}

const ROUTE_AVAILABILITY = [
  { region: 'Naples & Bonita Springs', spotsLeft: 3, cadence: 'Weekly & Bi-Weekly' },
  { region: 'Marco Island', spotsLeft: 2, cadence: 'Weekly & Estate' },
  { region: 'Sanibel, Captiva & Estero', spotsLeft: 2, cadence: 'Bi-Weekly & Weekly' },
];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 10 },
});

function readJsonArray<T>(filePath: string): T[] {
  try {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeJsonArray<T>(filePath: string, items: T[]): void {
  fs.writeFileSync(filePath, JSON.stringify(items, null, 2), 'utf8');
}

function generateServerReferenceId(tierId: string, email: string): string {
  const code =
    tierId === 'coastal-breeze'
      ? 'CB'
      : tierId === 'sanctuary-reserve'
        ? 'SR'
        : 'GE';
  const seed = `${tierId}|${email}|${Date.now()}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const token = (hash >>> 0).toString(36).toUpperCase().padStart(6, '0');
  return `GLF-${code}${token.slice(0, 2)}-${token.slice(2, 6)}`;
}

function buildChatReply(message: string): { reply: string; suggestedMethod?: string } {
  const lower = message.toLowerCase();
  if (lower.includes('video') || lower.includes('facetime') || lower.includes('zoom') || lower.includes('call')) {
    return {
      reply:
        'Our 10-minute Live Video Walkthrough works on FaceTime, Zoom, Google Meet, or WhatsApp—ideal if you are traveling or short on time. Tap "Live Video Call" below to pick your platform.',
      suggestedMethod: 'video-call',
    };
  }
  if (lower.includes('photo') || lower.includes('picture') || lower.includes('upload') || lower.includes('image')) {
    return {
      reply:
        'Upload a few photos of your kitchen, primary bath, flooring, and lanai right in our quote tool—our Naples concierge sends back your flat monthly rate the same day.',
      suggestedMethod: 'photo-quote',
    };
  }
  if (lower.includes('price') || lower.includes('tier') || lower.includes('plan') || lower.includes('cost')) {
    return {
      reply:
        'Three flat-rate monthly plans: Coastal Breeze ($480/mo, bi-weekly), Gulf Estate ($890/mo, weekly — most popular), and Sanctuary Reserve ($1,650/mo, twice-weekly). $0 due today.',
      suggestedMethod: 'video-call',
    };
  }
  if (lower.includes('snowbird') || lower.includes('pause') || lower.includes('summer')) {
    return {
      reply:
        'Pause or step down to bi-weekly absentee check-ins anytime with 7 days\' notice—zero penalties. Text us your flight into RSW for a full pre-arrival reset.',
      suggestedMethod: 'video-call',
    };
  }
  return {
    reply:
      'Got it — our Naples concierge team has logged your note. Want the fastest quote? Hop on a 10-minute video call or upload a few room photos right now.',
    suggestedMethod: 'photo-quote',
  };
}

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: 'gulfstone-linen-api',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/availability', (_req: Request, res: Response) => {
  res.json({
    month: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    routes: ROUTE_AVAILABILITY,
  });
});

app.get('/api/bookings', (_req: Request, res: Response) => {
  const bookings = readJsonArray<StoredBooking>(BOOKINGS_FILE);
  res.json({ count: bookings.length, bookings });
});

app.post(
  '/api/bookings',
  upload.array('photos', 10),
  (req: Request, res: Response) => {
    const body = req.body as Record<string, string | undefined>;
    const fullName = (body.fullName ?? '').trim();
    const email = (body.email ?? '').trim();
    const phone = (body.phone ?? '').trim();
    const serviceArea = (body.serviceArea ?? '').trim();
    const homeSize = (body.homeSize ?? '').trim();
    const tierId = (body.tierId ?? 'gulf-estate').trim();
    const consultationMethod = (body.consultationMethod ?? 'in-person').trim();

    if (fullName.length < 2 || !email.includes('@') || phone.replace(/\D/g, '').length < 10 || !serviceArea || !homeSize) {
      res.status(400).json({
        ok: false,
        error: 'Missing or invalid required booking fields.',
      });
      return;
    }

    const uploadedFiles = (req.files as Express.Multer.File[] | undefined) ?? [];
    const photos: StoredPhoto[] = uploadedFiles.map((file) => ({
      originalName: file.originalname,
      storedName: file.filename,
      sizeBytes: file.size,
      mimeType: file.mimetype,
    }));

    const record: StoredBooking = {
      referenceId: generateServerReferenceId(tierId, email),
      createdAt: new Date().toISOString(),
      tierId,
      consultationMethod,
      videoPlatform: body.videoPlatform?.trim() || undefined,
      videoSlot: body.videoSlot?.trim() || undefined,
      fullName,
      email,
      phone,
      serviceArea,
      homeSize,
      preferredDate: body.preferredDate?.trim() || undefined,
      notes: body.notes?.trim() || undefined,
      photos,
    };

    const existing = readJsonArray<StoredBooking>(BOOKINGS_FILE);
    existing.unshift(record);
    writeJsonArray(BOOKINGS_FILE, existing);

    res.status(201).json({ ok: true, booking: record });
  }
);

app.post('/api/chat', (req: Request, res: Response) => {
  const body = req.body as { message?: string };
  const message = (body.message ?? '').trim();
  if (!message) {
    res.status(400).json({ ok: false, error: 'Message is required.' });
    return;
  }

  const { reply, suggestedMethod } = buildChatReply(message);
  const entry: StoredChat = {
    id: `chat-${Date.now()}`,
    createdAt: new Date().toISOString(),
    message,
    reply,
  };

  const chats = readJsonArray<StoredChat>(CHATS_FILE);
  chats.unshift(entry);
  writeJsonArray(CHATS_FILE, chats);

  res.status(201).json({ ok: true, reply, suggestedMethod, id: entry.id });
});

app.post(
  '/api/analyze-photos',
  upload.array('photos', 10),
  (req: Request, res: Response) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const fileNames = files.map((f) => f.originalname.toLowerCase()).join(' ');
    const photoCount = Math.max(files.length, 1);

    const detectedSurfaces: string[] = [
      'Honed Limestone & Natural Stone Flooring',
      'Impact-Rated Sliding Glass & Pocket Tracks',
    ];
    if (fileNames.includes('kitchen') || fileNames.includes('island') || photoCount >= 2) {
      detectedSurfaces.push('Quartz / Marble Waterfall Island & Brushed Brass');
    }
    if (fileNames.includes('lanai') || fileNames.includes('pool') || fileNames.includes('patio') || photoCount >= 3) {
      detectedSurfaces.push('Covered Pool Lanai & Stainless Summer Kitchen');
    }
    if (fileNames.includes('bath') || fileNames.includes('tub') || detectedSurfaces.length < 3) {
      detectedSurfaces.push('Primary Marble Vanity & Frameless Shower Glass');
    }

    const recommendedTierId =
      photoCount >= 4 ? 'sanctuary-reserve' : photoCount >= 2 ? 'gulf-estate' : 'coastal-breeze';
    const tierMeta =
      recommendedTierId === 'sanctuary-reserve'
        ? { name: 'Sanctuary Reserve', price: '$1,650/mo' }
        : recommendedTierId === 'gulf-estate'
          ? { name: 'Gulf Estate', price: '$890/mo' }
          : { name: 'Coastal Breeze', price: '$480/mo' };

    res.json({
      ok: true,
      analysis: {
        detectedSurfaces,
        recommendedProtocol:
          'Zero-acid pH-neutral mineral stone conditioning, distilled-water impact-glass salt extraction, and microfiber brass buffing.',
        recommendedTierId,
        recommendedTierName: tierMeta.name,
        estimatedMonthly: tierMeta.price,
        confidenceLabel: `Analyzed ${photoCount} ${photoCount === 1 ? 'room photo' : 'room photos'} · Coastal Finish Blueprint Ready`,
      },
    });
  }
);

interface PortalState {
  snowbirdStandby: boolean;
  rswArrivalDate: string | null;
  hostingRefreshRequested: boolean;
  updatedAt: string;
}

const DEFAULT_PORTAL_STATE: PortalState = {
  snowbirdStandby: false,
  rswArrivalDate: null,
  hostingRefreshRequested: false,
  updatedAt: new Date().toISOString(),
};

function readPortalState(): PortalState {
  try {
    if (!fs.existsSync(PORTAL_FILE)) return DEFAULT_PORTAL_STATE;
    return { ...DEFAULT_PORTAL_STATE, ...(JSON.parse(fs.readFileSync(PORTAL_FILE, 'utf8')) as Partial<PortalState>) };
  } catch {
    return DEFAULT_PORTAL_STATE;
  }
}

app.get('/api/portal', (_req: Request, res: Response) => {
  res.json({ ok: true, state: readPortalState() });
});

app.post('/api/portal', (req: Request, res: Response) => {
  const current = readPortalState();
  const patch = req.body as Partial<PortalState>;
  const next: PortalState = {
    snowbirdStandby:
      typeof patch.snowbirdStandby === 'boolean'
        ? patch.snowbirdStandby
        : current.snowbirdStandby,
    rswArrivalDate:
      patch.rswArrivalDate !== undefined ? patch.rswArrivalDate : current.rswArrivalDate,
    hostingRefreshRequested:
      typeof patch.hostingRefreshRequested === 'boolean'
        ? patch.hostingRefreshRequested
        : current.hostingRefreshRequested,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(PORTAL_FILE, JSON.stringify(next, null, 2), 'utf8');
  res.json({ ok: true, state: next });
});

// Serve built production frontend when dist/ exists
const distDir = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^\/(?!api\/).*/, (_req: Request, res: Response) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Gulfstone & Linen API listening on http://localhost:${PORT}`);
});
