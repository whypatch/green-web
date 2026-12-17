import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import nodemailer from 'nodemailer';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OWNER_EMAIL = 'Patricklc2006@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REF_CODE_REGEX = /^GP-[A-Z0-9]{4,10}$/;
const QUOTE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const PHONE_REGEX = /^[0-9+()\-\s.]{7,32}$/;
const POSTAL_REGEX = /^[a-zA-Z0-9\s\-]{3,20}$/;

const ALLOWED_SERVICES = new Set([
  'attic-insulation',
  'attics-radiant',
  'radiant-barrier-knee-walls',
  'attic-vacuum-airseal-blowin',
  'crawl-space-insulation',
  'crawl-space-encapsulation',
  'airseal-weatherization',
  'walls-new-construction',
  'removal-mold-prevention',
  'junk-removal',
  'mold-prevention-plans',
]);

const ALLOWED_PROPERTY_TYPES = new Set([
  'single-family',
  'townhome-condo',
  'new-construction',
  'addition-remodel',
]);
const ALLOWED_DUKE_STATUS = new Set(['yes', 'no', 'unsure']);
const ALLOWED_TIMELINES = new Set(['urgent', 'standard', 'planning']);
const ALLOWED_BUDGETS = new Set(['custom-sq-ft', 'under-2.5k', '2.5k-6k', '6k-15k', '15k-plus']);
const ALLOWED_QUOTE_STATUSES = new Set(['new', 'reviewing', 'scheduled', 'quoted', 'archived']);

const SERVICE_LABELS: Record<string, string> = {
  'attic-insulation': 'Attic Insulation',
  'attics-radiant': 'Attic Insulation & Radiant Barrier',
  'radiant-barrier-knee-walls': 'Radiant Barrier Knee Walls',
  'attic-vacuum-airseal-blowin': 'Complete Attic Vacuum Removal, AirSeal & New Blown-In',
  'crawl-space-insulation': 'Crawl Space Insulation Installation',
  'crawl-space-encapsulation': 'Crawl Space Encapsulation & Vapor Barrier',
  'airseal-weatherization': 'AirSeal & Whole-Home Weatherization',
  'walls-new-construction': 'Wall & New Construction Insulation',
  'removal-mold-prevention': 'Insulation Removal, Debris & Mold Prevention',
  'junk-removal': 'Junk Removal Services',
  'mold-prevention-plans': 'Mold Prevention Plans',
};

const DATA_DIR = path.resolve(__dirname, 'data');
const SETTINGS_PATH = path.resolve(DATA_DIR, 'notification-settings.json');
const SITE_SETTINGS_PATH = path.resolve(DATA_DIR, 'site-settings.json');
const OWNER_AUTH_PATH = path.resolve(DATA_DIR, 'owner-auth.json');
const QUOTES_PATH = path.resolve(DATA_DIR, 'quotes.json');

const DEFAULT_FACEBOOK_URL =
  'https://www.facebook.com/search/pages/?q=Green%20Planet%20Insulation%20LLC';
const ALLOWED_FACEBOOK_HOSTS = new Set([
  'facebook.com',
  'www.facebook.com',
  'm.facebook.com',
  'web.facebook.com',
  'fb.com',
  'www.fb.com',
]);

// Ephemeral fallback signing key when OWNER_SESSION_SECRET is not provided in env
const SESSION_SECRET =
  process.env.OWNER_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

interface NotificationSettings {
  recipients: string[];
  updatedAt: string;
  updatedBy: string;
}

interface SiteSettings {
  facebookUrl: string;
  updatedAt: string;
  updatedBy: string;
}

interface OwnerAuthRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

