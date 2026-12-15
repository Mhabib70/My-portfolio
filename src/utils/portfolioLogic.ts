import {
  ActivityEvent,
  ChatThread,
  NewProjectDraft,
  NotificationItem,
  PortfolioAppState,
  Project,
  ProjectFilter,
  TaskColumnId,
  TaskItem,
} from '../types/portfolio';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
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
      nextProgress === 100 ? 'done' : nextProgress > 0 && task.column === 'done' ? 'in_progress' : task.column;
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
    // All stages already completed or none active; ensure 100%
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
    status: allDone ? 'تحویل‌شده' : completedCount >= updatedStages.length - 1 ? 'در انتظار تأیید' : 'در حال انجام',
    activities: [newEvent, ...project.activities],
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
