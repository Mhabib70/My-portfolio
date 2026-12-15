import type {
  ActivityEvent,
  BillingMilestone,
  ChatThread,
  GitHubMilestoneSummary,
  GitHubSyncSnapshot,
  NewProjectDraft,
  NotificationItem,
  PortfolioAppState,
  Project,
  ProjectFilter,
  TariffConfig,
  TariffQuoteResult,
  TariffSelection,
  TaskColumnId,
  TaskItem,
} from '../types/portfolio.ts';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatToman(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  const formatted = rounded.toLocaleString('en-US');
  return `${toPersianDigits(formatted)} تومان`;
}

export function normalizeDigits(input: string): string {
  const persianMap: Record<string, string> = {
    '۰': '0',
    '۱': '1',
    '۲': '2',
    '۳': '3',
    '۴': '4',
    '۵': '5',
    '۶': '6',
    '۷': '7',
    '۸': '8',
    '۹': '9',
  };
  return input.replace(/[۰-۹]/g, (ch) => persianMap[ch] ?? ch);
}

export function filterProjects(projects: Project[], filter: ProjectFilter): Project[] {
  if (filter === 'همه') return projects;
  if (filter === 'فعال') return projects.filter((p) => p.status === 'در حال انجام');
  return projects.filter((p) => p.status === filter);
}

export function calculateTaskProgress(task: TaskItem): number {
  if (task.subtasks.length === 0) return task.progress;
  const completedCount = task.subtasks.filter((s) => s.completed).length;
  return Math.round((completedCount / task.subtasks.length) * 100);
}

export function toggleTaskSubtask(
  tasks: TaskItem[],
  taskId: string,
  subtaskId: string
): TaskItem[] {
  return tasks.map((task) => {
    if (task.id !== taskId) return task;
    const updatedSubtasks = task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    const completedCount = updatedSubtasks.filter((s) => s.completed).length;
    const nextProgress =
      updatedSubtasks.length > 0
        ? Math.round((completedCount / updatedSubtasks.length) * 100)
        : task.progress;
    const nextColumn: TaskColumnId =
      nextProgress === 100
        ? 'done'
        : nextProgress > 0 && task.column === 'done'
        ? 'in_progress'
        : task.column;
    return {
      ...task,
      subtasks: updatedSubtasks,
      progress: nextProgress,
      column: nextColumn,
    };
  });
}

export function moveTaskColumn(
  tasks: TaskItem[],
  taskId: string,
  targetColumn: TaskColumnId
): TaskItem[] {
  return tasks.map((task) => {
    if (task.id !== taskId) return task;
    let nextProgress = task.progress;
    if (targetColumn === 'done') nextProgress = 100;
    else if (targetColumn === 'in_progress' && task.progress === 100) nextProgress = 75;
    else if (targetColumn === 'todo' && task.progress === 100) nextProgress = 50;
    return {
      ...task,
      column: targetColumn,
      progress: nextProgress,
    };
  });
}

export function advanceProjectStage(project: Project, timestampLabel = 'هم‌اکنون'): Project {
  const activeIdx = project.stages.findIndex((s) => s.status === 'active');
  if (activeIdx === -1) {
    return {
      ...project,
      progress: 100,
      status: 'تحویل‌شده',
    };
  }

  const completedStage = project.stages[activeIdx];
  const updatedStages = project.stages.map((stage, idx) => {
    if (idx === activeIdx) return { ...stage, status: 'completed' as const };
    if (idx === activeIdx + 1) return { ...stage, status: 'active' as const };
    return stage;
  });

  const completedCount = updatedStages.filter((s) => s.status === 'completed').length;
  const nextProgress = Math.round((completedCount / updatedStages.length) * 100);
  const allDone = completedCount === updatedStages.length;

  const newEvent: ActivityEvent = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: `تأیید مرحله‌ی «${completedStage.label}» در پنل پروژه`,
    timestamp: timestampLabel,
  };

  return {
    ...project,
    stages: updatedStages,
    progress: nextProgress,
    status: allDone
      ? 'تحویل‌شده'
      : completedCount >= updatedStages.length - 1
      ? 'در انتظار تأیید'
      : 'در حال انجام',
    activities: [newEvent, ...project.activities],
  };
}

