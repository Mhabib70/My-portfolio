/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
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
import {
  fetchPublicStudioConfig,
  signInWithGoogle,
  signOutUser,
  subscribeAuth,
  subscribeUserProjects,
  syncStudioStateToCloud,
} from './firebase';
import { AppErrorBoundary, AppShell } from './components/CommonUI';
import { DashboardView } from './components/DashboardView';
import { TaskBoardView } from './components/TaskBoardView';
import { CalendarView } from './components/CalendarView';
import { ProjectDetailView } from './components/ProjectDetailView';
import { MessagesAndChatView } from './components/MessagesAndChatView';
import {
  DesignerProfileView,
  SettingsView,
  SystemStatesView,
} from './components/ProfileAndSettingsView';
import {
  CaseStudyView,
  ClientLoginView,
  PublicPortfolioView,
} from './components/PublicPortfolioAndPortalView';
import {
  CreateProjectWizardView,
  GlobalSearchView,
  NotificationsView,
  type WizardPreset,
} from './components/UtilityViews';
import { TariffCalculatorView } from './components/TariffCalculatorView';

const STORAGE_KEY = 'arvin_portfolio_state_v2';
const THEME_STORAGE_KEY = 'arvin_portfolio_theme';

const PRIMARY_DOCK_SCREENS: ScreenId[] = [
  'dashboard',
  'tasks',
  'calendar',
  'messages',
  'profile',
];

function loadInitialState(): PortfolioAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PortfolioAppState>;
      return {
        ...INITIAL_APP_STATE,
        ...parsed,
        tariffConfig: parsed.tariffConfig ?? INITIAL_APP_STATE.tariffConfig,
        mediaShowcase: parsed.mediaShowcase ?? INITIAL_APP_STATE.mediaShowcase,
        theme: savedTheme === 'dark' ? 'dark' : parsed.theme ?? INITIAL_APP_STATE.theme,
      };
    }
    if (savedTheme === 'dark' || savedTheme === 'light') {
      return { ...INITIAL_APP_STATE, theme: savedTheme };
    }
  } catch {
    // Fallback cleanly to deterministic seed data
  }
  return INITIAL_APP_STATE;
}

function StudioWorkspace() {
  const [state, setState] = useState<PortfolioAppState>(loadInitialState);
  const [screen, setScreen] = useState<ScreenId>('dashboard');
  const [history, setHistory] = useState<ScreenId[]>([]);
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('همه');
  const [wizardPreset, setWizardPreset] = useState<WizardPreset | undefined>(undefined);
  const [cloudUser, setCloudUser] = useState<User | null>(null);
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

  // Subscribe to Firebase Auth & public studio config
  useEffect(() => {
    const unsub = subscribeAuth((user) => {
      setCloudUser(user);
      setAuthReady(true);
    });

    fetchPublicStudioConfig()
      .then((remoteConfig) => {
        if (!remoteConfig) return;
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

    return unsub;
  }, []);

  // Subscribe to authenticated user's cloud projects once authReady is true
  const cloudUid = cloudUser?.uid;
  useEffect(() => {
    if (!authReady || !cloudUid) return;
    const unsub = subscribeUserProjects(cloudUid, (cloudProjects) => {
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
    return unsub;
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

  const handleSignInGoogle = async () => {
    setCloudSyncBusy(true);
    setCloudSyncMessage(null);
    try {
      const user = await signInWithGoogle();
      setCloudSyncMessage(`خوش آمدید ${user.displayName || user.email}! همگام‌سازی ابری فعال شد.`);
    } catch {
      setCloudSyncMessage('ورود با گوگل لغو شد یا پنجره مسدود شده است.');
    } finally {
      setCloudSyncBusy(false);
    }
  };

  const handleSignOutGoogle = async () => {
    await signOutUser();
    setCloudSyncMessage('از حساب ابری خارج شدید.');
  };

  const handleSyncNow = async () => {
    setCloudSyncBusy(true);
    setCloudSyncMessage(null);
    try {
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
          onSignInGoogle={handleSignInGoogle}
          onSignOutGoogle={handleSignOutGoogle}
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
