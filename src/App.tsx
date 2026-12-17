/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect, useState } from 'react';
import { ASSETS, INITIAL_APP_STATE } from './data/seedData';
import type {
  AppSettings,
  CaseStudy,
  GitHubSyncSnapshot,
  NewProjectDraft,
  NotificationItem,
  PortfolioAppState,
  ProjectFilter,
  ScreenId,
  TariffCategoryId,
  TariffQuoteResult,
  TaskColumnId,
  TaskPriority,
} from './types/portfolio';
import {
  advanceProjectStage,
  appendChatMessage,
  applyGithubSyncToProject,
  createNewProject,
  getUnreadCounts,
  markAllNotificationsRead,
  moveTaskColumn,
  toggleBillingMilestoneStatus,
  toggleTaskSubtask,
  toPersianDigits,
} from './utils/portfolioLogic';
import { AppErrorBoundary, AppShell } from './components/CommonUI';
import { DashboardView } from './components/DashboardView';
import type { WizardPreset } from './components/UtilityViews';

const importCloud = () => import('./cloud');
type CloudUser = import('./cloud').CloudUser;

const TaskBoardView = lazy(() =>
  import('./components/TaskBoardView').then((m) => ({ default: m.TaskBoardView }))
);
const CalendarView = lazy(() =>
  import('./components/CalendarView').then((m) => ({ default: m.CalendarView }))
);
const ProjectDetailView = lazy(() =>
  import('./components/ProjectDetailView').then((m) => ({ default: m.ProjectDetailView }))
);
const MessagesAndChatView = lazy(() =>
  import('./components/MessagesAndChatView').then((m) => ({ default: m.MessagesAndChatView }))
);
const DesignerProfileView = lazy(() =>
  import('./components/ProfileAndSettingsView').then((m) => ({ default: m.DesignerProfileView }))
);
const SettingsView = lazy(() =>
  import('./components/ProfileAndSettingsView').then((m) => ({ default: m.SettingsView }))
);
const SystemStatesView = lazy(() =>
  import('./components/ProfileAndSettingsView').then((m) => ({ default: m.SystemStatesView }))
);
const CaseStudyView = lazy(() =>
  import('./components/PublicPortfolioAndPortalView').then((m) => ({ default: m.CaseStudyView }))
);
const ClientLoginView = lazy(() =>
  import('./components/PublicPortfolioAndPortalView').then((m) => ({ default: m.ClientLoginView }))
);
const PublicPortfolioView = lazy(() =>
  import('./components/PublicPortfolioAndPortalView').then((m) => ({
    default: m.PublicPortfolioView,
  }))
);
const CreateProjectWizardView = lazy(() =>
  import('./components/UtilityViews').then((m) => ({ default: m.CreateProjectWizardView }))
);
const GlobalSearchView = lazy(() =>
  import('./components/UtilityViews').then((m) => ({ default: m.GlobalSearchView }))
);
const NotificationsView = lazy(() =>
  import('./components/UtilityViews').then((m) => ({ default: m.NotificationsView }))
);
const TariffCalculatorView = lazy(() =>
  import('./components/TariffCalculatorView').then((m) => ({ default: m.TariffCalculatorView }))
);

const STORAGE_KEY = 'arvin_portfolio_state_v2';
const THEME_STORAGE_KEY = 'arvin_portfolio_theme';

const PRIMARY_DOCK_SCREENS: ScreenId[] = [
  'dashboard',
  'tasks',
  'calendar',
  'messages',
  'profile',
];

function isPlausiblePortfolioState(value: unknown): value is Partial<PortfolioAppState> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const v = value as Record<string, unknown>;
  const arrayKeys = [
    'projects',
    'tasks',
    'caseStudies',
    'threads',
    'notifications',
    'calendarCards',
    'scheduleSlots',
    'mediaShowcase',
  ];
  const objectKeys = ['tariffConfig', 'profile', 'settings'];
  return (
    arrayKeys.every((key) => !(key in v) || Array.isArray(v[key])) &&
    objectKeys.every(
      (key) => !(key in v) || (v[key] !== null && typeof v[key] === 'object' && !Array.isArray(v[key]))
    ) &&
    (!('theme' in v) || v.theme === 'dark' || v.theme === 'light') &&
    (!('activeProjectId' in v) || typeof v.activeProjectId === 'string' || v.activeProjectId === null)
  );
}

