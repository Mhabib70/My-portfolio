export type ThemeMode = 'light' | 'dark';

export type ScreenId =
  | 'dashboard'
  | 'tasks'
  | 'calendar'
  | 'messages'
  | 'chat'
  | 'profile'
  | 'project-detail'
  | 'notifications'
  | 'search'
  | 'create-project'
  | 'portfolio'
  | 'case-study'
  | 'client-login'
  | 'settings'
  | 'system-states'
  | 'tariff-calculator';

export type ProjectStatus = 'در حال انجام' | 'در انتظار تأیید' | 'تحویل‌شده';

export type ProjectFilter = 'همه' | 'فعال' | 'در انتظار تأیید' | 'تحویل‌شده';

export type ProjectAccentTheme = 'magenta' | 'green' | 'blue' | 'cyan' | 'purple';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

export interface ProjectStage {
  id: number;
  label: string;
  status: 'completed' | 'active' | 'pending';
}

export interface ProjectFile {
  id: string;
  title: string;
  meta: string;
  thumbnail: string;
  size: string;
  urlHint: string;
}

export interface ActivityEvent {
  id: string;
  title: string;
  timestamp: string;
}

export interface GitHubCommitSummary {
  sha: string;
  shortSha: string;
  rawMessage: string;
  persianSummary: string;
  author: string;
  dateIso: string;
  url: string;
}

export interface GitHubMilestoneSummary {
  id: number;
  title: string;
  openIssues: number;
  closedIssues: number;
  state: 'open' | 'closed';
}

export interface GitHubSyncSnapshot {
  repo: string;
  fullName: string;
  description: string;
  defaultBranch: string;
  branchesCount: number;
  stars: number;
  openIssues: number;
  language: string;
  htmlUrl: string;
  pushedAt: string;
  syncedAt: string;
  suggestedProgress: number;
  commits: GitHubCommitSummary[];
  milestones: GitHubMilestoneSummary[];
}

export interface BillingMilestone {
  id: string;
  title: string;
  stageLabel: string;
  percentage: number;
  amountToman: number;
  status: 'paid' | 'due' | 'upcoming';
  paidAt?: string;
}

export interface Project {
  id: string;
  trackingCode: string;
  title: string;
  category: string;
  clientName: string;
  clientShort: string;
  description: string;
  status: ProjectStatus;
  progress: number;
  docsCount: number;
  commentsCount: number;
  fileCount: number;
  deadlineLabel: string;
  daysRemaining?: number;
  isUrgent?: boolean;
  featured: boolean;
  accent: ProjectAccentTheme;
  coverImage: string;
  team: TeamMember[];
  extraTeamCount: number;
  stages: ProjectStage[];
  files: ProjectFile[];
  activities: ActivityEvent[];
  githubRepo?: string;
  githubLastSyncedAt?: string;
  githubSuggestedProgress?: number;
  githubSync?: GitHubSyncSnapshot;
  estimatedBudgetToman?: number;
  billingMilestones?: BillingMilestone[];
}

export type TaskColumnId = 'todo' | 'in_progress' | 'done';

export type TaskPriority = 'فوری' | 'مهم' | 'عادی';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskItem {
  id: string;
  projectId: string;
  title: string;
  description: string;
  priority: TaskPriority;
  column: TaskColumnId;
  progress: number;
  dateRange: string;
  subtasks: Subtask[];
  assignees: TeamMember[];
  tint: 'white' | 'mint' | 'sky';
}

export interface CalendarProgressCard {
  id: string;
  title: string;
  progress: number;
  dateLabel: string;
  tone: 'blue' | 'yellow';
  extraCount: number;
  team: TeamMember[];
}

export interface ScheduleSlotItem {
  id: string;
  dayNumber: number;
  time: string;
  title: string;
  statusLabel: string;
  statusTone: 'green' | 'magenta';
  progress: number;
  avatar: string;
}

export interface ChatMessage {
  id: string;
  sender: 'client' | 'designer';
  text: string;
  time: string;
  read?: boolean;
  attachment?: {
    name: string;
    size: string;
    thumbnail: string;
  };
}

