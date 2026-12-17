import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  computeGithubRoadmapProgress,
  normalizeGithubRepoInput,
  toPersianDigits,
  translateCommitToPersian,
} from './src/utils/portfolioLogic.ts';
import type {
  GitHubCommitSummary,
  GitHubMilestoneSummary,
  GitHubSyncSnapshot,
} from './src/types/portfolio.ts';

const PORT = 3000;
const SYNC_RATE_LIMIT = 30;
const SYNC_RATE_WINDOW_MS = 60_000;

/* ---------------------------------------------------------------------------
 * Self-hosted cloud store (Firebase replacement)
 * JSON-file persistence + scrypt password hashing + cookie sessions.
 * No external service: everything stays on this server.
 * ------------------------------------------------------------------------- */

const DATA_DIR = path.join(import.meta.dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'cloud-db.json');
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SESSION_COOKIE = 'studio_session';

interface CloudUserRecord {
  uid: string;
  email: string;
  passwordHash: string;
  salt: string;
  displayName: string;
  isAdmin: boolean;
  createdAt: string;
}

interface SessionRecord {
  token: string;
  uid: string;
  expiresAt: number;
}

interface StoredProject {
  id: string;
  ownerUid: string;
  data: Record<string, unknown>;
}

interface StoredTrackedProject {
  trackingCode: string;
  data: Record<string, unknown>;
}

interface CloudDb {
  users: CloudUserRecord[];
  sessions: SessionRecord[];
  projects: StoredProject[];
  trackedProjects: StoredTrackedProject[];
  studioConfig: { ownerUid: string; data: Record<string, unknown> } | null;
}

function loadCloudDb(): CloudDb {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CloudDb>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      trackedProjects: Array.isArray(parsed.trackedProjects) ? parsed.trackedProjects : [],
      studioConfig: parsed.studioConfig ?? null,
    };
  } catch {
    return { users: [], sessions: [], projects: [], trackedProjects: [], studioConfig: null };
  }
}

const cloudDb: CloudDb = loadCloudDb();

let saveDbTimer: ReturnType<typeof setTimeout> | null = null;

