import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type {
  CaseStudy,
  DesignerProfile,
  MediaShowcaseItem,
  Project,
  TariffConfig,
} from './types/portfolio';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
} as const;

export type OperationTypeValue = (typeof OperationType)[keyof typeof OperationType];

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationTypeValue;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationTypeValue,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firebase client appears offline. Verify firebase-applet-config.json.');
    }
  }
}

void testConnection();

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  const user = cred.user;

  try {
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      displayName: user.displayName || 'کاربر استودیو',
      photoURL: user.photoURL || '',
      updatedAt: serverTimestamp(),
    });
    if (user.email) {
      await setDoc(doc(db, 'users', user.uid, 'private', 'info'), {
        uid: user.uid,
        email: user.email,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }

  return user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

function sanitizeTrackedProjectPayload(project: Project, ownerUid: string) {
  return {
    id: project.id,
    trackingCode: project.trackingCode.toUpperCase(),
    ownerUid,
    title: project.title.slice(0, 180),
    category: project.category.slice(0, 100),
    clientShort: project.clientShort.slice(0, 80),
    description: project.description.slice(0, 2000),
    status: project.status,
    progress: project.progress,
    deadlineLabel: project.deadlineLabel.slice(0, 80),
    daysRemaining: project.daysRemaining ?? null,
    coverImage: project.coverImage.slice(0, 500),
    stages: project.stages.slice(0, 12),
    files: project.files.slice(0, 30),
    activities: project.activities.slice(0, 30),
    githubRepo: project.githubRepo ?? '',
    githubLastSyncedAt: project.githubLastSyncedAt ?? '',
    githubSuggestedProgress: project.githubSuggestedProgress ?? 0,
    githubSync: project.githubSync ?? null,
    estimatedBudgetToman: project.estimatedBudgetToman ?? 0,
    billingMilestones: (project.billingMilestones ?? []).slice(0, 12),
    updatedAt: serverTimestamp(),
  };
}

export async function syncStudioStateToCloud(params: {
  projects: Project[];
  tariffConfig: TariffConfig;
  profile: DesignerProfile;
  caseStudies: CaseStudy[];
  mediaShowcase: MediaShowcaseItem[];
}): Promise<number> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('ابتدا با حساب گوگل وارد شوید تا همگام‌سازی ابری انجام شود.');
  }

  const batch = writeBatch(db);
  const slicedProjects = params.projects.slice(0, 20);

  for (const project of slicedProjects) {
    const projectRef = doc(db, 'projects', project.id);
    batch.set(projectRef, {
      ...project,
      ownerUid: user.uid,
      trackingCode: project.trackingCode.toUpperCase(),
      updatedAt: serverTimestamp(),
    });

    const trackedRef = doc(db, 'trackedProjects', project.trackingCode.toUpperCase());
    batch.set(trackedRef, sanitizeTrackedProjectPayload(project, user.uid));
  }

  if (user.email === 'mhf13701013@gmail.com') {
    batch.set(doc(db, 'studioConfig', 'main'), {
      ownerUid: user.uid,
      tariffConfig: params.tariffConfig,
      profile: params.profile,
      caseStudies: params.caseStudies.slice(0, 24),
      mediaShowcase: params.mediaShowcase.slice(0, 24),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return slicedProjects.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'projects');
  }
}

export async function fetchPublicStudioConfig(): Promise<{
  tariffConfig?: TariffConfig;
  profile?: DesignerProfile;
  caseStudies?: CaseStudy[];
  mediaShowcase?: MediaShowcaseItem[];
} | null> {
  const path = 'studioConfig/main';
  try {
    const snap = await getDoc(doc(db, 'studioConfig', 'main'));
    if (!snap.exists()) return null;
    return snap.data() as {
      tariffConfig?: TariffConfig;
      profile?: DesignerProfile;
      caseStudies?: CaseStudy[];
      mediaShowcase?: MediaShowcaseItem[];
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function lookupTrackedProjectInCloud(code: string): Promise<Project | null> {
  const cleaned = code.trim().toUpperCase();
  if (!cleaned) return null;
  const path = `trackedProjects/${cleaned}`;
  try {
    const snap = await getDoc(doc(db, 'trackedProjects', cleaned));
    if (!snap.exists()) return null;
    const raw = snap.data() as Partial<Project>;
    return {
      id: raw.id || `tracked-${cleaned}`,
      trackingCode: raw.trackingCode || cleaned,
      title: raw.title || 'پروژه استودیو',
      category: raw.category || 'طراحی دیجیتال',
      clientName: raw.clientShort || 'کارفرما',
      clientShort: raw.clientShort || 'کارفرما',
      description: raw.description || '',
      status: raw.status || 'در حال انجام',
      progress: raw.progress ?? 50,
      docsCount: raw.files?.length ?? 2,
      commentsCount: 2,
      fileCount: raw.files?.length ?? 2,
      deadlineLabel: raw.deadlineLabel || '۲۵ آذر ۱۴۰۵',
      featured: false,
      accent: 'magenta',
      coverImage: raw.coverImage || '',
      team: [],
      extraTeamCount: 1,
      stages: raw.stages || [],
      files: raw.files || [],
      activities: raw.activities || [],
      githubRepo: raw.githubRepo,
      githubLastSyncedAt: raw.githubLastSyncedAt,
      githubSuggestedProgress: raw.githubSuggestedProgress,
      githubSync: raw.githubSync,
      estimatedBudgetToman: raw.estimatedBudgetToman,
      billingMilestones: raw.billingMilestones,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeUserProjects(
  uid: string,
  onData: (projects: Project[]) => void
): () => void {
  const path = 'projects';
  const q = query(collection(db, path), where('ownerUid', '==', uid), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) return;
      const items = snap.docs.map((d) => d.data() as Project);
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function fetchUserProjectsOnce(uid: string): Promise<Project[]> {
  const path = 'projects';
  try {
    const q = query(collection(db, path), where('ownerUid', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Project);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
