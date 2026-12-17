import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import nodemailer from 'nodemailer';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OWNER_EMAIL = 'patricklc2006@gmail.com';
const TEAM_EMAILS = ['patricklc2006@gmail.com', 'gphsllc@gmail.com'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REF_CODE_REGEX = /^GP-[A-Z0-9]{4,10}$/;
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

interface AuthenticatedRequest extends Request {
  authToken?: DecodedIdToken;
}

function loadFirebaseProjectId(): string | null {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { projectId?: string };
    if (!raw.projectId || raw.projectId === 'remixed-project-id') return null;
    return raw.projectId;
  } catch {
    return null;
  }
}

const projectId = loadFirebaseProjectId();
const adminApp = projectId
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId })
  : null;
const adminAuth = adminApp ? getAuth(adminApp) : null;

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
      const parsed = JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf8')) as Partial<NotificationSettings>;
      const recipients = sanitizeRecipients(parsed.recipients);
      if (recipients.length > 0) {
        return {
          recipients,
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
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
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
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
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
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
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const next: SiteSettings = {
    facebookUrl,
    updatedAt: new Date().toISOString(),
    updatedBy,
  };
  fs.writeFileSync(SITE_SETTINGS_PATH, JSON.stringify(next, null, 2), 'utf8');
  return next;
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
    const host = (process.env.SMTP_HOST || (user.toLowerCase().endsWith('@gmail.com') ? 'smtp.gmail.com' : '')).trim();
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

// In-memory IP rate limiter for public /api/quotes/notify endpoint
const notifyWindowMap = new Map<string, number[]>();
const NOTIFY_WINDOW_MS = 15 * 60 * 1000;
const NOTIFY_MAX_REQUESTS = 10;

function checkNotifyRateLimit(ip: string): boolean {
  const now = Date.now();
  const existing = (notifyWindowMap.get(ip) || []).filter((ts) => now - ts < NOTIFY_WINDOW_MS);
  if (existing.length >= NOTIFY_MAX_REQUESTS) {
    notifyWindowMap.set(ip, existing);
    return false;
  }
  existing.push(now);
  notifyWindowMap.set(ip, existing);
  return true;
}

async function requireTeamAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!adminAuth) {
    res.status(503).json({ error: 'Firebase authentication is not configured on the server.' });
    return;
  }
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({ error: 'Missing Authorization Bearer token.' });
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(match[1]);
    const email = (decoded.email || '').toLowerCase();
    if (!decoded.email_verified || !TEAM_EMAILS.includes(email)) {
      res.status(403).json({ error: 'Authorized team account required.' });
      return;
    }
    req.authToken = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

async function requireOwnerAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  await requireTeamAuth(req, res, () => {
    const email = (req.authToken?.email || '').toLowerCase();
    if (email !== OWNER_EMAIL) {
      res.status(403).json({ error: 'Owner permissions required to update notification recipients.' });
      return;
    }
    next();
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/site-settings', (_req, res) => {
    const settings = readSiteSettings();
    res.json({ facebookUrl: settings.facebookUrl });
  });

  app.put('/api/site-settings', requireOwnerAuth, (req: AuthenticatedRequest, res) => {
    const facebookUrl = sanitizeFacebookUrl(req.body?.facebookUrl);
    if (!facebookUrl) {
      res.status(400).json({
        error: 'Please enter a valid Facebook URL (e.g., https://www.facebook.com/YourPage).',
      });
      return;
    }
    const updatedBy = req.authToken?.email || OWNER_EMAIL;
    const saved = writeSiteSettings(facebookUrl, updatedBy);
    res.json({
      facebookUrl: saved.facebookUrl,
      updatedAt: saved.updatedAt,
      updatedBy: saved.updatedBy,
    });
  });

  app.get('/api/notification-settings', requireTeamAuth, (req: AuthenticatedRequest, res) => {
    const settings = readNotificationSettings();
    const email = (req.authToken?.email || '').toLowerCase();
    res.json({
      recipients: settings.recipients,
      updatedAt: settings.updatedAt,
      updatedBy: settings.updatedBy,
      emailProvider: detectEmailProvider(),
      isOwner: email === OWNER_EMAIL,
    });
  });

  app.put('/api/notification-settings', requireOwnerAuth, (req: AuthenticatedRequest, res) => {
    const recipients = sanitizeRecipients(req.body?.recipients);
    if (recipients.length === 0) {
      res.status(400).json({ error: 'Provide at least 1 valid recipient email address (up to 15).' });
      return;
    }
    const updatedBy = req.authToken?.email || OWNER_EMAIL;
    const saved = writeNotificationSettings(recipients, updatedBy);
    res.json({
      recipients: saved.recipients,
      updatedAt: saved.updatedAt,
      updatedBy: saved.updatedBy,
      emailProvider: detectEmailProvider(),
      isOwner: true,
    });
  });

  app.post('/api/notification-settings/test', requireOwnerAuth, async (req: AuthenticatedRequest, res) => {
    const settings = readNotificationSettings();
    try {
      const result = await sendEmailToRecipients(
        settings.recipients,
        'Green Planet Home Insulation LLC — Quote Email Notification Test',
        `This is a test notification sent by ${req.authToken?.email || OWNER_EMAIL}. New customer quote requests will be emailed to: ${settings.recipients.join(', ')}.`,
        `<div style="font-family:sans-serif;max-width:560px;padding:16px;color:#0F172A;">
          <h2 style="margin:0 0 8px;">Green Planet Home Insulation LLC — Notification Test</h2>
          <p style="margin:0 0 12px;color:#475569;">Triggered by ${escapeHtml(req.authToken?.email || OWNER_EMAIL)}.</p>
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

  app.post('/api/quotes/notify', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkNotifyRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const referenceCode = typeof body.referenceCode === 'string' ? body.referenceCode.trim() : '';
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const customerEmail = typeof body.customerEmail === 'string' ? body.customerEmail.trim() : '';
    const customerPhone = typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
    const postalCode = typeof body.postalCode === 'string' ? body.postalCode.trim() : '';
    const propertyType = typeof body.propertyType === 'string' ? body.propertyType.trim() : '';
    const dukeEnergyCustomer = typeof body.dukeEnergyCustomer === 'string' ? body.dukeEnergyCustomer.trim() : '';
    const timeline = typeof body.timeline === 'string' ? body.timeline.trim() : '';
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
      services.length < 1 ||
      services.length > 10 ||
      !Number.isFinite(estimatedSqFt) ||
      estimatedSqFt < 50 ||
      estimatedSqFt > 25000 ||
      (estimatedAtticInches !== null &&
        (!Number.isFinite(estimatedAtticInches) || estimatedAtticInches < 0 || estimatedAtticInches > 36)) ||
      projectNotes.length < 10 ||
      projectNotes.length > 2000
    ) {
      res.status(400).json({ error: 'Invalid quote notification payload.' });
      return;
    }

    const serviceNames = services.map((id) => SERVICE_LABELS[id] || id);
    const settings = readNotificationSettings();
    const subject = `New Quote Request ${referenceCode} — ${customerName} (${postalCode})`;

    const textLines = [
      `New Residential Quote Request (${referenceCode})`,
      `Customer: ${customerName}`,
      `Email: ${customerEmail}`,
      `Phone: ${customerPhone}`,
      `ZIP Code: ${postalCode}`,
      `Property Type: ${propertyType}`,
      `Area: ${Math.round(estimatedSqFt).toLocaleString()} sq ft`,
      ...(estimatedAtticInches !== null ? [`Existing Attic Depth: ${estimatedAtticInches} in`] : []),
      `Duke Energy: ${dukeEnergyCustomer}`,
      `Timeline: ${timeline}`,
      `Services: ${serviceNames.join(', ')}`,
      `Notes: ${projectNotes}`,
    ];

    const htmlBody = `
      <div style="font-family:Arial,sans-serif;max-width:600px;color:#0F172A;line-height:1.5;">
        <h2 style="margin:0 0 12px;color:#15803D;">New Quote Request: ${escapeHtml(referenceCode)}</h2>
        <p style="margin:0 0 16px;">A customer submitted a quote request on the Green Planet Home Insulation LLC website.</p>
        <table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:14px;">
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Customer</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;font-weight:600;">${escapeHtml(customerName)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Email</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(customerEmail)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Phone</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(customerPhone)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">ZIP Code</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(postalCode)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Property Type</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(propertyType)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Approx Area</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${Math.round(estimatedSqFt).toLocaleString()} sq ft</td></tr>
          ${
            estimatedAtticInches !== null
              ? `<tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Existing Attic Depth</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(String(estimatedAtticInches))} in</td></tr>`
              : ''
          }
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Duke Energy</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(dukeEnergyCustomer)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Timeline</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(timeline)}</td></tr>
          <tr><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;color:#64748B;">Services</td><td style="padding:6px 8px;border-bottom:1px solid #E2E8F0;">${escapeHtml(serviceNames.join(' · '))}</td></tr>
        </table>
        <div style="padding:12px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;">
          <strong style="display:block;margin-bottom:4px;font-size:13px;">Customer Notes:</strong>
          <div style="font-size:14px;white-space:pre-wrap;">${escapeHtml(projectNotes)}</div>
        </div>
      </div>
    `;

    try {
      const result = await sendEmailToRecipients(
        settings.recipients,
        subject,
        textLines.join('\n'),
        htmlBody,
        customerEmail,
      );
      res.json({
        ...result,
        recipientsCount: settings.recipients.length,
      });
    } catch (error) {
      res.status(502).json({
        delivered: false,
        provider: detectEmailProvider(),
        recipientsCount: settings.recipients.length,
        reason: error instanceof Error ? error.message : 'Unable to send notification email.',
      });
    }
  });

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
