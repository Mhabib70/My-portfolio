import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_TARIFF_CONFIG, INITIAL_APP_STATE } from '../data/seedData.ts';
import {
  advanceProjectStage,
  appendChatMessage,
  applyGithubSyncToProject,
  calculateTariffQuote,
  computeBillingTotals,
  computeGithubRoadmapProgress,
  createNewProject,
  filterProjects,
  getUnreadCounts,
  markAllNotificationsRead,
  moveTaskColumn,
  normalizeGithubRepoInput,
  searchWorkspace,
  toggleBillingMilestoneStatus,
  toggleTaskSubtask,
  translateCommitToPersian,
  validateNewProjectDraft,
  validateProjectCode,
} from './portfolioLogic.ts';

test('filterProjects filters all, active, waiting approval, and delivered accurately', () => {
  assert.equal(filterProjects(INITIAL_APP_STATE.projects, 'همه').length, 6);
  assert.equal(filterProjects(INITIAL_APP_STATE.projects, 'فعال').length, 4);
  assert.equal(filterProjects(INITIAL_APP_STATE.projects, 'در انتظار تأیید').length, 2);
  assert.equal(filterProjects(INITIAL_APP_STATE.projects, 'تحویل‌شده').length, 0);
});

test('toggleTaskSubtask recalculates task progress and auto-completes at 100%', () => {
  const updated = toggleTaskSubtask(INITIAL_APP_STATE.tasks, 'tsk-1', 'st-2');
  const tsk1 = updated.find((t) => t.id === 'tsk-1');
  assert.ok(tsk1);
  assert.equal(tsk1.progress, 100);
  assert.equal(tsk1.column, 'done');
});

test('moveTaskColumn sets progress to 100 when moved to done', () => {
  const updated = moveTaskColumn(INITIAL_APP_STATE.tasks, 'tsk-3', 'done');
  const tsk3 = updated.find((t) => t.id === 'tsk-3');
  assert.equal(tsk3?.column, 'done');
  assert.equal(tsk3?.progress, 100);
});

test('advanceProjectStage completes active stage, advances next, updates progress, and logs timeline event', () => {
  const digimod = INITIAL_APP_STATE.projects[0];
  const next = advanceProjectStage(digimod, '۱۴:۳۵');
  assert.equal(next.stages[1].status, 'completed');
  assert.equal(next.stages[2].status, 'active');
  assert.equal(next.progress, 50);
  assert.ok(next.activities[0].title.includes('رابط کاربری'));
});

test('validateProjectCode resolves valid uppercase or lowercase or Persian-digit codes', () => {
  assert.equal(validateProjectCode(INITIAL_APP_STATE.projects, 'prj-1405')?.id, 'prj-digimod');
  assert.equal(validateProjectCode(INITIAL_APP_STATE.projects, 'PRJ-۱۴۰۵')?.id, 'prj-digimod');
  assert.equal(validateProjectCode(INITIAL_APP_STATE.projects, 'NOPE-999'), null);
});

test('createNewProject validates input and prepends new project with tracking code and notification', () => {
  const invalid = validateNewProjectDraft({
    title: '',
    clientName: 'برند نمونه',
    category: 'UI/UX',
    description: '',
    deadlineLabel: '۲۵ دی',
    accent: 'magenta',
    initialStages: [],
  });
  assert.equal(invalid.valid, false);

  const res = createNewProject(
    INITIAL_APP_STATE,
    {
      title: 'طراحی داشبورد هوش تجاری',
      clientName: 'داده پردازان',
      category: 'طراحی محصول',
      description: 'داشبورد تحلیلی مدیریتی',
      deadlineLabel: '۲۵ دی ۱۴۰۵',
      accent: 'blue',
      initialStages: ['وایرفریم', 'رابط کاربری', 'پروتوتایپ', 'تحویل'],
      githubRepo: 'https://github.com/vercel/next.js',
      estimatedBudgetToman: 42_000_000,
    },
    '/mock.jpg'
  );
  assert.equal(res.createdProject.trackingCode, 'PRJ-1411');
  assert.equal(res.createdProject.githubRepo, 'vercel/next.js');
  assert.equal(res.createdProject.billingMilestones?.length, 3);
  assert.equal(res.state.projects.length, INITIAL_APP_STATE.projects.length + 1);
});

test('searchWorkspace matches projects, tasks, and case studies', () => {
  const results = searchWorkspace(INITIAL_APP_STATE, 'فروشگاهی');
  assert.ok(results.some((r) => r.kind === 'project'));
  const csResults = searchWorkspace(INITIAL_APP_STATE, 'فین‌تک');
  assert.ok(csResults.some((r) => r.kind === 'case-study'));
});

