import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import type {
  ParishAnnouncement,
  ParishContent,
  ParishEnquiry,
  ParishEvent,
  ParishMinistry,
  PrayerRequest,
} from '../src/types/parish.ts';
import {
  IS_SERVERLESS,
  checkSupabaseSchema,
  deleteFromSupabase,
  fetchFromSupabase,
  getAdminAuth,
  getSessionSecret,
  hashPassword,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
  readDb,
  readMediaFromSupabase,
  saveAdminAuth,
  saveMediaToSupabase,
  syncAllToSupabase,
  syncToSupabase,
  verifyPasswordAgainstHash,
  writeDb,
} from './db.ts';

dotenv.config();

const TOKEN_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const UPLOADS_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'parish-uploads')
  : path.resolve(process.cwd(), 'data', 'uploads');

// Simple in-memory rate limiting for auth and public form endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.path}:${req.ip || 'unknown'}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    bucket.count += 1;
    next();
  };
}

function cleanText(value: unknown, maxLen = 2000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isSafeUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/src/assets/') || url.startsWith('/assets/') || url.startsWith('/uploads/')) return true;
  if (/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url)) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function ensureUploadsDir(): void {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

function matchesImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mimeType === 'image/gif') {
    return buf.subarray(0, 3).toString('ascii') === 'GIF';
  }
  if (mimeType === 'image/webp') {
    return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  return false;
}

function createSignedToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + TOKEN_TTL_MS,
      jti: crypto.randomUUID(),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySignedToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && Date.now() < parsed.exp;
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = auth.slice('Bearer '.length).trim();
  if (!verifySignedToken(token)) {
    res.status(401).json({ error: 'Invalid or expired administrator session.' });
    return;
  }
  next();
}

