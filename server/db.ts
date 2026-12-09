import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type {
  ParishAnnouncement,
  ParishContent,
  ParishEnquiry,
  ParishEvent,
  ParishMinistry,
  PrayerRequest,
} from '../src/types/parish.ts';
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_ENQUIRIES,
  DEFAULT_EVENTS,
  DEFAULT_MINISTRIES,
  DEFAULT_PARISH_CONTENT,
  DEFAULT_PRAYER_REQUESTS,
} from './seed.ts';

export interface AdminAuthRecord {
  salt: string;
  passwordHash: string;
  claimedAt: string;
}

export interface ParishDatabase {
  content: ParishContent;
  events: ParishEvent[];
  announcements: ParishAnnouncement[];
  ministries: ParishMinistry[];
  prayerRequests: PrayerRequest[];
  enquiries: ParishEnquiry[];
  adminAuth: AdminAuthRecord | null;
}

export const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const BUNDLED_STORE_PATH = path.resolve(process.cwd(), 'data', 'parish-store.json');
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'parish-data')
  : path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'parish-store.json');

function createInitialDb(): ParishDatabase {
  return {
    content: structuredClone(DEFAULT_PARISH_CONTENT),
    events: structuredClone(DEFAULT_EVENTS),
    announcements: structuredClone(DEFAULT_ANNOUNCEMENTS),
    ministries: structuredClone(DEFAULT_MINISTRIES),
    prayerRequests: structuredClone(DEFAULT_PRAYER_REQUESTS),
    enquiries: structuredClone(DEFAULT_ENQUIRIES),
    adminAuth: null,
  };
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readDb(): ParishDatabase {
  const sourcePath = fs.existsSync(STORE_PATH)
    ? STORE_PATH
    : fs.existsSync(BUNDLED_STORE_PATH)
      ? BUNDLED_STORE_PATH
      : null;

  if (!sourcePath) {
    const initial = createInitialDb();
    writeDb(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(sourcePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ParishDatabase>;
    return {
      content: parsed.content ?? structuredClone(DEFAULT_PARISH_CONTENT),
      events: Array.isArray(parsed.events) ? parsed.events : structuredClone(DEFAULT_EVENTS),
      announcements: Array.isArray(parsed.announcements)
        ? parsed.announcements
        : structuredClone(DEFAULT_ANNOUNCEMENTS),
      ministries: Array.isArray(parsed.ministries)
        ? parsed.ministries
        : structuredClone(DEFAULT_MINISTRIES),
      prayerRequests: Array.isArray(parsed.prayerRequests)
        ? parsed.prayerRequests
        : structuredClone(DEFAULT_PRAYER_REQUESTS),
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      adminAuth: parsed.adminAuth ?? null,
    };
  } catch (err) {
    console.warn('Failed to read parish store, restoring defaults:', err);
    return createInitialDb();
  }
}

export function writeDb(db: ParishDatabase): void {
  try {
    ensureDataDir();
    const tempPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tempPath, STORE_PATH);
  } catch (err) {
    console.warn('Local store write skipped:', err instanceof Error ? err.message : err);
  }
}

export interface SupabaseOpResult {
  ok: boolean;
  status?: number;
  error?: string;
  skipped?: boolean;
}

function cleanEnvSecret(value?: string): string | null {
  if (!value) return null;
  let cleaned = value.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  if (/^Bearer\s+/i.test(cleaned)) {
    cleaned = cleaned.replace(/^Bearer\s+/i, '').trim();
  }
  return cleaned || null;
}

function getEnvCaseInsensitive(targetName: string, validator?: (val: string) => boolean): string | null {
  const exact = cleanEnvSecret(process.env[targetName]);
  if (exact && (!validator || validator(exact))) {
    return exact;
  }

  const lowerTarget = targetName.toLowerCase();
  let fallback: string | null = exact;
  for (const [key, rawVal] of Object.entries(process.env)) {
    if (key.toLowerCase() === lowerTarget) {
      const cleaned = cleanEnvSecret(rawVal);
      if (!cleaned) continue;
      if (!validator || validator(cleaned)) {
        return cleaned;
      }
      if (!fallback) fallback = cleaned;
    }
  }
  return fallback;
}

function looksLikeServiceRoleKey(val: string): boolean {
  if (val.startsWith('sb_secret_')) return val.length > 15;
  const parts = val.split('.');
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as { role?: string };
    return payload.role === 'service_role';
  } catch {
    return false;
  }
}

// Normalize Supabase REST base URL (handles both https://<ref>.supabase.co and .../rest/v1/)
function getSupabaseRestBase(): string | null {
  const rawUrl =
    getEnvCaseInsensitive('SUPABASE_URL') || getEnvCaseInsensitive('VITE_SUPABASE_URL');
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const cleanOrigin = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
    return `${cleanOrigin}/rest/v1`;
  } catch {
    return null;
  }
}