test('appendChatMessage and markAllNotificationsRead update unread counts', () => {
  const nextThreads = appendChatMessage(INITIAL_APP_STATE.threads, 'th-sara', 'فایل تایید شد!', 'اکنون');
  const sara = nextThreads.find((t) => t.id === 'th-sara');
  assert.equal(sara?.unreadCount, 0);
  assert.equal(sara?.messages.at(-1)?.text, 'فایل تایید شد!');

  const readNotifs = markAllNotificationsRead(INITIAL_APP_STATE.notifications);
  const counts = getUnreadCounts({
    ...INITIAL_APP_STATE,
    threads: nextThreads,
    notifications: readNotifs,
  });
  assert.equal(counts.unreadMessages, 0);
  assert.equal(counts.unreadNotifications, 0);
});

test('calculateTariffQuote dynamically computes Iranian guild rates, extra units, features, and urgency surcharge', () => {
  const standardQuote = calculateTariffQuote(DEFAULT_TARIFF_CONFIG, {
    categoryId: 'website',
    units: 6,
    selectedFeatureIds: ['web-shop'],
    urgency: 'normal',
  });
  assert.equal(standardQuote.totalPriceToman, 37_100_000);
  assert.equal(standardQuote.prepaymentToman, 11_130_000);
  assert.equal(standardQuote.urgencySurchargeToman, 0);

  const urgentQuote = calculateTariffQuote(DEFAULT_TARIFF_CONFIG, {
    categoryId: 'website',
    units: 6,
    selectedFeatureIds: ['web-shop'],
    urgency: 'urgent',
  });
  assert.equal(urgentQuote.totalPriceToman, Math.round(37_100_000 * 1.25));
  assert.ok(urgentQuote.estimatedDays < standardQuote.estimatedDays);
});

test('GitHub repo normalization, commit translation, roadmap sync, and billing milestone toggle work cleanly', () => {
  assert.equal(normalizeGithubRepoInput('https://github.com/vercel/next.js/'), 'vercel/next.js');
  assert.equal(normalizeGithubRepoInput('bad input!!'), null);

  assert.ok(translateCommitToPersian('feat: add checkout flow').includes('قابلیت جدید'));
  assert.ok(translateCommitToPersian('fix: mobile layout alignment').includes('رفع خطا'));

  const milestoneProgress = computeGithubRoadmapProgress(
    [{ id: 1, title: 'v1', openIssues: 1, closedIssues: 3, state: 'open' }],
    5,
    30
  );
  assert.equal(milestoneProgress, 75);

  const synced = applyGithubSyncToProject(INITIAL_APP_STATE.projects[0], {
    repo: 'vercel/commerce',
    fullName: 'vercel/commerce',
    description: 'Commerce',
    defaultBranch: 'main',
    branchesCount: 4,
    stars: 1000,
    openIssues: 10,
    language: 'TypeScript',
    htmlUrl: 'https://github.com/vercel/commerce',
    pushedAt: '2026-12-15',
    syncedAt: '۱۲:۰۰',
    suggestedProgress: 80,
    commits: [
      {
        sha: 'abcdef123456',
        shortSha: 'abcdef1',
        rawMessage: 'feat: cart drawer animation',
        persianSummary: 'افزودن قابلیت جدید: cart drawer animation',
        author: 'Arvin',
        dateIso: '2026-12-15',
        url: 'https://github.com/vercel/commerce',
      },
    ],
    milestones: [],
  });
  assert.equal(synced.progress, 80);
  assert.ok(synced.activities[0].title.includes('vercel/commerce'));

  const syncedFullRepo = applyGithubSyncToProject(INITIAL_APP_STATE.projects[0], {
    repo: 'vercel/commerce',
    fullName: 'vercel/commerce',
    description: 'Commerce',
    defaultBranch: 'main',
    branchesCount: 4,
    stars: 1000,
    openIssues: 0,
    language: 'TypeScript',
    htmlUrl: 'https://github.com/vercel/commerce',
    pushedAt: '2026-12-15',
    syncedAt: '۱۲:۰۵',
    suggestedProgress: 100,
    commits: [],
    milestones: [],
  });
  assert.equal(syncedFullRepo.progress, 90);
  assert.equal(syncedFullRepo.githubSuggestedProgress, 100);
  assert.equal(syncedFullRepo.stages.at(-1)?.status, 'active');

  const beforeBilling = computeBillingTotals(INITIAL_APP_STATE.projects[0]);
  const toggledProject = toggleBillingMilestoneStatus(INITIAL_APP_STATE.projects[0], 'dm-bill-2', 'امروز');
  const afterBilling = computeBillingTotals(toggledProject);
  assert.ok(afterBilling.paidToman > beforeBilling.paidToman);
});