export interface ChatThread {
  id: string;
  clientName: string;
  organization: string;
  projectTitle: string;
  avatar: string;
  online: boolean;
  pinned: boolean;
  approved: boolean;
  unreadCount: number;
  lastTime: string;
  previewText: string;
  tagColor: 'pink' | 'blue' | 'purple';
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timeLabel: string;
  unread: boolean;
  tone: 'green' | 'orange' | 'neutral';
  avatar?: string;
  targetScreen: ScreenId;
  targetProjectId?: string;
  targetThreadId?: string;
}

export interface CaseStudyComparison {
  beforeTitle: string;
  afterTitle: string;
  beforePoints: string[];
  afterPoints: string[];
}

export interface CaseStudy {
  id: string;
  category: string;
  portfolioSubtitle: string;
  year: string;
  title: string;
  summary: string;
  coverImage: string;
  problemTitle: string;
  problemText: string;
  processTitle: string;
  processText: string;
  metrics: {
    value: string;
    label: string;
    tone: 'green' | 'blue';
  }[];
  comparison?: CaseStudyComparison;
}

export interface MediaShowcaseItem {
  id: string;
  kind: 'social' | 'motion';
  kindLabel: string;
  title: string;
  client: string;
  dimensions: string;
  durationOrSlides: string;
  previewTag: string;
  palette: 'fuchsia' | 'violet' | 'sky' | 'emerald';
  summary: string;
}

export type TariffCategoryId = 'website' | 'mobile_app' | 'ui_ux' | 'social_graphics' | 'motion';

export interface TariffFeature {
  id: string;
  label: string;
  description: string;
  priceToman: number;
  extraDays: number;
}

export interface TariffCategory {
  id: TariffCategoryId;
  label: string;
  shortDesc: string;
  guildReference: string;
  basePriceToman: number;
  unitLabel: string;
  minUnits: number;
  maxUnits: number;
  unitPriceToman: number;
  baseDays: number;
  unitDays: number;
  defaultStages: string[];
  features: TariffFeature[];
}

export interface TariffConfig {
  guildYearLabel: string;
  urgencyMultiplier: number;
  categories: TariffCategory[];
}

export interface TariffSelection {
  categoryId: TariffCategoryId;
  units: number;
  selectedFeatureIds: string[];
  urgency: 'normal' | 'urgent';
}

export interface TariffQuoteResult {
  categoryId: TariffCategoryId;
  categoryLabel: string;
  guildReference: string;
  units: number;
  unitLabel: string;
  basePriceToman: number;
  unitsCostToman: number;
  featuresCostToman: number;
  subtotalToman: number;
  urgencySurchargeToman: number;
  totalPriceToman: number;
  prepaymentToman: number;
  estimatedDays: number;
  selectedFeatureLabels: string[];
  defaultStages: string[];
  summaryText: string;
}

export interface DesignerProfile {
  name: string;
  title: string;
  avatar: string;
  rating: string;
  reviewCount: number;
  successfulProjects: number;
  activeProjects: number;
  satisfactionRate: number;
  bio: string;
  skills: string[];
  skillDetails: { name: string; level: number; tool: string }[];
  reviews: {
    id: string;
    clientName: string;
    role: string;
    avatar: string;
    quote: string;
    project: string;
    rating: number;
  }[];
}

export interface AppSettings {
  autoProgressEmail: boolean;
  publicPortfolioAutoPublish: boolean;
}

export interface NewProjectDraft {
  title: string;
  clientName: string;
  category: string;
  description: string;
  deadlineLabel: string;
  accent: ProjectAccentTheme;
  initialStages: string[];
  githubRepo?: string;
  estimatedBudgetToman?: number;
}

export interface PortfolioAppState {
  theme: ThemeMode;
  projects: Project[];
  tasks: TaskItem[];
  calendarCards: CalendarProgressCard[];
  scheduleSlots: ScheduleSlotItem[];
  threads: ChatThread[];
  notifications: NotificationItem[];
  caseStudies: CaseStudy[];
  mediaShowcase: MediaShowcaseItem[];
  tariffConfig: TariffConfig;
  recentSearches: string[];
  profile: DesignerProfile;
  settings: AppSettings;
  activeProjectId: string;
  activeCaseStudyId: string;
  activeThreadId: string;
  clientSessionCode: string | null;
}