export function buildDefaultBillingMilestones(totalBudgetToman: number): BillingMilestone[] {
  const safeBudget = totalBudgetToman > 0 ? totalBudgetToman : 28_000_000;
  return [
    {
      id: 'bill-1',
      title: 'قسط اول • شروع پروژه و معماری',
      stageLabel: '۳۰٪ پیش‌پرداخت',
      percentage: 30,
      amountToman: Math.round(safeBudget * 0.3),
      status: 'paid',
      paidAt: '۱۰ آذر ۱۴۰۵',
    },
    {
      id: 'bill-2',
      title: 'قسط دوم • تأیید طراحی رابط کاربری',
      stageLabel: '۴۰٪ میان‌کار',
      percentage: 40,
      amountToman: Math.round(safeBudget * 0.4),
      status: 'due',
    },
    {
      id: 'bill-3',
      title: 'قسط نهایی • تحویل سورس و انتشار',
      stageLabel: '۳۰٪ تسویه نهایی',
      percentage: 30,
      amountToman: Math.round(safeBudget * 0.3),
      status: 'upcoming',
    },
  ];
}

export function toggleBillingMilestoneStatus(
  project: Project,
  milestoneId: string,
  timestampLabel = 'هم‌اکنون'
): Project {
  const currentList =
    project.billingMilestones && project.billingMilestones.length > 0
      ? project.billingMilestones
      : buildDefaultBillingMilestones(project.estimatedBudgetToman ?? 28_000_000);

  let toggledTitle = '';
  let nextStatusLabel = '';

  const updated = currentList.map((item) => {
    if (item.id !== milestoneId) return item;
    toggledTitle = item.title;
    if (item.status === 'paid') {
      nextStatusLabel = 'آماده پرداخت';
      return { ...item, status: 'due' as const, paidAt: undefined };
    }
    nextStatusLabel = 'پرداخت‌شده';
    return { ...item, status: 'paid' as const, paidAt: timestampLabel };
  });

  const event: ActivityEvent = {
    id: `act-bill-${Date.now()}`,
    title: `به‌روزرسانی وضعیت مالی «${toggledTitle}» به ${nextStatusLabel}`,
    timestamp: timestampLabel,
  };

  return {
    ...project,
    billingMilestones: updated,
    activities: [event, ...project.activities],
  };
}

export function computeBillingTotals(project: Project): {
  totalToman: number;
  paidToman: number;
  remainingToman: number;
  paidPercent: number;
} {
  const milestones =
    project.billingMilestones && project.billingMilestones.length > 0
      ? project.billingMilestones
      : buildDefaultBillingMilestones(project.estimatedBudgetToman ?? 28_000_000);

  const totalToman = milestones.reduce((sum, m) => sum + m.amountToman, 0);
  const paidToman = milestones
    .filter((m) => m.status === 'paid')
    .reduce((sum, m) => sum + m.amountToman, 0);
  const remainingToman = Math.max(0, totalToman - paidToman);
  const paidPercent = totalToman > 0 ? Math.round((paidToman / totalToman) * 100) : 0;

  return { totalToman, paidToman, remainingToman, paidPercent };
}