interface StoredQuoteRecord {
  id: string;
  referenceCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  postalCode: string;
  propertyType: string;
  dukeEnergyCustomer: string;
  services: string[];
  timeline: string;
  budgetRange: string;
  estimatedSqFt: number;
  estimatedAtticInches: number | null;
  projectNotes: string;
  status: string;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function isEnvPasswordConfigured(): boolean {
  return Boolean(process.env.OWNER_PASSWORD && process.env.OWNER_PASSWORD.trim().length > 0);
}

function readOwnerAuthRecord(): OwnerAuthRecord | null {
  try {
    if (!fs.existsSync(OWNER_AUTH_PATH)) return null;
    const raw = JSON.parse(fs.readFileSync(OWNER_AUTH_PATH, 'utf8')) as Partial<OwnerAuthRecord>;
    if (
      typeof raw.salt === 'string' &&
      raw.salt.length >= 16 &&
      typeof raw.hash === 'string' &&
      raw.hash.length === 128
    ) {
      return {
        salt: raw.salt,
        hash: raw.hash,
        createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function hashPasswordWithScrypt(password: string): OwnerAuthRecord {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return {
    salt,
    hash: derived,
    createdAt: new Date().toISOString(),
  };
}

function constantTimeStringEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function verifyOwnerPassword(candidate: string): boolean {
  if (!candidate) return false;
  if (isEnvPasswordConfigured()) {
    return constantTimeStringEqual(candidate, process.env.OWNER_PASSWORD!.trim());
  }
  const record = readOwnerAuthRecord();
  if (!record) return false;
  const candidateHash = crypto.scryptSync(candidate, record.salt, 64);
  const storedHash = Buffer.from(record.hash, 'hex');
  if (candidateHash.length !== storedHash.length) return false;
  return crypto.timingSafeEqual(candidateHash, storedHash);
}

function getAuthMode(): 'env' | 'claimed' | 'setup_required' {
  if (isEnvPasswordConfigured()) return 'env';
  if (readOwnerAuthRecord()) return 'claimed';
  return 'setup_required';
}

function createOwnerSessionToken(): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({ role: 'owner', iat: now, exp: now + SESSION_TTL_MS }),
    'utf8',
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyOwnerSessionToken(token: string): boolean {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payload || !sig) return false;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && Date.now() < parsed.exp;
  } catch {
    return false;
  }
}

function sanitizeRecipients(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const item of input) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, 160);
    const lower = trimmed.toLowerCase();
    if (!EMAIL_REGEX.test(trimmed) || seen.has(lower)) continue;
    seen.add(lower);
    clean.push(trimmed);
    if (clean.length >= 15) break;
  }
  return clean;
}

function getDefaultRecipients(): string[] {
  const envRaw = process.env.QUOTE_NOTIFICATION_EMAILS || '';
  const fromEnv = sanitizeRecipients(envRaw.split(','));
  if (fromEnv.length > 0) return fromEnv;
  return ['Patricklc2006@gmail.com', 'gphsllc@gmail.com'];
}

function readNotificationSettings(): NotificationSettings {
  try {
    if (fs.existsSync(SETTINGS_PATH)) {
      const parsed = JSON.parse(
        fs.readFileSync(SETTINGS_PATH, 'utf8'),
      ) as Partial<NotificationSettings>;
      const recipients = sanitizeRecipients(parsed.recipients);
      if (recipients.length > 0) {
        return {
          recipients,
          updatedAt:
            typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
          updatedBy: typeof parsed.updatedBy === 'string' ? parsed.updatedBy : OWNER_EMAIL,
        };
      }
    }
  } catch {
    // Fall back to defaults below
  }
  return {
    recipients: getDefaultRecipients(),
    updatedAt: new Date().toISOString(),
    updatedBy: 'system-default',
  };
}

