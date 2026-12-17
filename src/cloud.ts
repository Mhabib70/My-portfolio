import type {
  CaseStudy,
  DesignerProfile,
  MediaShowcaseItem,
  Project,
  TariffConfig,
} from './types/portfolio';

/**
 * Self-hosted cloud client (Firebase replacement).
 * Talks to the Express server in server.ts — no external service,
 * no third-party SDK, works without sanctions workarounds.
 */

export type CloudUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
  isAdmin: boolean;
};

type AuthListener = (user: CloudUser | null) => void;

const authListeners = new Set<AuthListener>();
let currentUser: CloudUser | null = null;
let authChecked = false;

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      credentials: 'same-origin',
      headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
      ...init,
    });
  } catch {
    throw new Error('ارتباط با سرور برقرار نشد. اتصال اینترنت یا سرور را بررسی کنید.');
  }
  const payload = (await response.json().catch(() => null)) as
    | (T & { error?: string })
    | null;
  if (!response.ok) {
    throw new Error(payload?.error ?? 'درخواست با خطا مواجه شد.');
  }
  return payload as T;
}

function notifyAuthListeners(): void {
  for (const listener of authListeners) {
    listener(currentUser);
  }
}

export function subscribeAuth(callback: AuthListener): () => void {
  authListeners.add(callback);
  if (authChecked) {
    callback(currentUser);
  } else {
    api<{ user: CloudUser | null }>('/api/auth/me')
      .then((result) => {
        currentUser = result.user;
      })
      .catch(() => {
        currentUser = null;
      })
      .finally(() => {
        authChecked = true;
        notifyAuthListeners();
      });
  }
  return () => {
    authListeners.delete(callback);
  };
}

export async function registerWithCredentials(
  email: string,
  password: string,
  displayName: string
): Promise<CloudUser> {
  const result = await api<{ user: CloudUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, displayName }),
  });
  currentUser = result.user;
  notifyAuthListeners();
  return result.user;
}

export async function signInWithCredentials(
  email: string,
  password: string
): Promise<CloudUser> {
  const result = await api<{ user: CloudUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  currentUser = result.user;
  notifyAuthListeners();
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await api('/api/auth/logout', { method: 'POST' });
  currentUser = null;
  notifyAuthListeners();
}

export async function fetchPublicStudioConfig(): Promise<{
  tariffConfig?: TariffConfig;
  profile?: DesignerProfile;
  caseStudies?: CaseStudy[];
  mediaShowcase?: MediaShowcaseItem[];
} | null> {
  return api('/api/cloud/config');
}

export function subscribeUserProjects(
  _uid: string,
  onData: (projects: Project[]) => void
): () => void {
  const load = () => {
    fetchUserProjectsOnce(_uid)
      .then((projects) => {
        if (projects.length > 0) onData(projects);
      })
      .catch(() => {
        // Offline or signed out; retry on next tick
      });
  };
  load();
  const timer = setInterval(load, 60_000);
  return () => clearInterval(timer);
}

export async function fetchUserProjectsOnce(uid: string): Promise<Project[]> {
  void uid;
  return api<Project[]>('/api/cloud/projects');
}

export async function syncStudioStateToCloud(params: {
  projects: Project[];
  tariffConfig: unknown;
  profile: unknown;
  caseStudies: unknown[];
  mediaShowcase: unknown[];
}): Promise<number> {
  const result = await api<{ count: number }>('/api/cloud/sync', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  return result.count;
}

export async function lookupTrackedProjectInCloud(code: string): Promise<Project | null> {
  const cleaned = code.trim().toUpperCase();
  if (!cleaned) return null;
  const raw = await api<Partial<Project> & { trackingCode?: string }>(
    `/api/track/${encodeURIComponent(cleaned)}`
  );
  const trackingCode = raw.trackingCode || cleaned;
  return {
    id: raw.id || `tracked-${trackingCode}`,
    trackingCode,
    title: raw.title || 'پروژه استودیو',
    category: raw.category || 'طراحی دیجیتال',
    clientName: raw.clientShort || 'کارفرما',
    clientShort: raw.clientShort || 'کارفرما',
    description: raw.description || '',
    status: raw.status || 'در حال انجام',
    progress: raw.progress ?? 50,
    docsCount: raw.files?.length ?? 0,
    commentsCount: 0,
    fileCount: raw.files?.length ?? 0,
    deadlineLabel: raw.deadlineLabel || '',
    featured: false,
    accent: 'magenta',
    coverImage: raw.coverImage || '',
    team: [],
    extraTeamCount: 0,
    stages: raw.stages || [],
    files: raw.files || [],
    activities: raw.activities || [],
    githubRepo: raw.githubRepo,
    githubLastSyncedAt: raw.githubLastSyncedAt,
    githubSuggestedProgress: raw.githubSuggestedProgress,
    githubSync: raw.githubSync,
    estimatedBudgetToman: raw.estimatedBudgetToman,
    billingMilestones: raw.billingMilestones,
  } as Project;
}