function loadInitialState(): PortfolioAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isPlausiblePortfolioState(parsed)) {
        return {
          ...INITIAL_APP_STATE,
          ...parsed,
          tariffConfig: parsed.tariffConfig ?? INITIAL_APP_STATE.tariffConfig,
          mediaShowcase: parsed.mediaShowcase ?? INITIAL_APP_STATE.mediaShowcase,
          theme: savedTheme === 'dark' ? 'dark' : parsed.theme ?? INITIAL_APP_STATE.theme,
        };
      }
    }
    if (savedTheme === 'dark' || savedTheme === 'light') {
      return { ...INITIAL_APP_STATE, theme: savedTheme };
    }
  } catch {
    // Fallback cleanly to deterministic seed data
  }
  return INITIAL_APP_STATE;
}

function ViewFallback() {
  return (
    <div className="flex items-center justify-center min-h-[50vh] text-slate-500 dark:text-slate-400 text-sm">
      در حال بارگذاری…
    </div>
  );
}

function StudioWorkspace() {
  const [state, setState] = useState<PortfolioAppState>(loadInitialState);
  const [screen, setScreen] = useState<ScreenId>('dashboard');
  const [history, setHistory] = useState<ScreenId[]>([]);
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('همه');
  const [wizardPreset, setWizardPreset] = useState<WizardPreset | undefined>(undefined);
  const [cloudUser, setCloudUser] = useState<CloudUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSyncBusy, setCloudSyncBusy] = useState(false);
  const [cloudSyncMessage, setCloudSyncMessage] = useState<string | null>(null);

  // Persist app state and synchronize dark mode class on <html>
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(THEME_STORAGE_KEY, state.theme);
    } catch {
      // Ignore storage quota errors
    }
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state]);

  // Subscribe to cloud auth & public studio config
  useEffect(() => {
    let cancelled = false;
    let unsub: (() => void) | undefined;
    importCloud()
      .then((fb) => {
        if (cancelled) return;
        unsub = fb.subscribeAuth((user) => {
          setCloudUser(user);
          setAuthReady(true);
        });
        return fb.fetchPublicStudioConfig()
          .then((remoteConfig) => {
            if (cancelled || !remoteConfig) return;
            setState((prev) => ({
              ...prev,
              tariffConfig: remoteConfig.tariffConfig ?? prev.tariffConfig,
              profile: remoteConfig.profile ?? prev.profile,
              caseStudies:
                remoteConfig.caseStudies && remoteConfig.caseStudies.length > 0
                  ? remoteConfig.caseStudies
                  : prev.caseStudies,
              mediaShowcase:
                remoteConfig.mediaShowcase && remoteConfig.mediaShowcase.length > 0
                  ? remoteConfig.mediaShowcase
                  : prev.mediaShowcase,
            }));
          })
          .catch(() => {
            // Offline or public config not published yet; keep local seed data silently
          });
      })
      .catch(() => {
        // Cloud module failed to load; keep local-only mode
      });

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, []);

  // Subscribe to authenticated user's cloud projects once authReady is true
  const cloudUid = cloudUser?.uid;
  useEffect(() => {
    if (!authReady || !cloudUid) return;
    let cancelled = false;
    let unsub: (() => void) | undefined;
    importCloud()
      .then((fb) => {
        if (cancelled) return;
        unsub = fb.subscribeUserProjects(cloudUid, (cloudProjects) => {
          if (cloudProjects.length === 0) return;
          setState((prev) => {
            const mergedMap = new Map(prev.projects.map((p) => [p.id, p]));
            for (const cp of cloudProjects) {
              mergedMap.set(cp.id, cp);
            }
            return {
              ...prev,
              projects: Array.from(mergedMap.values()),
            };
          });
        });
      })
      .catch(() => {
        // Cloud module failed to load; keep local-only mode
      });

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [authReady, cloudUid]);

  const navigate = (nextScreen: ScreenId) => {
    if (nextScreen === screen) return;
    setHistory((prev) => [...prev.slice(-12), screen]);
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = (fallback: ScreenId = 'dashboard') => {
    setHistory((prev) => {
      if (prev.length === 0) {
        setScreen(fallback);
        return prev;
      }
      const next = prev[prev.length - 1];
      setScreen(next);
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  };

  const handleOpenProject = (projectId: string) => {
    setState((prev) => ({ ...prev, activeProjectId: projectId }));
    navigate('project-detail');
  };

  const handleOpenCaseStudy = (caseStudyId: string) => {
    setState((prev) => ({ ...prev, activeCaseStudyId: caseStudyId }));
    navigate('case-study');
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: toggleTaskSubtask(prev.tasks, taskId, subtaskId),
    }));
  };

  const handleMoveTask = (taskId: string, targetColumn: TaskColumnId) => {
    setState((prev) => ({
      ...prev,
      tasks: moveTaskColumn(prev.tasks, taskId, targetColumn),
    }));
  };

  const handleAddTask = (input: {
    title: string;
    description: string;
    priority: TaskPriority;
  }) => {
    setState((prev) => ({
      ...prev,
      tasks: [
        {
          id: `tsk-${Date.now()}`,
          projectId: prev.activeProjectId,
          title: input.title,
          description: input.description,
          priority: input.priority,
          column: 'todo',
          progress: 0,
          dateRange: '۱۵ ← ۲۰ آذر',
          tint: 'white',
          assignees: [prev.projects[0]?.team[0]].filter(Boolean),
          subtasks: [{ id: `st-${Date.now()}`, title: 'بررسی اولیه و اجرا', completed: false }],
        },
        ...prev.tasks,
      ],
    }));
  };

  const handleAdvanceStage = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? advanceProjectStage(p, 'هم‌اکنون') : p
      ),
    }));
  };

  const handleApplyGithubSync = (projectId: string, snapshot: GitHubSyncSnapshot) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? applyGithubSyncToProject(p, snapshot) : p
      ),
    }));
  };

  const handleToggleBillingMilestone = (projectId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? toggleBillingMilestoneStatus(p, milestoneId, 'امروز') : p
      ),
    }));
  };

  const handleSelectThread = (threadId: string) => {
    setState((prev) => ({
      ...prev,
      activeThreadId: threadId,
      threads: prev.threads.map((t) =>
        t.id === threadId ? { ...t, unreadCount: 0 } : t
      ),
    }));
    if (window.innerWidth < 1024) {
      navigate('chat');
    }
  };

  const handleSendMessage = (threadId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      threads: appendChatMessage(prev.threads, threadId, text, 'اکنون'),
    }));
  };

  const handleMarkAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: markAllNotificationsRead(prev.notifications),
    }));
  };

  const handleOpenNotification = (notif: NotificationItem) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notif.id ? { ...n, unread: false } : n
      ),
      activeProjectId: notif.targetProjectId ?? prev.activeProjectId,
      activeThreadId: notif.targetThreadId ?? prev.activeThreadId,
    }));
    navigate(notif.targetScreen);
  };

  const handleCreateProject = (draft: NewProjectDraft) => {
    setState((prev) => createNewProject(prev, draft, ASSETS.digimodMockup).state);
    setWizardPreset(undefined);
    navigate('project-detail');
  };

  const handleToggleSetting = (key: keyof AppSettings) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [key]: !prev.settings[key],
      },
    }));
  };

  const handleUpdateTariffBasePrice = (categoryId: TariffCategoryId, nextBaseToman: number) => {
    setState((prev) => ({
      ...prev,
      tariffConfig: {
        ...prev.tariffConfig,
        categories: prev.tariffConfig.categories.map((cat) =>
          cat.id === categoryId ? { ...cat, basePriceToman: nextBaseToman } : cat
        ),
      },
    }));
  };

  const handleSignInCloud = async (email: string, password: string) => {
    setCloudSyncBusy(true);
    setCloudSyncMessage(null);
    try {
      const { signInWithCredentials } = await importCloud();
      const user = await signInWithCredentials(email, password);
      setCloudSyncMessage(`خوش آمدید ${user.displayName || user.email}! همگام‌سازی ابری فعال شد.`);
    } catch (err) {
      setCloudSyncMessage(
        err instanceof Error ? err.message : 'ورود انجام نشد. دوباره تلاش کنید.'
      );
    } finally {
      setCloudSyncBusy(false);
    }
  };

  const handleRegisterCloud = async (email: string, password: string, displayName: string) => {
    setCloudSyncBusy(true);
    setCloudSyncMessage(null);
    try {
      const { registerWithCredentials } = await importCloud();
      const user = await registerWithCredentials(email, password, displayName);
      setCloudSyncMessage(`حساب شما ساخته شد؛ خوش آمدید ${user.displayName || user.email}!`);
    } catch (err) {
      setCloudSyncMessage(
        err instanceof Error ? err.message : 'ساخت حساب انجام نشد. دوباره تلاش کنید.'
      );
    } finally {
      setCloudSyncBusy(false);
    }
  };

  const handleSignOutCloud = async () => {
    const { signOutUser } = await importCloud();
    await signOutUser();
    setCloudSyncMessage('از حساب ابری خارج شدید.');
  };

  const handleSyncNow = async () => {
    setCloudSyncBusy(true);
    setCloudSyncMessage(null);
    try {
      const { syncStudioStateToCloud } = await importCloud();
      const count = await syncStudioStateToCloud({
        projects: state.projects,
        tariffConfig: state.tariffConfig,
        profile: state.profile,
        caseStudies: state.caseStudies,
        mediaShowcase: state.mediaShowcase,
      });
      setCloudSyncMessage(`${toPersianDigits(count)} پروژه با موفقیت در فضای ابری ذخیره شد.`);
    } catch (err) {
      setCloudSyncMessage(
        err instanceof Error ? err.message : 'خطا در همگام‌سازی با کلود.'
      );
    } finally {
      setCloudSyncBusy(false);
    }
  };

  const handleOrderSimilarCaseStudy = (cs: CaseStudy) => {
    setWizardPreset({
      title: `پروژه‌ی مشابه ${cs.title}`,
      category: cs.category,
    });
    navigate('create-project');
  };

  const handleCreateProjectFromQuote = (quote: TariffQuoteResult) => {
    setWizardPreset({
      title: `پروژه ${quote.categoryLabel} (${toPersianDigits(quote.units)} ${quote.unitLabel})`,
      category: quote.categoryLabel,
      description: quote.summaryText,
      estimatedBudgetToman: quote.totalPriceToman,
      initialStages: quote.defaultStages,
    });
    navigate('create-project');
  };

  const counts = getUnreadCounts(state);
  const activeProject =
    state.projects.find((p) => p.id === state.activeProjectId) ?? state.projects[0];
  const activeCaseStudy =
    state.caseStudies.find((c) => c.id === state.activeCaseStudyId) ?? state.caseStudies[0];
  const showMobileDock = PRIMARY_DOCK_SCREENS.includes(screen);

  return (
    <AppShell
      currentScreen={screen}
      onNavigate={(s) => {
        if (s === 'create-project') setWizardPreset(undefined);
        navigate(s);
      }}
      theme={state.theme}
      onToggleTheme={toggleTheme}
      unreadMessages={counts.unreadMessages}
      unreadNotifications={counts.unreadNotifications}
      designerAvatar={state.profile.avatar}
      designerName={state.profile.name}
      cloudUserEmail={cloudUser?.email ?? null}
      showMobileDock={showMobileDock}
    >
      <Suspense fallback={<ViewFallback />}>
      {screen === 'dashboard' && (
        <DashboardView
          state={state}
          filter={projectFilter}
          onChangeFilter={setProjectFilter}
          onToggleTheme={toggleTheme}
          onNavigate={(s) => {
            if (s === 'create-project') setWizardPreset(undefined);
            navigate(s);
          }}
          onOpenProject={handleOpenProject}
        />
      )}

      {screen === 'tariff-calculator' && (
        <TariffCalculatorView
          tariffConfig={state.tariffConfig}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onBack={() => goBack('dashboard')}
          onCreateProjectFromQuote={handleCreateProjectFromQuote}
        />
      )}

      {screen === 'tasks' && (
        <TaskBoardView
          tasks={state.tasks}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onBack={() => goBack('dashboard')}
          onOpenSearch={() => navigate('search')}
          onOpenCalendar={() => navigate('calendar')}
          onToggleSubtask={handleToggleSubtask}
          onMoveTask={handleMoveTask}
          onAddTask={handleAddTask}
        />
      )}

      {screen === 'calendar' && (
        <CalendarView
          calendarCards={state.calendarCards}
          scheduleSlots={state.scheduleSlots}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onBack={() => goBack('dashboard')}
          onOpenTasks={() => navigate('tasks')}
          onOpenProject={handleOpenProject}
        />
      )}

      {screen === 'project-detail' && activeProject && (
        <ProjectDetailView
          project={activeProject}
          theme={state.theme}
          clientModeCode={state.clientSessionCode}
          onToggleTheme={toggleTheme}
          onBack={() => goBack('dashboard')}
          onAdvanceStage={handleAdvanceStage}
          onApplyGithubSync={handleApplyGithubSync}
          onToggleBillingMilestone={handleToggleBillingMilestone}
          onOpenChat={() => navigate('chat')}
          onExitClientMode={() => {
            setState((prev) => ({ ...prev, clientSessionCode: null }));
            navigate('client-login');
          }}
        />
      )}

      {(screen === 'messages' || screen === 'chat') && (
        <MessagesAndChatView
          mode={screen === 'chat' ? 'chat' : 'inbox'}
          threads={state.threads}
          activeThreadId={state.activeThreadId}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onSelectThread={handleSelectThread}
          onBackToInbox={() => navigate('messages')}
          onOpenSearch={() => navigate('search')}
          onSendMessage={handleSendMessage}
        />
      )}

      {screen === 'profile' && (
        <DesignerProfileView
          profile={state.profile}
          caseStudies={state.caseStudies}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onOpenSettings={() => navigate('settings')}
          onOpenPublicPortfolio={() => navigate('portfolio')}
          onOpenCaseStudy={handleOpenCaseStudy}
        />
      )}

      {screen === 'settings' && (
        <SettingsView
          theme={state.theme}
          settings={state.settings}
          tariffConfig={state.tariffConfig}
          cloudUser={cloudUser}
          cloudSyncBusy={cloudSyncBusy}
          cloudSyncMessage={cloudSyncMessage}
          onToggleTheme={toggleTheme}
          onToggleSetting={handleToggleSetting}
          onUpdateTariffBasePrice={handleUpdateTariffBasePrice}
          onSignInCloud={handleSignInCloud}
          onRegisterCloud={handleRegisterCloud}
          onSignOutCloud={handleSignOutCloud}
          onSyncNow={handleSyncNow}
          onBack={() => goBack('profile')}
          onOpenSystemStates={() => navigate('system-states')}
        />
      )}

      {screen === 'system-states' && (
        <SystemStatesView
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onBack={() => goBack('settings')}
          onOpenCreateProject={() => {
            setWizardPreset(undefined);
            navigate('create-project');
          }}
        />
      )}

      {screen === 'portfolio' && (
        <PublicPortfolioView
          profile={state.profile}
          caseStudies={state.caseStudies}
          mediaShowcase={state.mediaShowcase}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onBack={() => goBack('dashboard')}
          onOpenClientLogin={() => navigate('client-login')}
          onOpenCreateProject={() => {
            setWizardPreset(undefined);
            navigate('create-project');
          }}
          onOpenTariffCalculator={() => navigate('tariff-calculator')}
          onOpenCaseStudy={handleOpenCaseStudy}
          onStartChat={() => navigate('chat')}
        />
      )}

      {screen === 'case-study' && activeCaseStudy && (
        <CaseStudyView
          caseStudy={activeCaseStudy}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onBack={() => goBack('portfolio')}
          onOrderSimilar={handleOrderSimilarCaseStudy}
        />
      )}

      {screen === 'client-login' && (
        <ClientLoginView
          projects={state.projects}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onBack={() => goBack('portfolio')}
          onOpenPublicPortfolio={() => navigate('portfolio')}
          onLoginSuccess={(project) => {
            setState((prev) => {
              const exists = prev.projects.some((p) => p.id === project.id);
              return {
                ...prev,
                projects: exists ? prev.projects : [project, ...prev.projects],
                activeProjectId: project.id,
                clientSessionCode: project.trackingCode,
              };
            });
            navigate('project-detail');
          }}
        />
      )}

      {screen === 'notifications' && (
        <NotificationsView
          notifications={state.notifications}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onBack={() => goBack('dashboard')}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onOpenNotification={handleOpenNotification}
        />
      )}

      {screen === 'search' && (
        <GlobalSearchView
          state={state}
          onBack={() => goBack('dashboard')}
          onSelectResult={(targetScreen, targetId) => {
            if (targetScreen === 'project-detail') handleOpenProject(targetId);
            else if (targetScreen === 'case-study') handleOpenCaseStudy(targetId);
            else navigate('tasks');
          }}
        />
      )}

      {screen === 'create-project' && (
        <CreateProjectWizardView
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onBack={() => goBack('dashboard')}
          onCreateProject={handleCreateProject}
          initialPreset={wizardPreset}
        />
      )}
      </Suspense>
    </AppShell>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <StudioWorkspace />
    </AppErrorBoundary>
  );
}