function getSupabaseAnonKey(): string | null {
  return (
    getEnvCaseInsensitive('SUPABASE_ANON_KEY') ||
    getEnvCaseInsensitive('VITE_SUPABASE_ANON_KEY')
  );
}

function getSupabasePublicKey(): string | null {
  return getSupabaseAnonKey() || getSupabaseAdminKey();
}

function getSupabaseAdminKey(): string | null {
  return getEnvCaseInsensitive('SUPABASE_SERVICE_ROLE_KEY', looksLikeServiceRoleKey);
}

function isJwtToken(token: string): boolean {
  return token.split('.').length === 3;
}

function buildSupabaseHeaders(key: string, extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: key,
    ...extra,
  };
  // PostgREST expects a 3-part JWT in Authorization; Supabase sb_secret_* / sb_publishable_* keys use apikey only
  if (isJwtToken(key)) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseRestBase() && getSupabasePublicKey());
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(getSupabaseRestBase() && getSupabaseAdminKey());
}

async function parseSupabaseError(res: globalThis.Response): Promise<string> {
  let bodyText = '';
  try {
    bodyText = await res.text();
  } catch {
    return `Supabase request failed (HTTP ${res.status}).`;
  }

  let parsedMessage = bodyText;
  let code = '';
  try {
    const json = JSON.parse(bodyText) as { message?: string; hint?: string; code?: string };
    code = json.code || '';
    parsedMessage = json.message || bodyText;
  } catch {
    // Keep raw text fallback
  }

  if (
    res.status === 404 ||
    code === 'PGRST205' ||
    code === '42P01' ||
    /does not exist|could not find the table/i.test(parsedMessage)
  ) {
    return 'Supabase tables were not found. Run supabase/schema.sql in your Supabase SQL Editor first.';
  }

  if (/permission denied for (table|schema|relation)/i.test(parsedMessage)) {
    return `Supabase denied table access (HTTP ${res.status}: ${parsedMessage}). Run the updated supabase/schema.sql (with the GRANT statements at the bottom) in your Supabase SQL Editor.`;
  }

  if (/invalid api key|no api key|jwt/i.test(parsedMessage)) {
    return `Supabase rejected the API key (HTTP ${res.status}: ${parsedMessage}). Replace SUPABASE_SERVICE_ROLE_KEY in Settings -> Secrets with the full service_role (or sb_secret) key from Supabase Project Settings -> API.`;
  }

  if (
    res.status === 401 ||
    res.status === 403 ||
    code === '42501' ||
    /row-level security|permission denied/i.test(parsedMessage)
  ) {
    return `Supabase blocked the request (HTTP ${res.status}: ${parsedMessage}). Ensure SUPABASE_SERVICE_ROLE_KEY is set in Settings -> Secrets and the updated supabase/schema.sql has been executed.`;
  }

  return parsedMessage ? `Supabase error: ${parsedMessage}` : `Supabase request failed (HTTP ${res.status}).`;
}

export async function checkSupabaseSchema(): Promise<{
  urlConfigured: boolean;
  adminConfigured: boolean;
  schemaReady: boolean;
  error?: string;
}> {
  const baseUrl = getSupabaseRestBase();
  const anonKey = getSupabaseAnonKey();
  const adminKey = getSupabaseAdminKey();
  const publicKey = anonKey || adminKey;
  const urlConfigured = Boolean(baseUrl && publicKey);
  const adminConfigured = Boolean(baseUrl && adminKey);

  if (!urlConfigured || !baseUrl || !publicKey) {
    return {
      urlConfigured: false,
      adminConfigured: false,
      schemaReady: false,
      error: 'SUPABASE_URL and SUPABASE_ANON_KEY are not configured in Settings -> Secrets.',
    };
  }

  const issues: string[] = [];
  let schemaReady = true;

  if (anonKey) {
    try {
      const anonRes = await fetch(`${baseUrl}/parish_settings?select=id&limit=1`, {
        headers: buildSupabaseHeaders(anonKey),
      });
      if (!anonRes.ok) {
        schemaReady = false;
        issues.push(await parseSupabaseError(anonRes));
      }
    } catch (err) {
      schemaReady = false;
      issues.push(err instanceof Error ? `Unable to reach Supabase: ${err.message}` : 'Unable to reach Supabase.');
    }
  }

  if (!adminKey) {
    issues.push(
      'SUPABASE_SERVICE_ROLE_KEY is missing in Settings -> Secrets. Admin edits cannot write to Supabase until it is added.'
    );
  } else {
    try {
      const adminRes = await fetch(`${baseUrl}/parish_settings?select=id&limit=1`, {
        headers: buildSupabaseHeaders(adminKey),
      });
      if (!adminRes.ok) {
        schemaReady = false;
        const adminErr = await parseSupabaseError(adminRes);
        if (!issues.includes(adminErr)) {
          issues.push(adminErr);
        }
      }
    } catch (err) {
      schemaReady = false;
      const netErr = err instanceof Error ? `Unable to reach Supabase: ${err.message}` : 'Unable to reach Supabase.';
      if (!issues.includes(netErr)) {
        issues.push(netErr);
      }
    }
  }

  return {
    urlConfigured,
    adminConfigured,
    schemaReady,
    error: issues.length > 0 ? issues.join(' ') : undefined,
  };
}