export function normalizeGithubRepoInput(raw: string): string | null {
  const cleaned = raw.trim().replace(/\.git$/i, '').replace(/\/+$/, '');
  if (!cleaned) return null;

  const urlMatch = cleaned.match(/github\.com\/([a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+)/i);
  const candidate = urlMatch ? urlMatch[1] : cleaned;

  if (!/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(candidate)) {
    return null;
  }
  return candidate;
}

export function translateCommitToPersian(rawMessage: string): string {
  const trimmed = rawMessage.trim();
  const lower = trimmed.toLowerCase();

  if (lower.startsWith('feat:') || lower.startsWith('feat(')) {
    return `افزودن قابلیت جدید: ${trimmed.replace(/^feat(\([^)]+\))?:\s*/i, '')}`;
  }
  if (lower.startsWith('fix:') || lower.startsWith('fix(')) {
    return `رفع خطا و پایدارسازی: ${trimmed.replace(/^fix(\([^)]+\))?:\s*/i, '')}`;
  }
  if (lower.startsWith('ui:') || lower.startsWith('style:') || lower.includes('design')) {
    return `به‌روزرسانی رابط کاربری: ${trimmed.replace(/^(ui|style)(\([^)]+\))?:\s*/i, '')}`;
  }
  if (lower.startsWith('perf:') || lower.includes('optimiz')) {
    return `افزایش سرعت و بهینه‌سازی: ${trimmed.replace(/^perf(\([^)]+\))?:\s*/i, '')}`;
  }
  if (lower.startsWith('docs:')) {
    return `تکمیل مستندات فنی: ${trimmed.replace(/^docs:\s*/i, '')}`;
  }
  if (lower.startsWith('refactor:')) {
    return `بازآرایی و بهبود ساختار کد: ${trimmed.replace(/^refactor(\([^)]+\))?:\s*/i, '')}`;
  }
  if (lower.startsWith('merge')) {
    return `ادغام تغییرات نسخه جدید: ${trimmed}`;
  }
  return `به‌روزرسانی کد پروژه: ${trimmed}`;
}

export function computeGithubRoadmapProgress(
  milestones: GitHubMilestoneSummary[],
  commitCount: number,
  fallbackProgress = 50
): number {
  if (milestones.length > 0) {
    const totals = milestones.reduce(
      (acc, m) => ({
        open: acc.open + m.openIssues,
        closed: acc.closed + m.closedIssues,
      }),
      { open: 0, closed: 0 }
    );
    const totalIssues = totals.open + totals.closed;
    if (totalIssues > 0) {
      return Math.min(100, Math.max(10, Math.round((totals.closed / totalIssues) * 100)));
    }
    const closedCount = milestones.filter((m) => m.state === 'closed').length;
    return Math.min(100, Math.max(15, Math.round((closedCount / milestones.length) * 100)));
  }

  if (commitCount > 0) {
    return Math.min(95, Math.max(fallbackProgress, Math.min(commitCount, 8) * 10 + 10));
  }
  return fallbackProgress;
}

export function applyGithubSyncToProject(
  project: Project,
  snapshot: GitHubSyncSnapshot
): Project {
  const alreadyDelivered = project.stages.every((s) => s.status === 'completed');
  const cappedGithubProgress = alreadyDelivered
    ? 100
    : Math.min(90, Math.max(project.progress, snapshot.suggestedProgress));
  const maxAutoCompletedStages = Math.max(0, project.stages.length - 1);
  const targetCompleted = alreadyDelivered
    ? project.stages.length
    : Math.min(
        maxAutoCompletedStages,
        Math.max(1, Math.round((cappedGithubProgress / 100) * project.stages.length))
      );

  const syncedStages = project.stages.map((stage, idx) => {
    if (alreadyDelivered || idx < targetCompleted) {
      return { ...stage, status: 'completed' as const };
    }
    if (idx === targetCompleted) {
      return { ...stage, status: 'active' as const };
    }
    return { ...stage, status: 'pending' as const };
  });

  const latestCommit = snapshot.commits[0];
  const syncEvent: ActivityEvent = {
    id: `act-gh-${Date.now()}`,
    title: latestCommit
      ? `همگام‌سازی گیت‌هاب (${snapshot.repo}): ${latestCommit.persianSummary}`
      : `همگام‌سازی زنده با مخزن گیت‌هاب ${snapshot.repo}`,
    timestamp: `امروز • ساعت ${snapshot.syncedAt}`,
  };

  return {
    ...project,
    githubRepo: snapshot.repo,
    githubLastSyncedAt: snapshot.syncedAt,
    githubSuggestedProgress: snapshot.suggestedProgress,
    githubSync: snapshot,
    progress: cappedGithubProgress,
    status: alreadyDelivered
      ? 'تحویل‌شده'
      : targetCompleted >= project.stages.length - 1
      ? 'در انتظار تأیید'
      : project.status,
    stages: syncedStages,
    activities: [syncEvent, ...project.activities],
  };
}

export function calculateTariffQuote(
  config: TariffConfig,
  selection: TariffSelection
): TariffQuoteResult {
  const category =
    config.categories.find((c) => c.id === selection.categoryId) ?? config.categories[0];

  const clampedUnits = Math.min(
    category.maxUnits,
    Math.max(category.minUnits, Math.round(selection.units))
  );
  const extraUnits = Math.max(0, clampedUnits - category.minUnits);
  const unitsCostToman = extraUnits * category.unitPriceToman;

  const activeFeatures = category.features.filter((f) =>
    selection.selectedFeatureIds.includes(f.id)
  );
  const featuresCostToman = activeFeatures.reduce((sum, f) => sum + f.priceToman, 0);
  const featuresDays = activeFeatures.reduce((sum, f) => sum + f.extraDays, 0);

  const subtotalToman = category.basePriceToman + unitsCostToman + featuresCostToman;
  const urgencyFactor = selection.urgency === 'urgent' ? config.urgencyMultiplier : 1;
  const totalPriceToman = Math.round(subtotalToman * urgencyFactor);
  const urgencySurchargeToman = Math.max(0, totalPriceToman - subtotalToman);
  const prepaymentToman = Math.round(totalPriceToman * 0.3);

  const rawDays = category.baseDays + extraUnits * category.unitDays + featuresDays;
  const estimatedDays =
    selection.urgency === 'urgent' ? Math.max(2, Math.round(rawDays * 0.72)) : Math.round(rawDays);

  const selectedFeatureLabels = activeFeatures.map((f) => f.label);
  const summaryText = [
    `برآورد تعرفه صنفی: ${category.label}`,
    `مقیاس انتخاب‌شده: ${toPersianDigits(clampedUnits)} ${category.unitLabel}`,
    `امکانات افزوده: ${
      selectedFeatureLabels.length > 0 ? selectedFeatureLabels.join('، ') : 'پکیج استاندارد پایه'
    }`,
    `زمان تحویل تخمینی: ${toPersianDigits(estimatedDays)} روز کاری (${
      selection.urgency === 'urgent' ? 'تحویل فوری' : 'زمان‌بندی استاندارد'
    })`,
    `مبلغ کل: ${formatToman(totalPriceToman)} (پیش‌پرداخت ۳۰٪: ${formatToman(prepaymentToman)})`,
  ].join('\n');

  return {
    categoryId: category.id,
    categoryLabel: category.label,
    guildReference: category.guildReference,
    units: clampedUnits,
    unitLabel: category.unitLabel,
    basePriceToman: category.basePriceToman,
    unitsCostToman,
    featuresCostToman,
    subtotalToman,
    urgencySurchargeToman,
    totalPriceToman,
    prepaymentToman,
    estimatedDays,
    selectedFeatureLabels,
    defaultStages: category.defaultStages,
    summaryText,
  };
}

export function validateProjectCode(projects: Project[], code: string): Project | null {
  const cleaned = normalizeDigits(code).trim().toUpperCase();
  if (!cleaned) return null;
  return projects.find((p) => p.trackingCode.toUpperCase() === cleaned) ?? null;
}

export function validateNewProjectDraft(draft: NewProjectDraft): { valid: boolean; error?: string } {
  if (!draft.title.trim()) {
    return { valid: false, error: 'لطفاً عنوان پروژه را وارد کنید.' };
  }
  if (!draft.clientName.trim()) {
    return { valid: false, error: 'لطفاً نام کارفرما یا برند را وارد کنید.' };
  }
  return { valid: true };
}

export function createNewProject(
  state: PortfolioAppState,
  draft: NewProjectDraft,
  defaultCoverImage: string
): { state: PortfolioAppState; createdProject: Project } {
  const nextIndex = state.projects.length + 1405;
  const trackingCode = `PRJ-${nextIndex}`;
  const stageLabels =
    draft.initialStages.length >= 2
      ? draft.initialStages
      : ['وایرفریم', 'رابط کاربری', 'پروتوتایپ', 'تحویل'];

  const budget = draft.estimatedBudgetToman ?? 28_000_000;
  const normalizedRepo = draft.githubRepo ? normalizeGithubRepoInput(draft.githubRepo) : null;

  const createdProject: Project = {
    id: `prj-${Date.now()}`,
    trackingCode,
    title: draft.title.trim(),
    category: draft.category.trim() || 'طراحی وب‌سایت و اپ',
    clientName: draft.clientName.trim(),
    clientShort: draft.clientName.trim().split(' ')[0] || draft.clientName.trim(),
    description:
      draft.description.trim() ||
      `طراحی اختصاصی و پیاده‌سازی تجربه‌ی کاربری مدرن برای ${draft.clientName.trim()}.`,
    status: 'در حال انجام',
    progress: 15,
    docsCount: 4,
    commentsCount: 1,
    fileCount: 4,
    deadlineLabel: draft.deadlineLabel.trim() || '۲۵ دی ۱۴۰۵',
    daysRemaining: 14,
    featured: true,
    accent: draft.accent || 'magenta',
    coverImage: defaultCoverImage,
    team: [state.projects[0]?.team[0]].filter(Boolean),
    extraTeamCount: 1,
    githubRepo: normalizedRepo ?? undefined,
    estimatedBudgetToman: budget,
    billingMilestones: buildDefaultBillingMilestones(budget),
    stages: stageLabels.map((label, idx) => ({
      id: idx + 1,
      label,
      status: idx === 0 ? 'active' : 'pending',
    })),
    files: [
      {
        id: `file-${Date.now()}`,
        title: 'بریف و نقشه اولیه پروژه',
        meta: 'نسخه ۱.۰ • ۸ صفحه',
        thumbnail: defaultCoverImage,
        size: '1.8 مگابایت',
        urlHint: `${trackingCode.toLowerCase()}-brief.pdf`,
      },
    ],
    activities: [
      {
        id: `act-${Date.now()}`,
        title: `ایجاد پروژه‌ی جدید با کد پیگیری ${trackingCode}`,
        timestamp: 'هم‌اکنون',
      },
    ],
  };

  const newNotif: NotificationItem = {
    id: `notif-${Date.now()}`,
    title: 'پروژه‌ی جدید ثبت شد',
    description: `پروژه‌ی «${createdProject.title}» با کد ${trackingCode} آماده اشتراک‌گذاری با ${createdProject.clientName} است.`,
    timeLabel: 'هم‌اکنون',
    unread: true,
    tone: 'green',
    targetScreen: 'project-detail',
    targetProjectId: createdProject.id,
  };

  return {
    createdProject,
    state: {
      ...state,
      projects: [createdProject, ...state.projects],
      notifications: [newNotif, ...state.notifications],
      activeProjectId: createdProject.id,
      profile: {
        ...state.profile,
        activeProjects: state.projects.filter((p) => p.status !== 'تحویل‌شده').length + 1,
      },
    },
  };
}

export interface SearchResultItem {
  id: string;
  kind: 'project' | 'task' | 'case-study' | 'file';
  title: string;
  subtitle: string;
  targetScreen: 'project-detail' | 'tasks' | 'case-study';
  targetId: string;
}

export function searchWorkspace(state: PortfolioAppState, rawQuery: string): SearchResultItem[] {
  const q = normalizeDigits(rawQuery).trim().toLowerCase();
  const results: SearchResultItem[] = [];

  for (const project of state.projects) {
    if (
      !q ||
      project.title.toLowerCase().includes(q) ||
      project.clientName.toLowerCase().includes(q) ||
      project.trackingCode.toLowerCase().includes(q) ||
      project.category.toLowerCase().includes(q)
    ) {
      results.push({
        id: `sr-${project.id}`,
        kind: 'project',
        title: project.title,
        subtitle: `${project.status} • ${toPersianDigits(project.progress)}% پیشرفت`,
        targetScreen: 'project-detail',
        targetId: project.id,
      });
    }
  }

  for (const task of state.tasks) {
    if (!q || task.title.toLowerCase().includes(q) || task.description.toLowerCase().includes(q)) {
      results.push({
        id: `sr-${task.id}`,
        kind: 'task',
        title: task.title,
        subtitle: `تسک ${task.column === 'done' ? 'تکمیل‌شده' : 'در حال انجام'} • ${toPersianDigits(task.progress)}%`,
        targetScreen: 'tasks',
        targetId: task.id,
      });
    }
  }

  for (const cs of state.caseStudies) {
    if (!q || cs.title.toLowerCase().includes(q) || cs.category.toLowerCase().includes(q)) {
      results.push({
        id: `sr-${cs.id}`,
        kind: 'case-study',
        title: `مطالعه‌ی موردی ${cs.title}`,
        subtitle: 'نمونه‌کار تحویل‌شده',
        targetScreen: 'case-study',
        targetId: cs.id,
      });
    }
  }

  return results;
}

export function appendChatMessage(
  threads: ChatThread[],
  threadId: string,
  text: string,
  timeLabel = 'اکنون'
): ChatThread[] {
  const trimmed = text.trim();
  if (!trimmed) return threads;
  return threads.map((thread) => {
    if (thread.id !== threadId) return thread;
    const newMsg = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sender: 'designer' as const,
      text: trimmed,
      time: timeLabel,
      read: true,
    };
    return {
      ...thread,
      lastTime: timeLabel,
      previewText: trimmed,
      unreadCount: 0,
      messages: [...thread.messages, newMsg],
    };
  });
}

export function markAllNotificationsRead(notifications: NotificationItem[]): NotificationItem[] {
  return notifications.map((n) => ({ ...n, unread: false }));
}

export function getUnreadCounts(state: PortfolioAppState): {
  unreadMessages: number;
  unreadNotifications: number;
  activeProjectsCount: number;
  urgentDeadlinesCount: number;
} {
  const unreadMessages = state.threads.reduce((acc, t) => acc + t.unreadCount, 0);
  const unreadNotifications = state.notifications.filter((n) => n.unread).length;
  const activeProjectsCount = state.projects.filter((p) => p.status !== 'تحویل‌شده').length;
  const urgentDeadlinesCount = state.projects.filter(
    (p) => p.daysRemaining !== undefined && p.daysRemaining <= 5 && p.status !== 'تحویل‌شده'
  ).length;
  return {
    unreadMessages,
    unreadNotifications,
    activeProjectsCount,
    urgentDeadlinesCount,
  };
}
