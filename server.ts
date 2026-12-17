import 'dotenv/config';
import express from 'express';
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
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'arvin-studio-api' });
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