function persistCloudDb(): void {
  if (saveDbTimer) clearTimeout(saveDbTimer);
  saveDbTimer = setTimeout(() => {
    saveDbTimer = null;
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const tmp = `${DB_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(cloudDb), 'utf8');
      fs.renameSync(tmp, DB_FILE);
    } catch (error) {
      console.error('Failed to persist cloud DB:', error);
    }
  }, 150);
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function isAdminEmail(email: string): boolean {
  const adminEmails = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return adminEmails.includes(email.trim().toLowerCase());
}

function resolveAdminStatus(email: string): boolean {
  if (isAdminEmail(email)) return true;
  return cloudDb.users.length === 0;
}

/* ---------------------------------------------------------------------------
 * Automatic daily backups of the cloud DB into data/backups/ (keeps last 7).
 * ------------------------------------------------------------------------- */

const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const BACKUP_KEEP = 7;

function runBackup(): void {
  try {
    if (!fs.existsSync(DB_FILE)) return;
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    const today = new Date().toISOString().slice(0, 10);
    fs.copyFileSync(DB_FILE, path.join(BACKUP_DIR, `cloud-db-${today}.json`));
    const backups = fs
      .readdirSync(BACKUP_DIR)
      .filter((name) => name.startsWith('cloud-db-') && name.endsWith('.json'))
      .sort();
    for (const stale of backups.slice(0, Math.max(0, backups.length - BACKUP_KEEP))) {
      fs.unlinkSync(path.join(BACKUP_DIR, stale));
    }
  } catch (error) {
    console.error('Cloud DB backup failed:', error);
  }
}

function parseSessionCookie(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === SESSION_COOKIE) return decodeURIComponent(rest.join('='));
  }
  return null;
}

function getSessionUser(req: express.Request): CloudUserRecord | null {
  const token = parseSessionCookie(req.headers.cookie);
  if (!token) return null;
  const session = cloudDb.sessions.find((s) => s.token === token);
  if (!session || session.expiresAt < Date.now()) return null;
  return cloudDb.users.find((u) => u.uid === session.uid) ?? null;
}

function setSessionCookie(res: express.Response, token: string): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  );
}

function clearSessionCookie(res: express.Response): void {
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

function startSession(res: express.Response, uid: string): void {
  const token = crypto.randomBytes(32).toString('hex');
  cloudDb.sessions.push({ token, uid, expiresAt: Date.now() + SESSION_TTL_MS });
  cloudDb.sessions = cloudDb.sessions.filter((s) => s.expiresAt >= Date.now());
  persistCloudDb();
  setSessionCookie(res, token);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function publicUser(user: CloudUserRecord) {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    isAdmin: user.isAdmin,
  };
}

function str(value: unknown, max: number): string {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

function num(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function list(value: unknown, max: number): unknown[] {
  return Array.isArray(value) ? value.slice(0, max) : [];
}

function sanitizeProjectInput(raw: unknown, uid: string): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  const id = str(p.id, 128);
  const trackingCode = str(p.trackingCode, 32).toUpperCase();
  if (!/^[a-zA-Z0-9_\-]+$/.test(id) || !/^[A-Z0-9\-]{3,32}$/.test(trackingCode)) return null;
  const title = str(p.title, 180);
  if (!title) return null;
  const status = str(p.status, 40);
  if (!['در حال انجام', 'در انتظار تأیید', 'تحویل‌شده'].includes(status)) return null;
  return {
    id,
    ownerUid: uid,
    trackingCode,
    title,
    category: str(p.category, 120),
    clientName: str(p.clientName, 120),
    clientShort: str(p.clientShort, 80),
    description: str(p.description, 2000),
    status,
    progress: Math.min(100, Math.max(0, num(p.progress))),
    docsCount: num(p.docsCount),
    commentsCount: num(p.commentsCount),
    fileCount: num(p.fileCount),
    deadlineLabel: str(p.deadlineLabel, 80),
    daysRemaining: typeof p.daysRemaining === 'number' ? p.daysRemaining : null,
    isUrgent: p.isUrgent === true,
    featured: p.featured === true,
    accent: str(p.accent, 40) || 'magenta',
    coverImage: str(p.coverImage, 500),
    team: list(p.team, 12),
    extraTeamCount: num(p.extraTeamCount),
    stages: list(p.stages, 12),
    files: list(p.files, 30),
    activities: list(p.activities, 30),
    githubRepo: str(p.githubRepo, 160),
    githubLastSyncedAt: str(p.githubLastSyncedAt, 80),
    githubSuggestedProgress: Math.min(100, Math.max(0, num(p.githubSuggestedProgress))),
    githubSync: p.githubSync && typeof p.githubSync === 'object' ? p.githubSync : null,
    estimatedBudgetToman: num(p.estimatedBudgetToman),
    billingMilestones: list(p.billingMilestones, 12),
  };
}

const syncRateWindow = new Map<string, number[]>();

function isSyncRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (syncRateWindow.get(ip) ?? []).filter((t) => now - t < SYNC_RATE_WINDOW_MS);
  hits.push(now);
  syncRateWindow.set(ip, hits);
  if (syncRateWindow.size > 10_000) {
    for (const [key, times] of syncRateWindow) {
      if (times.every((t) => now - t >= SYNC_RATE_WINDOW_MS)) {
        syncRateWindow.delete(key);
      }
    }
  }
  return hits.length > SYNC_RATE_LIMIT;
}

async function fetchGithubJson<T>(url: string, headers: Record<string, string>): Promise<{ ok: boolean; status: number; data: T | null }> {
  const response = await fetch(url, { headers });
  if (!response.ok) {
    return { ok: false, status: response.status, data: null };
  }
  const data = (await response.json()) as T;
  return { ok: true, status: response.status, data };
}

async function startServer() {
  runBackup();
  setInterval(runBackup, 24 * 60 * 60 * 1000);

  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'arvin-studio-api' });
  });

  app.post('/api/auth/register', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = str(body.email, 254).trim().toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const displayName = str(body.displayName, 120).trim() || email.split('@')[0];

    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'ایمیل معتبر نیست.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' });
      return;
    }
    if (cloudDb.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'با این ایمیل قبلاً حساب ساخته شده است.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const user: CloudUserRecord = {
      uid: crypto.randomUUID(),
      email,
      passwordHash: hashPassword(password, salt),
      salt,
      displayName,
      isAdmin: resolveAdminStatus(email),
      createdAt: new Date().toISOString(),
    };
    cloudDb.users.push(user);
    persistCloudDb();
    startSession(res, user.uid);
    res.json({ user: publicUser(user) });
  });

  app.post('/api/auth/login', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = str(body.email, 254).trim().toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const user = cloudDb.users.find((u) => u.email === email);
    if (!user || hashPassword(password, user.salt) !== user.passwordHash) {
      res.status(401).json({ error: 'ایمیل یا رمز عبور اشتباه است.' });
      return;
    }
    startSession(res, user.uid);
    res.json({ user: publicUser(user) });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = parseSessionCookie(req.headers.cookie);
    if (token) {
      cloudDb.sessions = cloudDb.sessions.filter((s) => s.token !== token);
      persistCloudDb();
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', (req, res) => {
    const user = getSessionUser(req);
    res.json({ user: user ? publicUser(user) : null });
  });

  app.get('/api/cloud/config', (_req, res) => {
    res.json(cloudDb.studioConfig ? cloudDb.studioConfig.data : null);
  });

  app.get('/api/cloud/projects', (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'ابتدا وارد حساب خود شوید.' });
      return;
    }
    res.json(
      cloudDb.projects
        .filter((p) => p.ownerUid === user.uid)
        .slice(0, 30)
        .map((p) => p.data)
    );
  });

  app.post('/api/cloud/sync', (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'ابتدا وارد حساب خود شوید.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const incomingProjects = Array.isArray(body.projects) ? body.projects.slice(0, 20) : [];
    const sanitized: Record<string, unknown>[] = [];
    for (const raw of incomingProjects) {
      const project = sanitizeProjectInput(raw, user.uid);
      if (project) sanitized.push(project);
    }

    cloudDb.projects = cloudDb.projects.filter(
      (p) => p.ownerUid !== user.uid && !sanitized.some((s) => s.id === p.id)
    );
    for (const project of sanitized) {
      cloudDb.projects.push({
        id: String(project.id),
        ownerUid: user.uid,
        data: project,
      });
      const trackingCode = String(project.trackingCode);
      const tracked = { ...project };
      delete tracked.clientName;
      delete tracked.docsCount;
      delete tracked.commentsCount;
      delete tracked.fileCount;
      delete tracked.isUrgent;
      delete tracked.featured;
      delete tracked.team;
      delete tracked.extraTeamCount;
      cloudDb.trackedProjects = [
        ...cloudDb.trackedProjects.filter((t) => t.trackingCode !== trackingCode),
        { trackingCode, data: tracked },
      ];
    }

    if (user.isAdmin) {
      cloudDb.studioConfig = {
        ownerUid: user.uid,
        data: {
          tariffConfig:
            body.tariffConfig && typeof body.tariffConfig === 'object' ? body.tariffConfig : null,
          profile: body.profile && typeof body.profile === 'object' ? body.profile : null,
          caseStudies: list(body.caseStudies, 24),
          mediaShowcase: list(body.mediaShowcase, 24),
        },
      };
    }

    persistCloudDb();
    res.json({ count: sanitized.length });
  });

  app.get('/api/track/:code', (req, res) => {
    const code = String(req.params.code ?? '').trim().toUpperCase();
    if (!/^[A-Z0-9\-]{3,32}$/.test(code)) {
      res.status(400).json({ error: 'کد پیگیری معتبر نیست.' });
      return;
    }
    const tracked = cloudDb.trackedProjects.find((t) => t.trackingCode === code);
    if (!tracked) {
      res.status(404).json({ error: 'پروژه‌ای با این کد پیگیری یافت نشد.' });
      return;
    }
    res.json(tracked.data);
  });

  app.get('/api/github/sync', async (req, res) => {
    const clientIp = req.ip ?? 'unknown';
    if (isSyncRateLimited(clientIp)) {
      res.status(429).json({
        error: 'تعداد درخواست‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.',
      });
      return;
    }

    const rawRepo = typeof req.query.repo === 'string' ? req.query.repo : '';
    const repoSlug = normalizeGithubRepoInput(rawRepo);

    if (!repoSlug) {
      res.status(400).json({
        error: 'فرمت مخزن گیت‌هاب معتبر نیست. مثال صحیح: owner/repo یا لینک مخزن گیت‌هاب',
      });
      return;
    }

    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'Arvin-Rad-Portfolio-Studio/1.0',
    };
    const token = process.env.GITHUB_TOKEN?.trim();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const repoResult = await fetchGithubJson<{
        full_name: string;
        description: string | null;
        default_branch: string;
        stargazers_count: number;
        open_issues_count: number;
        language: string | null;
        html_url: string;
        pushed_at: string;
      }>(`https://api.github.com/repos/${repoSlug}`, headers);

      if (!repoResult.ok || !repoResult.data) {
        const errorMsg =
          repoResult.status === 404
            ? `مخزن «${repoSlug}» در گیت‌هاب یافت نشد یا خصوصی است.`
            : 'ارتباط با API گیت‌هاب با محدودیت مواجه شد. کمی بعد دوباره تلاش کنید.';
        res.status(repoResult.status === 404 ? 404 : 502).json({ error: errorMsg });
        return;
      }

      const [commitsResult, milestonesResult, branchesResult] = await Promise.all([
        fetchGithubJson<
          Array<{
            sha: string;
            html_url: string;
            commit: {
              message: string;
              author?: { name?: string; date?: string };
            };
          }>
        >(`https://api.github.com/repos/${repoSlug}/commits?per_page=8`, headers),
        fetchGithubJson<
          Array<{
            id: number;
            title: string;
            open_issues: number;
            closed_issues: number;
            state: 'open' | 'closed';
          }>
        >(`https://api.github.com/repos/${repoSlug}/milestones?state=all&per_page=10`, headers),
        fetchGithubJson<Array<{ name: string }>>(
          `https://api.github.com/repos/${repoSlug}/branches?per_page=10`,
          headers
        ),
      ]);

      const commits: GitHubCommitSummary[] = (commitsResult.data ?? []).map((item) => {
        const firstLine = (item.commit?.message || '').split('\n')[0] || 'Code update';
        return {
          sha: item.sha,
          shortSha: item.sha.slice(0, 7),
          rawMessage: firstLine,
          persianSummary: translateCommitToPersian(firstLine),
          author: item.commit?.author?.name || 'Developer',
          dateIso: item.commit?.author?.date || repoResult.data!.pushed_at,
          url: item.html_url,
        };
      });

      const milestones: GitHubMilestoneSummary[] = (milestonesResult.data ?? []).map((m) => ({
        id: m.id,
        title: m.title,
        openIssues: m.open_issues,
        closedIssues: m.closed_issues,
        state: m.state,
      }));

      const now = new Date();
      const timeFormatted = `${toPersianDigits(
        String(now.getHours()).padStart(2, '0')
      )}:${toPersianDigits(String(now.getMinutes()).padStart(2, '0'))}`;

      const suggestedProgress = computeGithubRoadmapProgress(milestones, commits.length, 55);

      const snapshot: GitHubSyncSnapshot = {
        repo: repoSlug,
        fullName: repoResult.data.full_name,
        description: repoResult.data.description || '',
        defaultBranch: repoResult.data.default_branch,
        branchesCount: branchesResult.data?.length ?? 1,
        stars: repoResult.data.stargazers_count,
        openIssues: repoResult.data.open_issues_count,
        language: repoResult.data.language || 'TypeScript',
        htmlUrl: repoResult.data.html_url,
        pushedAt: repoResult.data.pushed_at,
        syncedAt: timeFormatted,
        suggestedProgress,
        commits,
        milestones,
      };

      res.json(snapshot);
    } catch {
      res.status(502).json({
        error: 'خطای شبکه در ارتباط با سرورهای گیت‌هاب.',
      });
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

void startServer();