export function createApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded parish images safely (local disk first, then Supabase parish_media)
  app.get('/uploads/:filename', async (req, res) => {
    const rawName = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp|gif)$/.test(rawName)) {
      res.status(404).end();
      return;
    }

    try {
      const resolved = path.resolve(UPLOADS_DIR, rawName);
      if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.sendFile(resolved);
        return;
      }
    } catch {
      // Fall through to Supabase media lookup
    }

    const media = await readMediaFromSupabase(rawName);
    if (!media) {
      res.status(404).end();
      return;
    }

    res.setHeader('Content-Type', media.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(media.buffer);
  });

  // Admin device image upload endpoint (max 5 MB, strict MIME + magic-byte validation)
  app.post('/api/admin/upload', requireAdmin, rateLimit(30, 60_000), async (req, res) => {
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().toLowerCase() : '';
    const dataBase64 = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64.trim() : '';

    const ext = MIME_TO_EXT[mimeType];
    if (!ext) {
      res.status(400).json({ error: 'Unsupported image format. Please use JPG, PNG, WebP, or GIF.' });
      return;
    }
    if (!dataBase64) {
      res.status(400).json({ error: 'Image file data is required.' });
      return;
    }

    const buffer = Buffer.from(dataBase64, 'base64');
    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 5 MB.' });
      return;
    }
    if (!matchesImageMagicBytes(buffer, mimeType)) {
      res.status(400).json({ error: 'File contents do not match the declared image format.' });
      return;
    }

    const fileName = `${crypto.randomUUID()}${ext}`;
    const canonicalBase64 = buffer.toString('base64');
    const savedInSupabase = await saveMediaToSupabase(fileName, mimeType, canonicalBase64);

    try {
      ensureUploadsDir();
      const targetPath = path.resolve(UPLOADS_DIR, fileName);
      if (targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        fs.writeFileSync(targetPath, buffer);
      }
    } catch {
      // Non-fatal on ephemeral serverless filesystems
    }

    if (IS_SERVERLESS && !savedInSupabase) {
      if (buffer.length <= 2.5 * 1024 * 1024) {
        res.status(201).json({ url: `data:${mimeType};base64,${canonicalBase64}` });
        return;
      }
      res.status(400).json({
        error:
          'Image is too large without the parish_media Supabase table. Please run the updated supabase/schema.sql or upload an image under 2.5 MB.',
      });
      return;
    }

    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  // Public parish payload (excludes admin credentials and private submissions)
  app.get('/api/parish', async (_req, res) => {
    const db = readDb();
    let content = db.content;
    let events = db.events.filter((e) => e.published);
    let announcements = db.announcements.filter((a) => a.published);
    let ministries = db.ministries;

    if (isSupabaseConfigured()) {
      const [sbSettings, sbEvents, sbAnnouncements, sbMinistries] = await Promise.all([
        fetchFromSupabase<{ id: string; content: ParishContent }>('parish_settings', 'id=eq.default&select=id,content'),
        fetchFromSupabase<{
          id: string;
          title: string;
          event_date: string;
          event_time: string;
          venue: string;
          category: string;
          description: string;
          image_url: string;
          published: boolean;
        }>('parish_events', 'published=eq.true&order=created_at.desc'),
        fetchFromSupabase<{
          id: string;
          title: string;
          category: string;
          published_date: string;
          summary: string;
          body: string;
          is_urgent: boolean;
          published: boolean;
        }>('parish_announcements', 'published=eq.true&order=created_at.desc'),
        fetchFromSupabase<{
          id: string;
          name: string;
          category: ParishMinistry['category'];
          meeting_schedule: string;
          coordinator: string;
          description: string;
          contact_info: string;
        }>('parish_ministries', 'order=created_at.asc'),
      ]);

      if (sbSettings && sbSettings.length > 0 && sbSettings[0]?.content) {
        content = { ...content, ...sbSettings[0].content };
      }
      if (sbEvents && sbEvents.length > 0) {
        events = sbEvents.map((e) => ({
          id: e.id,
          title: e.title,
          date: e.event_date,
          time: e.event_time,
          venue: e.venue,
          category: e.category,
          description: e.description,
          imageUrl: e.image_url,
          published: e.published,
        }));
      }
      if (sbAnnouncements && sbAnnouncements.length > 0) {
        announcements = sbAnnouncements.map((a) => ({
          id: a.id,
          title: a.title,
          category: a.category,
          publishedDate: a.published_date,
          summary: a.summary,
          body: a.body,
          isUrgent: a.is_urgent,
          published: a.published,
        }));
      }
      if (sbMinistries && sbMinistries.length > 0) {
        ministries = sbMinistries.map((m) => ({
          id: m.id,
          name: m.name,
          category: m.category,
          meetingSchedule: m.meeting_schedule,
          coordinator: m.coordinator,
          description: m.description,
          contactInfo: m.contact_info,
        }));
      }
    }

    res.json({
      content,
      events,
      announcements,
      ministries,
      supabaseConnected: isSupabaseConfigured(),
    });
  });

  // Public prayer request submission
  app.post('/api/prayer-requests', rateLimit(20, 60_000), async (req, res) => {
    const isAnonymous = Boolean(req.body?.isAnonymous);
    const rawName = cleanText(req.body?.name, 120);
    const name = isAnonymous ? 'Anonymous Parishioner' : rawName || 'Parishioner';
    const email = cleanText(req.body?.email, 160);
    const category = cleanText(req.body?.category, 80) || 'General Intention';
    const intention = cleanText(req.body?.intention, 2000);

    if (intention.length < 5) {
      res.status(400).json({ error: 'Please enter your prayer intention (at least 5 characters).' });
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address or leave it blank.' });
      return;
    }

    const record: PrayerRequest = {
      id: `pr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      category,
      intention,
      isAnonymous,
      status: 'Received',
      createdAt: new Date().toISOString(),
    };

    const db = readDb();
    db.prayerRequests.unshift(record);
    writeDb(db);
    const sb = await syncToSupabase(
      'prayer_requests',
      {
        id: record.id,
        name: record.name,
        email: record.email,
        category: record.category,
        intention: record.intention,
        is_anonymous: record.isAnonymous,
        status: record.status,
        created_at: record.createdAt,
      },
      { allowAnon: true }
    );
    if (!sb.ok && !sb.skipped) {
      console.warn('Prayer request saved locally; Supabase insert warning:', sb.error);
    }

    res.status(201).json({ message: 'Your prayer intention has been received by the parish.', id: record.id });
  });

  // Public general / sacrament / ministry / event / support enquiry submission
  app.post('/api/enquiries', rateLimit(20, 60_000), async (req, res) => {
    const fullName = cleanText(req.body?.fullName, 120);
    const email = cleanText(req.body?.email, 160);
    const phone = cleanText(req.body?.phone, 60);
    const enquiryType = cleanText(req.body?.enquiryType, 80) || 'General Enquiry';
    const subject = cleanText(req.body?.subject, 160) || enquiryType;
    const message = cleanText(req.body?.message, 2500);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (message.length < 5) {
      res.status(400).json({ error: 'Please include your message or enquiry details.' });
      return;
    }

    const record: ParishEnquiry = {
      id: `enq-${crypto.randomUUID().slice(0, 8)}`,
      fullName,
      email,
      phone,
      enquiryType,
      subject,
      message,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    const db = readDb();
    db.enquiries.unshift(record);
    writeDb(db);
    const sb = await syncToSupabase(
      'parish_enquiries',
      {
        id: record.id,
        full_name: record.fullName,
        email: record.email,
        phone: record.phone,
        enquiry_type: record.enquiryType,
        subject: record.subject,
        message: record.message,
        status: record.status,
        created_at: record.createdAt,
      },
      { allowAnon: true }
    );
    if (!sb.ok && !sb.skipped) {
      console.warn('Parish enquiry saved locally; Supabase insert warning:', sb.error);
    }

    res.status(201).json({
      message: 'Your enquiry has been sent to the Parish Office. We will respond shortly.',
      id: record.id,
    });
  });

  // Admin auth status
  app.get('/api/admin/status', async (_req, res) => {
    const db = readDb();
    const adminAuth = await getAdminAuth(db);
    res.json({
      mode: adminAuth ? 'claimed' : 'unclaimed',
      supabaseConnected: isSupabaseConfigured(),
    });
  });

  // First-run admin password claim (locked once claimed)
  app.post('/api/admin/claim', rateLimit(10, 60_000), async (req, res) => {
    const db = readDb();
    const existing = await getAdminAuth(db);
    if (existing) {
      res.status(409).json({ error: 'Administrator credentials are already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Please choose a passcode of at least 8 characters.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    await saveAdminAuth(db, {
      salt,
      passwordHash: hash,
      claimedAt: new Date().toISOString(),
    });

    res.status(201).json({ token: createSignedToken() });
  });

  // Admin sign-in
  app.post('/api/admin/login', rateLimit(12, 60_000), async (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Please enter the administrator passcode.' });
      return;
    }

    const db = readDb();
    const adminAuth = await getAdminAuth(db);
    if (!adminAuth) {
      res.status(400).json({ error: 'Administrator account has not been set up yet.' });
      return;
    }
    if (!verifyPasswordAgainstHash(password, adminAuth)) {
      res.status(401).json({ error: 'Incorrect administrator passcode.' });
      return;
    }
    res.json({ token: createSignedToken() });
  });

  // Admin change stored passcode
  app.post('/api/admin/change-passcode', requireAdmin, rateLimit(10, 60_000), async (req, res) => {
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'Please choose a new passcode of at least 8 characters.' });
      return;
    }
    const db = readDb();
    const { salt, hash } = hashPassword(newPassword);
    await saveAdminAuth(db, {
      salt,
      passwordHash: hash,
      claimedAt: new Date().toISOString(),
    });
    res.json({ message: 'Administrator passcode updated.' });
  });

  // Admin full state read
  app.get('/api/admin/dashboard', requireAdmin, async (_req, res) => {
    const db = readDb();
    const schema = await checkSupabaseSchema();

    let content = db.content;
    let events = db.events;
    let announcements = db.announcements;
    let ministries = db.ministries;
    let prayerRequests = db.prayerRequests;
    let enquiries = db.enquiries;

    if (schema.adminConfigured && schema.schemaReady) {
      const [sbSettings, sbEvents, sbAnnouncements, sbMinistries, sbPrayers, sbEnquiries] = await Promise.all([
        fetchFromSupabase<{ id: string; content: ParishContent }>(
          'parish_settings',
          'id=eq.default&select=id,content',
          { useAdmin: true }
        ),
        fetchFromSupabase<{
          id: string;
          title: string;
          event_date: string;
          event_time: string;
          venue: string;
          category: string;
          description: string;
          image_url: string;
          published: boolean;
        }>('parish_events', 'order=created_at.desc', { useAdmin: true }),
        fetchFromSupabase<{
          id: string;
          title: string;
          category: string;
          published_date: string;
          summary: string;
          body: string;
          is_urgent: boolean;
          published: boolean;
        }>('parish_announcements', 'order=created_at.desc', { useAdmin: true }),
        fetchFromSupabase<{
          id: string;
          name: string;
          category: ParishMinistry['category'];
          meeting_schedule: string;
          coordinator: string;
          description: string;
          contact_info: string;
        }>('parish_ministries', 'order=created_at.asc', { useAdmin: true }),
        fetchFromSupabase<{
          id: string;
          name: string;
          email: string;
          category: string;
          intention: string;
          is_anonymous: boolean;
          status: PrayerRequest['status'];
          created_at: string;
        }>('prayer_requests', 'order=created_at.desc', { useAdmin: true }),
        fetchFromSupabase<{
          id: string;
          full_name: string;
          email: string;
          phone: string;
          enquiry_type: string;
          subject: string;
          message: string;
          status: ParishEnquiry['status'];
          created_at: string;
        }>('parish_enquiries', 'order=created_at.desc', { useAdmin: true }),
      ]);

      if (sbSettings && sbSettings.length === 0 && !schema.error) {
        await syncAllToSupabase(db);
      } else if (sbSettings && sbSettings.length > 0 && sbSettings[0]?.content) {
        content = { ...content, ...sbSettings[0].content };
      }

      if (db.adminAuth) {
        await saveAdminAuth(db, db.adminAuth);
      }

      if (sbEvents && sbEvents.length > 0) {
        events = sbEvents.map((e) => ({
          id: e.id,
          title: e.title,
          date: e.event_date,
          time: e.event_time,
          venue: e.venue,
          category: e.category,
          description: e.description,
          imageUrl: e.image_url,
          published: e.published,
        }));
      }
      if (sbAnnouncements && sbAnnouncements.length > 0) {
        announcements = sbAnnouncements.map((a) => ({
          id: a.id,
          title: a.title,
          category: a.category,
          publishedDate: a.published_date,
          summary: a.summary,
          body: a.body,
          isUrgent: a.is_urgent,
          published: a.published,
        }));
      }
      if (sbMinistries && sbMinistries.length > 0) {
        ministries = sbMinistries.map((m) => ({
          id: m.id,
          name: m.name,
          category: m.category,
          meetingSchedule: m.meeting_schedule,
          coordinator: m.coordinator,
          description: m.description,
          contactInfo: m.contact_info,
        }));
      }
      if (sbPrayers && sbPrayers.length > 0) {
        const mappedPrayers: PrayerRequest[] = sbPrayers.map((p) => ({
          id: p.id,
          name: p.name,
          email: p.email,
          category: p.category,
          intention: p.intention,
          isAnonymous: p.is_anonymous,
          status: p.status,
          createdAt: p.created_at,
        }));
        const byId = new Map(mappedPrayers.map((p) => [p.id, p]));
        for (const localP of db.prayerRequests) {
          if (!byId.has(localP.id)) byId.set(localP.id, localP);
        }
        prayerRequests = Array.from(byId.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      }
      if (sbEnquiries && sbEnquiries.length > 0) {
        const mappedEnquiries: ParishEnquiry[] = sbEnquiries.map((q) => ({
          id: q.id,
          fullName: q.full_name,
          email: q.email,
          phone: q.phone,
          enquiryType: q.enquiry_type,
          subject: q.subject,
          message: q.message,
          status: q.status,
          createdAt: q.created_at,
        }));
        const byId = new Map(mappedEnquiries.map((q) => [q.id, q]));
        for (const localQ of db.enquiries) {
          if (!byId.has(localQ.id)) byId.set(localQ.id, localQ);
        }
        enquiries = Array.from(byId.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      }
    }

    res.json({
      content,
      events,
      announcements,
      ministries,
      prayerRequests,
      enquiries,
      supabaseConnected: schema.urlConfigured,
      supabaseAdminConfigured: schema.adminConfigured,
      supabaseSchemaReady: schema.schemaReady,
      supabaseStatusError: schema.error,
    });
  });

  // One-click full sync of all parish tables to Supabase
  app.post('/api/admin/sync-supabase', requireAdmin, async (_req, res) => {
    const db = readDb();
    const result = await syncAllToSupabase(db);
    if (!result.ok) {
      res.status(400).json({ error: result.error || 'Unable to sync data to Supabase.', syncedCounts: result.syncedCounts });
      return;
    }
    if (db.adminAuth) {
      await saveAdminAuth(db, db.adminAuth);
    }
    res.json({
      ok: true,
      syncedCounts: result.syncedCounts,
      message:
        'All parish details, schedules, events, announcements, ministries, prayer requests, and enquiries are synced to Supabase.',
    });
  });

  // Admin update parish content (schedules, priest, images, scripture, support, contact)
  app.put('/api/admin/content', requireAdmin, async (req, res) => {
    const incoming = req.body as Partial<ParishContent>;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ error: 'Invalid parish content payload.' });
      return;
    }

    const urlFields = [
      incoming.logoUrl,
      incoming.heroImageUrl,
      incoming.welcomeImageUrl,
      incoming.patronImageUrl,
      incoming.priest?.photoUrl,
      incoming.contact?.facebookUrl,
      incoming.contact?.instagramUrl,
      incoming.contact?.youtubeUrl,
    ];
    for (const u of urlFields) {
      if (typeof u === 'string' && !isSafeUrl(u.trim())) {
        res.status(400).json({ error: 'Invalid URL format. Only http(s) or local asset paths are permitted.' });
        return;
      }
    }

    const db = readDb();
    let baseContent = db.content;
    if (isSupabaseAdminConfigured()) {
      const sbSettings = await fetchFromSupabase<{ id: string; content: ParishContent }>(
        'parish_settings',
        'id=eq.default&select=id,content',
        { useAdmin: true }
      );
      if (sbSettings && sbSettings[0]?.content) {
        baseContent = { ...baseContent, ...sbSettings[0].content };
      }
    }

    const merged: ParishContent = {
      ...baseContent,
      ...incoming,
      priest: {
        ...baseContent.priest,
        ...(incoming.priest ?? {}),
      },
      sacramentDetails: {
        ...baseContent.sacramentDetails,
        ...(incoming.sacramentDetails ?? {}),
      },
      dailyReflection: {
        ...baseContent.dailyReflection,
        ...(incoming.dailyReflection ?? {}),
      },
      contact: {
        ...baseContent.contact,
        ...(incoming.contact ?? {}),
      },
      massSchedules: Array.isArray(incoming.massSchedules)
        ? incoming.massSchedules
        : baseContent.massSchedules,
      adorationSchedules: Array.isArray(incoming.adorationSchedules)
        ? incoming.adorationSchedules
        : baseContent.adorationSchedules,
      confessionSchedules: Array.isArray(incoming.confessionSchedules)
        ? incoming.confessionSchedules
        : baseContent.confessionSchedules,
      donationProjects: Array.isArray(incoming.donationProjects)
        ? incoming.donationProjects
        : baseContent.donationProjects,
    };

    db.content = merged;
    writeDb(db);
    const sb = await syncToSupabase('parish_settings', {
      id: 'default',
      content: merged,
      updated_at: new Date().toISOString(),
    });

    res.json({
      content: merged,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  // Admin Events CRUD
  app.post('/api/admin/events', requireAdmin, async (req, res) => {
    const title = cleanText(req.body?.title, 160);
    const date = cleanText(req.body?.date, 100);
    const time = cleanText(req.body?.time, 80);
    const venue = cleanText(req.body?.venue, 160);
    const category = cleanText(req.body?.category, 80) || 'Parish Event';
    const description = cleanText(req.body?.description, 2000);
    const imageUrl = cleanText(req.body?.imageUrl, 3_600_000);
    const published = req.body?.published !== false;

    if (!title || !date) {
      res.status(400).json({ error: 'Event title and date are required.' });
      return;
    }
    if (!isSafeUrl(imageUrl)) {
      res.status(400).json({ error: 'Invalid event image URL.' });
      return;
    }

    const event: ParishEvent = {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      title,
      date,
      time,
      venue,
      category,
      description,
      imageUrl,
      published,
    };

    const db = readDb();
    db.events.unshift(event);
    writeDb(db);
    const sb = await syncToSupabase('parish_events', {
      id: event.id,
      title: event.title,
      event_date: event.date,
      event_time: event.time,
      venue: event.venue,
      category: event.category,
      description: event.description,
      image_url: event.imageUrl,
      published: event.published,
    });
    res.status(201).json({
      ...event,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  app.patch('/api/admin/events/:id', requireAdmin, async (req, res) => {
    const db = readDb();
    let idx = db.events.findIndex((e) => e.id === req.params.id);
    if (idx === -1 && isSupabaseAdminConfigured()) {
      const remote = await fetchFromSupabase<{
        id: string;
        title: string;
        event_date: string;
        event_time: string;
        venue: string;
        category: string;
        description: string;
        image_url: string;
        published: boolean;
      }>('parish_events', `id=eq.${encodeURIComponent(req.params.id)}&limit=1`, { useAdmin: true });
      if (remote && remote[0]) {
        db.events.unshift({
          id: remote[0].id,
          title: remote[0].title,
          date: remote[0].event_date,
          time: remote[0].event_time,
          venue: remote[0].venue,
          category: remote[0].category,
          description: remote[0].description,
          imageUrl: remote[0].image_url,
          published: remote[0].published,
        });
        idx = 0;
      }
    }
    if (idx === -1) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }
    const imageUrl =
      req.body?.imageUrl !== undefined ? cleanText(req.body.imageUrl, 3_600_000) : db.events[idx].imageUrl;
    if (!isSafeUrl(imageUrl)) {
      res.status(400).json({ error: 'Invalid event image URL.' });
      return;
    }

    db.events[idx] = {
      ...db.events[idx],
      title: req.body?.title !== undefined ? cleanText(req.body.title, 160) : db.events[idx].title,
      date: req.body?.date !== undefined ? cleanText(req.body.date, 100) : db.events[idx].date,
      time: req.body?.time !== undefined ? cleanText(req.body.time, 80) : db.events[idx].time,
      venue: req.body?.venue !== undefined ? cleanText(req.body.venue, 160) : db.events[idx].venue,
      category: req.body?.category !== undefined ? cleanText(req.body.category, 80) : db.events[idx].category,
      description:
        req.body?.description !== undefined ? cleanText(req.body.description, 2000) : db.events[idx].description,
      imageUrl,
      published: typeof req.body?.published === 'boolean' ? req.body.published : db.events[idx].published,
    };
    writeDb(db);
    const updated = db.events[idx];
    const sb = await syncToSupabase('parish_events', {
      id: updated.id,
      title: updated.title,
      event_date: updated.date,
      event_time: updated.time,
      venue: updated.venue,
      category: updated.category,
      description: updated.description,
      image_url: updated.imageUrl,
      published: updated.published,
    });
    res.json({
      ...updated,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  app.delete('/api/admin/events/:id', requireAdmin, async (req, res) => {
    const db = readDb();
    db.events = db.events.filter((e) => e.id !== req.params.id);
    writeDb(db);
    const sb = await deleteFromSupabase('parish_events', req.params.id);
    res.json({
      deleted: true,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  // Admin Announcements CRUD
  app.post('/api/admin/announcements', requireAdmin, async (req, res) => {
    const title = cleanText(req.body?.title, 160);
    const category = cleanText(req.body?.category, 80) || 'Parish Notice';
    const publishedDate = cleanText(req.body?.publishedDate, 80) || 'Current Notice';
    const summary = cleanText(req.body?.summary, 400);
    const body = cleanText(req.body?.body, 3000);
    const isUrgent = Boolean(req.body?.isUrgent);
    const published = req.body?.published !== false;

    if (!title || !summary) {
      res.status(400).json({ error: 'Announcement title and summary are required.' });
      return;
    }

    const item: ParishAnnouncement = {
      id: `ann-${crypto.randomUUID().slice(0, 8)}`,
      title,
      category,
      publishedDate,
      summary,
      body: body || summary,
      isUrgent,
      published,
    };

    const db = readDb();
    db.announcements.unshift(item);
    writeDb(db);
    const sb = await syncToSupabase('parish_announcements', {
      id: item.id,
      title: item.title,
      category: item.category,
      published_date: item.publishedDate,
      summary: item.summary,
      body: item.body,
      is_urgent: item.isUrgent,
      published: item.published,
    });
    res.status(201).json({
      ...item,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  app.patch('/api/admin/announcements/:id', requireAdmin, async (req, res) => {
    const db = readDb();
    let idx = db.announcements.findIndex((a) => a.id === req.params.id);
    if (idx === -1 && isSupabaseAdminConfigured()) {
      const remote = await fetchFromSupabase<{
        id: string;
        title: string;
        category: string;
        published_date: string;
        summary: string;
        body: string;
        is_urgent: boolean;
        published: boolean;
      }>('parish_announcements', `id=eq.${encodeURIComponent(req.params.id)}&limit=1`, { useAdmin: true });
      if (remote && remote[0]) {
        db.announcements.unshift({
          id: remote[0].id,
          title: remote[0].title,
          category: remote[0].category,
          publishedDate: remote[0].published_date,
          summary: remote[0].summary,
          body: remote[0].body,
          isUrgent: remote[0].is_urgent,
          published: remote[0].published,
        });
        idx = 0;
      }
    }
    if (idx === -1) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }
    db.announcements[idx] = {
      ...db.announcements[idx],
      title: req.body?.title !== undefined ? cleanText(req.body.title, 160) : db.announcements[idx].title,
      category:
        req.body?.category !== undefined ? cleanText(req.body.category, 80) : db.announcements[idx].category,
      publishedDate:
        req.body?.publishedDate !== undefined
          ? cleanText(req.body.publishedDate, 80)
          : db.announcements[idx].publishedDate,
      summary: req.body?.summary !== undefined ? cleanText(req.body.summary, 400) : db.announcements[idx].summary,
      body: req.body?.body !== undefined ? cleanText(req.body.body, 3000) : db.announcements[idx].body,
      isUrgent: typeof req.body?.isUrgent === 'boolean' ? req.body.isUrgent : db.announcements[idx].isUrgent,
      published: typeof req.body?.published === 'boolean' ? req.body.published : db.announcements[idx].published,
    };
    writeDb(db);
    const updated = db.announcements[idx];
    const sb = await syncToSupabase('parish_announcements', {
      id: updated.id,
      title: updated.title,
      category: updated.category,
      published_date: updated.publishedDate,
      summary: updated.summary,
      body: updated.body,
      is_urgent: updated.isUrgent,
      published: updated.published,
    });
    res.json({
      ...updated,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  app.delete('/api/admin/announcements/:id', requireAdmin, async (req, res) => {
    const db = readDb();
    db.announcements = db.announcements.filter((a) => a.id !== req.params.id);
    writeDb(db);
    const sb = await deleteFromSupabase('parish_announcements', req.params.id);
    res.json({
      deleted: true,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  // Admin Ministries CRUD
  app.post('/api/admin/ministries', requireAdmin, async (req, res) => {
    const name = cleanText(req.body?.name, 140);
    const category = req.body?.category as ParishMinistry['category'];
    const allowedCategories: ParishMinistry['category'][] = [
      'Liturgical',
      'Pious Society & Devotion',
      'Parish Organisation',
      'Formation & Charity',
    ];
    if (!name) {
      res.status(400).json({ error: 'Ministry name is required.' });
      return;
    }
    const item: ParishMinistry = {
      id: `min-${crypto.randomUUID().slice(0, 8)}`,
      name,
      category: allowedCategories.includes(category) ? category : 'Parish Organisation',
      meetingSchedule: cleanText(req.body?.meetingSchedule, 120) || 'Contact Parish Office',
      coordinator: cleanText(req.body?.coordinator, 120) || 'Parish Coordinator',
      description: cleanText(req.body?.description, 1000),
      contactInfo: cleanText(req.body?.contactInfo, 160),
    };
    const db = readDb();
    db.ministries.push(item);
    writeDb(db);
    const sb = await syncToSupabase('parish_ministries', {
      id: item.id,
      name: item.name,
      category: item.category,
      meeting_schedule: item.meetingSchedule,
      coordinator: item.coordinator,
      description: item.description,
      contact_info: item.contactInfo,
    });
    res.status(201).json({
      ...item,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  app.patch('/api/admin/ministries/:id', requireAdmin, async (req, res) => {
    const db = readDb();
    let idx = db.ministries.findIndex((m) => m.id === req.params.id);
    if (idx === -1 && isSupabaseAdminConfigured()) {
      const remote = await fetchFromSupabase<{
        id: string;
        name: string;
        category: ParishMinistry['category'];
        meeting_schedule: string;
        coordinator: string;
        description: string;
        contact_info: string;
      }>('parish_ministries', `id=eq.${encodeURIComponent(req.params.id)}&limit=1`, { useAdmin: true });
      if (remote && remote[0]) {
        db.ministries.push({
          id: remote[0].id,
          name: remote[0].name,
          category: remote[0].category,
          meetingSchedule: remote[0].meeting_schedule,
          coordinator: remote[0].coordinator,
          description: remote[0].description,
          contactInfo: remote[0].contact_info,
        });
        idx = db.ministries.length - 1;
      }
    }
    if (idx === -1) {
      res.status(404).json({ error: 'Ministry not found.' });
      return;
    }
    db.ministries[idx] = {
      ...db.ministries[idx],
      name: req.body?.name !== undefined ? cleanText(req.body.name, 140) : db.ministries[idx].name,
      category: req.body?.category !== undefined ? req.body.category : db.ministries[idx].category,
      meetingSchedule:
        req.body?.meetingSchedule !== undefined
          ? cleanText(req.body.meetingSchedule, 120)
          : db.ministries[idx].meetingSchedule,
      coordinator:
        req.body?.coordinator !== undefined
          ? cleanText(req.body.coordinator, 120)
          : db.ministries[idx].coordinator,
      description:
        req.body?.description !== undefined
          ? cleanText(req.body.description, 1000)
          : db.ministries[idx].description,
      contactInfo:
        req.body?.contactInfo !== undefined
          ? cleanText(req.body.contactInfo, 160)
          : db.ministries[idx].contactInfo,
    };
    writeDb(db);
    const updated = db.ministries[idx];
    const sb = await syncToSupabase('parish_ministries', {
      id: updated.id,
      name: updated.name,
      category: updated.category,
      meeting_schedule: updated.meetingSchedule,
      coordinator: updated.coordinator,
      description: updated.description,
      contact_info: updated.contactInfo,
    });
    res.json({
      ...updated,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  app.delete('/api/admin/ministries/:id', requireAdmin, async (req, res) => {
    const db = readDb();
    db.ministries = db.ministries.filter((m) => m.id !== req.params.id);
    writeDb(db);
    const sb = await deleteFromSupabase('parish_ministries', req.params.id);
    res.json({
      deleted: true,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  // Admin Prayer Requests & Enquiries status updates
  app.patch('/api/admin/prayer-requests/:id', requireAdmin, async (req, res) => {
    const db = readDb();
    let item = db.prayerRequests.find((p) => p.id === req.params.id);
    if (!item && isSupabaseAdminConfigured()) {
      const remote = await fetchFromSupabase<{
        id: string;
        name: string;
        email: string;
        category: string;
        intention: string;
        is_anonymous: boolean;
        status: PrayerRequest['status'];
        created_at: string;
      }>('prayer_requests', `id=eq.${encodeURIComponent(req.params.id)}&limit=1`, { useAdmin: true });
      if (remote && remote[0]) {
        item = {
          id: remote[0].id,
          name: remote[0].name,
          email: remote[0].email,
          category: remote[0].category,
          intention: remote[0].intention,
          isAnonymous: remote[0].is_anonymous,
          status: remote[0].status,
          createdAt: remote[0].created_at,
        };
        db.prayerRequests.unshift(item);
      }
    }
    if (!item) {
      res.status(404).json({ error: 'Prayer request not found.' });
      return;
    }
    const status = req.body?.status;
    let sb = { ok: true } as { ok: boolean; error?: string };
    if (status === 'Received' || status === 'Prayed For' || status === 'Archived') {
      item.status = status;
      writeDb(db);
      sb = await syncToSupabase('prayer_requests', {
        id: item.id,
        name: item.name,
        email: item.email,
        category: item.category,
        intention: item.intention,
        is_anonymous: item.isAnonymous,
        status: item.status,
        created_at: item.createdAt,
      });
    }
    res.json({
      ...item,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  app.delete('/api/admin/prayer-requests/:id', requireAdmin, async (req, res) => {
    const db = readDb();
    db.prayerRequests = db.prayerRequests.filter((p) => p.id !== req.params.id);
    writeDb(db);
    const sb = await deleteFromSupabase('prayer_requests', req.params.id);
    res.json({
      deleted: true,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
    const db = readDb();
    let item = db.enquiries.find((e) => e.id === req.params.id);
    if (!item && isSupabaseAdminConfigured()) {
      const remote = await fetchFromSupabase<{
        id: string;
        full_name: string;
        email: string;
        phone: string;
        enquiry_type: string;
        subject: string;
        message: string;
        status: ParishEnquiry['status'];
        created_at: string;
      }>('parish_enquiries', `id=eq.${encodeURIComponent(req.params.id)}&limit=1`, { useAdmin: true });
      if (remote && remote[0]) {
        item = {
          id: remote[0].id,
          fullName: remote[0].full_name,
          email: remote[0].email,
          phone: remote[0].phone,
          enquiryType: remote[0].enquiry_type,
          subject: remote[0].subject,
          message: remote[0].message,
          status: remote[0].status,
          createdAt: remote[0].created_at,
        };
        db.enquiries.unshift(item);
      }
    }
    if (!item) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    const status = req.body?.status;
    let sb = { ok: true } as { ok: boolean; error?: string };
    if (status === 'Pending' || status === 'Reviewed' || status === 'Responded') {
      item.status = status;
      writeDb(db);
      sb = await syncToSupabase('parish_enquiries', {
        id: item.id,
        full_name: item.fullName,
        email: item.email,
        phone: item.phone,
        enquiry_type: item.enquiryType,
        subject: item.subject,
        message: item.message,
        status: item.status,
        created_at: item.createdAt,
      });
    }
    res.json({
      ...item,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  app.delete('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
    const db = readDb();
    db.enquiries = db.enquiries.filter((e) => e.id !== req.params.id);
    writeDb(db);
    const sb = await deleteFromSupabase('parish_enquiries', req.params.id);
    res.json({
      deleted: true,
      supabaseSynced: sb.ok,
      supabaseError: sb.ok ? undefined : sb.error,
    });
  });

  return app;
}