export async function fetchFromSupabase<T>(
  table: string,
  query = 'select=*',
  options: { useAdmin?: boolean } = {}
): Promise<T[] | null> {
  const baseUrl = getSupabaseRestBase();
  const key = options.useAdmin ? getSupabaseAdminKey() : getSupabasePublicKey();
  if (!baseUrl || !key) return null;

  try {
    const res = await fetch(`${baseUrl}/${encodeURIComponent(table)}?${query}`, {
      headers: buildSupabaseHeaders(key),
    });
    if (!res.ok) {
      return null;
    }
    const rows = (await res.json()) as unknown;
    return Array.isArray(rows) ? (rows as T[]) : null;
  } catch {
    return null;
  }
}

export async function syncToSupabase(
  table: string,
  payload: unknown,
  options: { allowAnon?: boolean; upsert?: boolean } = {}
): Promise<SupabaseOpResult> {
  const baseUrl = getSupabaseRestBase();
  if (!baseUrl) {
    return { ok: false, skipped: true, error: 'SUPABASE_URL is not configured.' };
  }

  const key = options.allowAnon ? getSupabasePublicKey() : getSupabaseAdminKey();
  if (!key) {
    return {
      ok: false,
      skipped: true,
      error: options.allowAnon
        ? 'SUPABASE_ANON_KEY is not configured.'
        : 'SUPABASE_SERVICE_ROLE_KEY is not set in Settings -> Secrets; change was saved locally only.',
    };
  }

  // Public anon inserts only have INSERT RLS policies, so avoid merge-duplicates (which requires SELECT/UPDATE RLS)
  const useUpsert = options.allowAnon ? Boolean(options.upsert) : options.upsert !== false;
  const url = useUpsert
    ? `${baseUrl}/${encodeURIComponent(table)}?on_conflict=id`
    : `${baseUrl}/${encodeURIComponent(table)}`;
  const preferHeader = useUpsert ? 'resolution=merge-duplicates,return=minimal' : 'return=minimal';

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: buildSupabaseHeaders(key, {
        'Content-Type': 'application/json',
        Prefer: preferHeader,
      }),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const error = await parseSupabaseError(res);
      console.warn(`Supabase sync warning for ${table} (${res.status}): ${error}`);
      return { ok: false, status: res.status, error };
    }

    return { ok: true, status: res.status };
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Network error reaching Supabase.';
    console.warn(`Supabase sync warning for ${table}:`, error);
    return { ok: false, error };
  }
}