function writeNotificationSettings(recipients: string[], updatedBy: string): NotificationSettings {
  ensureDataDir();
  const next: NotificationSettings = {
    recipients,
    updatedAt: new Date().toISOString(),
    updatedBy,
  };
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

function sanitizeFacebookUrl(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  let trimmed = input.trim().slice(0, 300);
  if (!trimmed) return null;
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (!ALLOWED_FACEBOOK_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    parsed.protocol = 'https:';
    return parsed.toString();
  } catch {
    return null;
  }
}

function readSiteSettings(): SiteSettings {
  try {
    if (fs.existsSync(SITE_SETTINGS_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(SITE_SETTINGS_PATH, 'utf8')) as Partial<SiteSettings>;
      const facebookUrl = sanitizeFacebookUrl(parsed.facebookUrl);
      if (facebookUrl) {
        return {
          facebookUrl,
          updatedAt:
            typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
          updatedBy: typeof parsed.updatedBy === 'string' ? parsed.updatedBy : OWNER_EMAIL,
        };
      }
    }
  } catch {
    // Fall back to default
  }
  const fromEnv = sanitizeFacebookUrl(process.env.FACEBOOK_PAGE_URL);
  return {
    facebookUrl: fromEnv || DEFAULT_FACEBOOK_URL,
    updatedAt: new Date().toISOString(),
    updatedBy: 'system-default',
  };
}

function writeSiteSettings(facebookUrl: string, updatedBy: string): SiteSettings {
  ensureDataDir();
  const next: SiteSettings = {
    facebookUrl,
    updatedAt: new Date().toISOString(),
    updatedBy,
  };
  fs.writeFileSync(SITE_SETTINGS_PATH, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

function readQuotes(): StoredQuoteRecord[] {
  try {
    if (!fs.existsSync(QUOTES_PATH)) return [];
    const parsed = JSON.parse(fs.readFileSync(QUOTES_PATH, 'utf8'));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StoredQuoteRecord =>
        Boolean(item) && typeof item.id === 'string' && typeof item.referenceCode === 'string',
    );
  } catch {
    return [];
  }
}

function writeQuotes(quotes: StoredQuoteRecord[]): void {
  ensureDataDir();
  fs.writeFileSync(QUOTES_PATH, JSON.stringify(quotes, null, 2), 'utf8');
}

function detectEmailProvider(): 'resend' | 'smtp' | 'unconfigured' {
  if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim()) {
    return 'resend';
  }
  if (
    process.env.SMTP_USER &&
    process.env.SMTP_USER.trim() &&
    process.env.SMTP_PASS &&
    process.env.SMTP_PASS.trim()
  ) {
    return 'smtp';
  }
  return 'unconfigured';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanHeaderText(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

async function sendEmailToRecipients(
  recipients: string[],
  subject: string,
  textBody: string,
  htmlBody: string,
  replyTo?: string,
): Promise<{ delivered: boolean; provider: 'resend' | 'smtp' | 'unconfigured'; reason?: string }> {
  const provider = detectEmailProvider();
  const safeSubject = cleanHeaderText(subject);
  const safeReplyTo = replyTo && EMAIL_REGEX.test(replyTo) ? cleanHeaderText(replyTo) : undefined;

  if (provider === 'resend') {
    const apiKey = process.env.RESEND_API_KEY!.trim();
    const from = (
      process.env.RESEND_FROM || 'Green Planet Home Insulation LLC <onboarding@resend.dev>'
    ).trim();
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: recipients,
        subject: safeSubject,
        text: textBody,
        html: htmlBody,
        ...(safeReplyTo ? { reply_to: safeReplyTo } : {}),
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return {
        delivered: false,
        provider,
        reason: `Email provider returned ${response.status}: ${errText.slice(0, 160)}`,
      };
    }
    return { delivered: true, provider };
  }

  if (provider === 'smtp') {
    const user = process.env.SMTP_USER!.trim();
    const pass = process.env.SMTP_PASS!.trim();
    const host = (
      process.env.SMTP_HOST || (user.toLowerCase().endsWith('@gmail.com') ? 'smtp.gmail.com' : '')
    ).trim();
    if (!host) {
      return {
        delivered: false,
        provider: 'unconfigured',
        reason: 'SMTP_HOST is required when using a non-Gmail SMTP_USER.',
      };
    }
    const port = Number(process.env.SMTP_PORT || '465');
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const from = (process.env.SMTP_FROM || `Green Planet Home Insulation LLC <${user}>`).trim();
    await transporter.sendMail({
      from,
      to: recipients.join(', '),
      subject: safeSubject,
      text: textBody,
      html: htmlBody,
      ...(safeReplyTo ? { replyTo: safeReplyTo } : {}),
    });

    return { delivered: true, provider };
  }

  return {
    delivered: false,
    provider: 'unconfigured',
    reason: 'Email delivery credentials (SMTP or Resend) are not configured in server secrets yet.',
  };
}

// In-memory IP rate limiters
const RATE_WINDOW_MS = 15 * 60 * 1000;
function createRateLimiter(maxRequests: number) {
  const windowMap = new Map<string, number[]>();
  return (ip: string): boolean => {
    const now = Date.now();
    const existing = (windowMap.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
    if (existing.length >= maxRequests) {
      windowMap.set(ip, existing);
      return false;
    }
    existing.push(now);
    windowMap.set(ip, existing);
    return true;
  };
}

const checkQuoteRateLimit = createRateLimiter(10);
const checkAuthRateLimit = createRateLimiter(10);

function requireOwnerAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !verifyOwnerSessionToken(match[1])) {
    res.status(401).json({ error: 'Owner password session required.' });
    return;
  }
  next();
}

function validateAndNormalizeQuotePayload(body: Record<string, unknown>): StoredQuoteRecord | null {
  const rawId = typeof body.id === 'string' ? body.id.trim() : '';
  const id = rawId && QUOTE_ID_REGEX.test(rawId) ? rawId : `q_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const referenceCode = typeof body.referenceCode === 'string' ? body.referenceCode.trim() : '';
  const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
  const customerEmail = typeof body.customerEmail === 'string' ? body.customerEmail.trim() : '';
  const customerPhone = typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
  const postalCode = typeof body.postalCode === 'string' ? body.postalCode.trim() : '';
  const propertyType = typeof body.propertyType === 'string' ? body.propertyType.trim() : '';
  const dukeEnergyCustomer =
    typeof body.dukeEnergyCustomer === 'string' ? body.dukeEnergyCustomer.trim() : '';
  const timeline = typeof body.timeline === 'string' ? body.timeline.trim() : '';
  const budgetRange =
    typeof body.budgetRange === 'string' && ALLOWED_BUDGETS.has(body.budgetRange.trim())
      ? body.budgetRange.trim()
      : 'custom-sq-ft';
  const projectNotes = typeof body.projectNotes === 'string' ? body.projectNotes.trim() : '';
  const estimatedSqFt = Number(body.estimatedSqFt);
  const estimatedAtticInches =
    body.estimatedAtticInches === null || body.estimatedAtticInches === undefined
      ? null
      : Number(body.estimatedAtticInches);
  const services = Array.isArray(body.services)
    ? body.services.filter((s): s is string => typeof s === 'string' && ALLOWED_SERVICES.has(s))
    : [];

  if (
    !REF_CODE_REGEX.test(referenceCode) ||
    customerName.length < 2 ||
    customerName.length > 100 ||
    !EMAIL_REGEX.test(customerEmail) ||
    customerEmail.length > 160 ||
    !PHONE_REGEX.test(customerPhone) ||
    !POSTAL_REGEX.test(postalCode) ||
    !ALLOWED_PROPERTY_TYPES.has(propertyType) ||
    !ALLOWED_DUKE_STATUS.has(dukeEnergyCustomer) ||
    !ALLOWED_TIMELINES.has(timeline) ||
    services.length < 1 ||
    services.length > 10 ||
    !Number.isFinite(estimatedSqFt) ||
    estimatedSqFt < 50 ||
    estimatedSqFt > 25000 ||
    (estimatedAtticInches !== null &&
      (!Number.isFinite(estimatedAtticInches) ||
        estimatedAtticInches < 0 ||
        estimatedAtticInches > 36)) ||
    projectNotes.length < 10 ||
    projectNotes.length > 2000
  ) {
    return null;
  }

  const nowIso = new Date().toISOString();
  return {
    id,
    referenceCode,
    customerName,
    customerEmail,
    customerPhone,
    postalCode,
    propertyType,
    dukeEnergyCustomer,
    services,
    timeline,
    budgetRange,
    estimatedSqFt: Math.round(estimatedSqFt),
    estimatedAtticInches: estimatedAtticInches !== null ? Math.round(estimatedAtticInches) : null,
    projectNotes,
    status: 'new',
    adminNotes: '',
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public site settings (Facebook link)
  app.get('/api/site-settings', (_req, res) => {
    const settings = readSiteSettings();
    res.json({ facebookUrl: settings.facebookUrl });
  });

  app.put('/api/site-settings', requireOwnerAuth, (req, res) => {
    const facebookUrl = sanitizeFacebookUrl(req.body?.facebookUrl);
    if (!facebookUrl) {
      res.status(400).json({
        error: 'Please enter a valid Facebook URL (e.g., https://www.facebook.com/YourPage).',
      });
      return;
    }
    const saved = writeSiteSettings(facebookUrl, 'owner');
    res.json({
      facebookUrl: saved.facebookUrl,
      updatedAt: saved.updatedAt,
      updatedBy: saved.updatedBy,
    });
  });

  // Owner password auth status, one-time first-run claim, login, and password change
  app.get('/api/owner/auth-status', (_req, res) => {
    const mode = getAuthMode();
    res.json({
      configured: mode !== 'setup_required',
      mode,
    });
  });

  app.post('/api/owner/setup', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkAuthRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' });
      return;
    }

    if (isEnvPasswordConfigured() || fs.existsSync(OWNER_AUTH_PATH)) {
      res.status(409).json({ error: 'An owner password has already been configured.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Choose a password between 8 and 128 characters.' });
      return;
    }

    ensureDataDir();
    const record = hashPasswordWithScrypt(password);
    try {
      fs.writeFileSync(OWNER_AUTH_PATH, JSON.stringify(record, null, 2), {
        encoding: 'utf8',
        flag: 'wx',
        mode: 0o600,
      });
    } catch {
      res.status(409).json({ error: 'An owner password has already been configured.' });
      return;
    }

    res.json({
      token: createOwnerSessionToken(),
      mode: 'claimed',
    });
  });

  app.post('/api/owner/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkAuthRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const mode = getAuthMode();
    if (mode === 'setup_required') {
      res.status(400).json({ error: 'Owner password is not set yet. Create one first.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || password.length > 128 || !verifyOwnerPassword(password)) {
      res.status(401).json({ error: 'Incorrect owner password.' });
      return;
    }

    res.json({
      token: createOwnerSessionToken(),
      mode,
    });
  });

  app.post('/api/owner/change-password', requireOwnerAuth, (req, res) => {
    if (isEnvPasswordConfigured()) {
      res.status(400).json({
        error: 'Password is managed via OWNER_PASSWORD in AI Studio Settings -> Secrets.',
      });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!verifyOwnerPassword(currentPassword)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
      return;
    }

    ensureDataDir();
    const record = hashPasswordWithScrypt(newPassword);
    fs.writeFileSync(OWNER_AUTH_PATH, JSON.stringify(record, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
    res.json({ ok: true });
  });

  // Protected Owner Quote Console endpoints
  app.get('/api/owner/quotes', requireOwnerAuth, (_req, res) => {
    const quotes = readQuotes().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    res.json({ quotes });
  });

  app.patch('/api/owner/quotes/:id', requireOwnerAuth, (req, res) => {
    const id = req.params.id;
    if (!QUOTE_ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid quote ID.' });
      return;
    }

    const nextStatus = typeof req.body?.status === 'string' ? req.body.status.trim() : '';
    const nextNotes =
      typeof req.body?.adminNotes === 'string' ? req.body.adminNotes.trim().slice(0, 1000) : '';

    if (!ALLOWED_QUOTE_STATUSES.has(nextStatus)) {
      res.status(400).json({ error: 'Invalid quote status.' });
      return;
    }

    const quotes = readQuotes();
    const idx = quotes.findIndex((q) => q.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Quote not found.' });
      return;
    }

    quotes[idx] = {
      ...quotes[idx],
      status: nextStatus,
      adminNotes: nextNotes,
      updatedAt: new Date().toISOString(),
    };
    writeQuotes(quotes);
    res.json({ quote: quotes[idx] });
  });

  app.delete('/api/owner/quotes/:id', requireOwnerAuth, (req, res) => {
    const id = req.params.id;
    if (!QUOTE_ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid quote ID.' });
      return;
    }

    const quotes = readQuotes();
    const nextQuotes = quotes.filter((q) => q.id !== id);
    if (nextQuotes.length === quotes.length) {
      res.status(404).json({ error: 'Quote not found.' });
      return;
    }
    writeQuotes(nextQuotes);
    res.json({ ok: true });
  });

  // Protected Notification Settings
  app.get('/api/notification-settings', requireOwnerAuth, (_req, res) => {
    const settings = readNotificationSettings();
    res.json({
      recipients: settings.recipients,
      updatedAt: settings.updatedAt,
      updatedBy: settings.updatedBy,
      emailProvider: detectEmailProvider(),
      isOwner: true,
    });
  });

  app.put('/api/notification-settings', requireOwnerAuth, (req, res) => {
    const recipients = sanitizeRecipients(req.body?.recipients);
    if (recipients.length === 0) {
      res.status(400).json({ error: 'Provide at least 1 valid recipient email address (up to 15).' });
      return;
    }
    const saved = writeNotificationSettings(recipients, 'owner');
    res.json({
      recipients: saved.recipients,
      updatedAt: saved.updatedAt,
      updatedBy: saved.updatedBy,
      emailProvider: detectEmailProvider(),
      isOwner: true,
    });
  });

  app.post('/api/notification-settings/test', requireOwnerAuth, async (_req, res) => {
    const settings = readNotificationSettings();
    try {
      const result = await sendEmailToRecipients(
        settings.recipients,
        'Green Planet Home Insulation LLC — Quote Email Notification Test',
        `This is a test notification from the Owner Quote Console. New customer quote requests will be emailed to: ${settings.recipients.join(', ')}.`,
        `<div style="font-family:sans-serif;max-width:560px;padding:16px;color:#0F172A;">
          <h2 style="margin:0 0 8px;">Green Planet Home Insulation LLC — Notification Test</h2>
          <p style="margin:0 0 12px;color:#475569;">Triggered from the Owner Quote Console.</p>
          <p style="margin:0;">Active recipient list (${settings.recipients.length}): <strong>${escapeHtml(settings.recipients.join(', '))}</strong></p>
        </div>`,
      );
      res.json({
        ...result,
        recipientsCount: settings.recipients.length,
      });
    } catch (error) {
      res.status(502).json({
        delivered: false,
        provider: detectEmailProvider(),
        reason: error instanceof Error ? error.message : 'Failed to send test email.',
      });
    }
  });

  // Public quote submission + email notification dispatch
  const handleQuoteSubmission = async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkQuoteRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const normalized = validateAndNormalizeQuotePayload(body);
    if (!normalized) {
      res.status(400).json({ error: 'Invalid quote submission payload.' });
      return;
    }

    const existingQuotes = readQuotes();
    if (!existingQuotes.some((q) => q.id === normalized.id)) {
      writeQuotes([normalized, ...existingQuotes].slice(0, 500));
    }

    const serviceNames = normalized.services.map((id) => SERVICE_LABELS[id] || id);
    const settings = readNotificationSettings();
    const subject = `New Quote Request ${normalized.referenceCode} — ${normalized.customerName} (${normalized.postalCode})`;

    const textLines = [
      `New Residential Quote Request (${normalized.referenceCode})`,
      `Customer: ${normalized.customerName}`,
      `Email: ${normalized.customerEmail}`,
      `Phone: ${normalized.customerPhone}`,
      `ZIP Code: ${normalized.postalCode}`,
      `Property Type: ${normalized.propertyType}`,
      `Area: ${normalized.estimatedSqFt.toLocaleString()} sq ft`,
      ...(normalized.estimatedAtticInches !== null
        ? [`Existing Attic Depth: ${normalized.estimatedAtticInches} in`]
        : []),
      `Duke Energy: ${normalized.dukeEnergyCustomer}`,
      `Timeline: ${normalized.timeline}`,
      `Services: ${serviceNames.join(', ')}`,
      `Notes: ${normalized.projectNotes}`,
    ];

    const htmlBody = `
      <div style="font-family:Arial,sans-serif;max-width:600px;color:#0F172A;line-height:1.5;">
        <h2 style="margin:0 0 12px;color:#15803D;">New Quote Request: ${escapeHtml(normalized.referenceCode)}</h2>
        <p style="margin:0 0 16px;">A customer submitted a quote request on the Green Planet Home Insulation LLC website.</p>
        <table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:14px;">
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Customer</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;font-weight:600;">${escapeHtml(normalized.customerName)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Email</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(normalized.customerEmail)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Phone</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(normalized.customerPhone)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">ZIP Code</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(normalized.postalCode)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Property Type</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(normalized.propertyType)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Approx Area</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${normalized.estimatedSqFt.toLocaleString()} sq ft</td></tr>
          ${
            normalized.estimatedAtticInches !== null
              ? `<tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Existing Attic Depth</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(String(normalized.estimatedAtticInches))} in</td></tr>`
              : ''
          }
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Duke Energy</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(normalized.dukeEnergyCustomer)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Timeline</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(normalized.timeline)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Services</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(serviceNames.join(' · '))}</td></tr>
        </table>
        <div style="padding:12px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;">
          <strong style="display:block;margin-bottom:4px;font-size:13px;">Customer Notes:</strong>
          <div style="font-size:14px;white-space:pre-wrap;">${escapeHtml(normalized.projectNotes)}</div>
        </div>
      </div>
    `;

    try {
      const result = await sendEmailToRecipients(
        settings.recipients,
        subject,
        textLines.join('\n'),
        htmlBody,
        normalized.customerEmail,
      );
      res.json({
        ok: true,
        id: normalized.id,
        ...result,
        recipientsCount: settings.recipients.length,
      });
    } catch (error) {
      res.json({
        ok: true,
        id: normalized.id,
        delivered: false,
        provider: detectEmailProvider(),
        recipientsCount: settings.recipients.length,
        reason: error instanceof Error ? error.message : 'Unable to send notification email.',
      });
    }
  };

  app.post('/api/quotes', handleQuoteSubmission);
  app.post('/api/quotes/notify', handleQuoteSubmission);

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