export async function deleteFromSupabase(table: string, id: string): Promise<SupabaseOpResult> {
  const baseUrl = getSupabaseRestBase();
  if (!baseUrl) {
    return { ok: false, skipped: true, error: 'SUPABASE_URL is not configured.' };
  }
  const key = getSupabaseAdminKey();
  if (!key) {
    return {
      ok: false,
      skipped: true,
      error: 'SUPABASE_SERVICE_ROLE_KEY is not set in Settings -> Secrets; deletion applied locally only.',
    };
  }

  try {
    const res = await fetch(`${baseUrl}/${encodeURIComponent(table)}?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: buildSupabaseHeaders(key, {
        Prefer: 'return=minimal',
      }),
    });
    if (!res.ok) {
      const error = await parseSupabaseError(res);
      console.warn(`Supabase delete warning for ${table} (${res.status}): ${error}`);
      return { ok: false, status: res.status, error };
    }
    return { ok: true, status: res.status };
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Network error reaching Supabase.';
    console.warn(`Supabase delete warning for ${table}:`, error);
    return { ok: false, error };
  }
}

export async function syncAllToSupabase(db: ParishDatabase): Promise<{
  ok: boolean;
  syncedCounts: Record<string, number>;
  error?: string;
}> {
  const syncedCounts: Record<string, number> = {};

  const steps: Array<{ table: string; rows: unknown }> = [
    {
      table: 'parish_settings',
      rows: {
        id: 'default',
        content: db.content,
        updated_at: new Date().toISOString(),
      },
    },
    {
      table: 'parish_events',
      rows: db.events.map((e) => ({
        id: e.id,
        title: e.title,
        event_date: e.date,
        event_time: e.time,
        venue: e.venue,
        category: e.category,
        description: e.description,
        image_url: e.imageUrl,
        published: e.published,
      })),
    },
    {
      table: 'parish_announcements',
      rows: db.announcements.map((a) => ({
        id: a.id,
        title: a.title,
        category: a.category,
        published_date: a.publishedDate,
        summary: a.summary,
        body: a.body,
        is_urgent: a.isUrgent,
        published: a.published,
      })),
    },
    {
      table: 'parish_ministries',
      rows: db.ministries.map((m) => ({
        id: m.id,
        name: m.name,
        category: m.category,
        meeting_schedule: m.meetingSchedule,
        coordinator: m.coordinator,
        description: m.description,
        contact_info: m.contactInfo,
      })),
    },
    {
      table: 'prayer_requests',
      rows: db.prayerRequests.map((p) => ({
        id: p.id,
        name: p.name,
        email: p.email,
        category: p.category,
        intention: p.intention,
        is_anonymous: p.isAnonymous,
        status: p.status,
        created_at: p.createdAt,
      })),
    },
    {
      table: 'parish_enquiries',
      rows: db.enquiries.map((q) => ({
        id: q.id,
        full_name: q.fullName,
        email: q.email,
        phone: q.phone,
        enquiry_type: q.enquiryType,
        subject: q.subject,
        message: q.message,
        status: q.status,
        created_at: q.createdAt,
      })),
    },
  ];

  for (const step of steps) {
    if (Array.isArray(step.rows) && step.rows.length === 0) {
      syncedCounts[step.table] = 0;
      continue;
    }
    const result = await syncToSupabase(step.table, step.rows);
    if (!result.ok) {
      return { ok: false, syncedCounts, error: result.error };
    }
    syncedCounts[step.table] = Array.isArray(step.rows) ? step.rows.length : 1;
  }

  return { ok: true, syncedCounts };
}

export function hashPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPasswordAgainstHash(password: string, record: AdminAuthRecord): boolean {
  const { hash } = hashPassword(password, record.salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(record.passwordHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyPlaintextConstantTime(input: string, expected: string): boolean {
  const hashA = crypto.createHash('sha256').update(input).digest();
  const hashB = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

let cachedFallbackSecret: string | null = null;

export function getSessionSecret(): string {
  const explicit = cleanEnvSecret(process.env.SESSION_SECRET);
  if (explicit) return explicit;
  const adminKey = getSupabaseAdminKey();
  if (adminKey) {
    return crypto.createHash('sha256').update(`${adminKey}:parish-admin-session`).digest('hex');
  }
  if (!cachedFallbackSecret) {
    cachedFallbackSecret = crypto.randomBytes(32).toString('hex');
  }
  return cachedFallbackSecret;
}

export async function getAdminAuth(db: ParishDatabase): Promise<AdminAuthRecord | null> {
  if (isSupabaseAdminConfigured()) {
    const rows = await fetchFromSupabase<{
      id: string;
      salt: string;
      password_hash: string;
      claimed_at: string;
    }>('parish_admin_auth', 'id=eq.default&limit=1', { useAdmin: true });
    if (rows && rows[0]?.salt && rows[0]?.password_hash) {
      return {
        salt: rows[0].salt,
        passwordHash: rows[0].password_hash,
        claimedAt: rows[0].claimed_at || new Date().toISOString(),
      };
    }
  }
  return db.adminAuth;
}

export async function saveAdminAuth(db: ParishDatabase, record: AdminAuthRecord): Promise<void> {
  db.adminAuth = record;
  writeDb(db);
  if (isSupabaseAdminConfigured()) {
    await syncToSupabase('parish_admin_auth', {
      id: 'default',
      salt: record.salt,
      password_hash: record.passwordHash,
      claimed_at: record.claimedAt,
    });
  }
}

export async function saveMediaToSupabase(
  id: string,
  mimeType: string,
  dataBase64: string
): Promise<boolean> {
  if (!isSupabaseAdminConfigured()) return false;
  const res = await syncToSupabase('parish_media', {
    id,
    mime_type: mimeType,
    data_base64: dataBase64,
    created_at: new Date().toISOString(),
  });
  return res.ok;
}

export async function readMediaFromSupabase(
  id: string
): Promise<{ mimeType: string; buffer: Buffer } | null> {
  if (!isSupabaseConfigured()) return null;
  const rows = await fetchFromSupabase<{
    id: string;
    mime_type: string;
    data_base64: string;
  }>('parish_media', `id=eq.${encodeURIComponent(id)}&limit=1`);
  if (!rows || !rows[0]?.data_base64 || !rows[0]?.mime_type) return null;
  try {
    return {
      mimeType: rows[0].mime_type,
      buffer: Buffer.from(rows[0].data_base64, 'base64'),
    };
  } catch {
    return null;
  }
}

