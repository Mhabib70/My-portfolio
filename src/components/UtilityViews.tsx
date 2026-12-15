import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Clock,
  FolderKanban,
  GitBranch,
  History,
  LayoutGrid,
  Search,
} from 'lucide-react';
import type {
  NewProjectDraft,
  NotificationItem,
  PortfolioAppState,
  ProjectAccentTheme,
  ThemeMode,
} from '../types/portfolio';
import {
  formatToman,
  searchWorkspace,
  toPersianDigits,
  validateNewProjectDraft,
} from '../utils/portfolioLogic';
import { Avatar, BackButton, SubScreenHeader, ThemeToggleButton } from './CommonUI';

/* 1. Notifications View (08_05fbb37b.png) */
interface NotificationsViewProps {
  notifications: NotificationItem[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBack: () => void;
  onMarkAllRead: () => void;
  onOpenNotification: (n: NotificationItem) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  theme,
  onToggleTheme,
  onBack,
  onMarkAllRead,
  onOpenNotification,
}) => {
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <SubScreenHeader
        title="اعلان‌ها"
        onBack={onBack}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400 tabular-nums">
          امروز {toPersianDigits(unreadCount)} اعلان جدید
        </span>
        <button
          type="button"
          onClick={onMarkAllRead}
          className="text-xs sm:text-sm font-extrabold text-[#b80066] dark:text-fuchsia-400 hover:underline cursor-pointer"
        >
          علامت‌گذاری همه به‌عنوان خوانده‌شده
        </button>
      </div>

      <div className="space-y-3.5">
        {notifications.map((notif) => {
          const borderClass =
            notif.unread && notif.tone === 'green'
              ? 'border-2 border-emerald-600/80 dark:border-emerald-500/70'
              : notif.unread && notif.tone === 'orange'
              ? 'border-2 border-[#d9480f]/80 dark:border-orange-500/70'
              : 'border border-slate-200/70 dark:border-violet-400/20';

          return (
            <button
              key={notif.id}
              type="button"
              onClick={() => onOpenNotification(notif)}
              className={`w-full text-right bg-white/95 dark:bg-[#16142c] rounded-[28px] p-4 sm:p-5 card-elevated flex items-start gap-3.5 transition-transform hover:-translate-y-0.5 cursor-pointer ${borderClass}`}
            >
              {notif.avatar ? (
                <Avatar src={notif.avatar} alt={notif.title} sizeClass="w-12 h-12" />
              ) : (
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                    notif.tone === 'green'
                      ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400'
                      : 'bg-orange-50 dark:bg-orange-950/70 text-[#d9480f] dark:text-orange-400'
                  }`}
                >
                  {notif.tone === 'green' ? (
                    <BadgeCheck className="w-6 h-6" />
                  ) : (
                    <Clock className="w-6 h-6" />
                  )}
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                    {notif.title}
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                    {notif.timeLabel}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {notif.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* 2. Global Search View (10_8c2972ea.png) */
interface GlobalSearchViewProps {
  state: PortfolioAppState;
  onBack: () => void;
  onSelectResult: (targetScreen: 'project-detail' | 'tasks' | 'case-study', targetId: string) => void;
}

export const GlobalSearchView: React.FC<GlobalSearchViewProps> = ({
  state,
  onBack,
  onSelectResult,
}) => {
  const [query, setQuery] = useState('');
  const results = searchWorkspace(state, query);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <header className="flex items-center gap-3">
        <BackButton onClick={onBack} />
        <div className="flex-1 flex items-center gap-3 bg-white/95 dark:bg-[#16142c] border border-slate-200/80 dark:border-violet-400/25 rounded-full px-4 h-12 shadow-sm">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجوی پروژه، تسک یا فایل..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
        </div>
      </header>

      {/* Recent Searches */}
      <section className="space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          جست‌وجوهای اخیر
        </h2>
        <div className="flex flex-wrap gap-2.5">
          {state.recentSearches.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 shadow-xs hover:border-[#b80066] cursor-pointer transition-colors"
            >
              <History className="w-4 h-4 text-slate-400" />
              <span>{term}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Suggested / Live Results */}
      <section className="space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          {query.trim() ? 'نتایج جست‌وجو' : 'نتایج پیشنهادی'}
        </h2>

        {results.length === 0 ? (
          <div className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-3xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            موردی مطابق «{query}» یافت نشد.
          </div>
        ) : (
          <div className="space-y-3">
            {results.slice(0, 6).map((item) => {
              const iconBg =
                item.kind === 'project'
                  ? 'bg-rose-50 text-[#b80066] dark:bg-fuchsia-950/70 dark:text-fuchsia-300'
                  : item.kind === 'task'
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-300'
                  : 'bg-sky-50 text-[#0077b6] dark:bg-sky-950/70 dark:text-sky-300';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectResult(item.targetScreen, item.targetId)}
                  className="w-full text-right bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[26px] p-4 card-elevated flex items-center justify-between gap-3 hover:-translate-y-0.5 transition-transform cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${iconBg}`}
                    >
                      {item.kind === 'project' ? (
                        <LayoutGrid className="w-5 h-5" />
                      ) : item.kind === 'task' ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <BookOpen className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <ArrowLeft className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

/* 3. Create Project 3-Step Wizard View (11_5eb3d48e.png) + Tariff Preset & GitHub Link */
export interface WizardPreset {
  title?: string;
  category?: string;
  description?: string;
  estimatedBudgetToman?: number;
  initialStages?: string[];
}

interface CreateProjectWizardViewProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBack: () => void;
  onCreateProject: (draft: NewProjectDraft) => void;
  initialPreset?: WizardPreset;
}

const ACCENT_CHOICES: { id: ProjectAccentTheme; label: string; dot: string }[] = [
  { id: 'magenta', label: 'سرخابی شاخص', dot: 'bg-[#b80066]' },
  { id: 'blue', label: 'آبی آسمانی', dot: 'bg-sky-400' },
  { id: 'green', label: 'سبز نعنایی', dot: 'bg-emerald-400' },
  { id: 'purple', label: 'بنفش پاستلی', dot: 'bg-violet-400' },
];

export const CreateProjectWizardView: React.FC<CreateProjectWizardViewProps> = ({
  theme,
  onToggleTheme,
  onBack,
  onCreateProject,
  initialPreset,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [title, setTitle] = useState(initialPreset?.title ?? '');
  const [clientName, setClientName] = useState('');
  const [category, setCategory] = useState(initialPreset?.category ?? 'طراحی وب‌سایت و اپ');
  const [deadlineLabel, setDeadlineLabel] = useState('۲۵ دی ۱۴۰۵');
  const [description, setDescription] = useState(initialPreset?.description ?? '');
  const [githubRepo, setGithubRepo] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState(
    initialPreset?.estimatedBudgetToman ?? 28_000_000
  );
  const [accent, setAccent] = useState<ProjectAccentTheme>('magenta');
  const [stagesText, setStagesText] = useState(
    initialPreset?.initialStages?.join(', ') || 'وایرفریم, رابط کاربری, پروتوتایپ, تحویل'
  );
  const [error, setError] = useState<string | null>(null);

  const buildDraft = (): NewProjectDraft => ({
    title,
    clientName,
    category,
    deadlineLabel,
    description,
    githubRepo: githubRepo.trim() || undefined,
    estimatedBudgetToman: estimatedBudget,
    accent,
    initialStages: stagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  });

  const handleNext = () => {
    if (step === 1) {
      const check = validateNewProjectDraft(buildDraft());
      if (!check.valid) {
        setError(check.error ?? 'اطلاعات پروژه را تکمیل کنید.');
        return;
      }
      setError(null);
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const draft = buildDraft();
    const check = validateNewProjectDraft(draft);
    if (!check.valid) {
      setStep(1);
      setError(check.error ?? 'اطلاعات پروژه ناقص است.');
      return;
    }
    onCreateProject(draft);
  };

  const progressPercent = step === 1 ? 33 : step === 2 ? 67 : 100;

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {/* Header matching 11_5eb3d48e.png */}
      <header className="flex items-center justify-between gap-3">
        <BackButton
          onClick={() => {
            if (step > 1) setStep((s) => (s - 1) as 1 | 2);
            else onBack();
          }}
        />
        <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          ایجاد پروژه‌ی جدید
        </h1>
        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-[#191732] border border-slate-200/70 dark:border-violet-400/20 text-xs font-extrabold text-[#b80066] dark:text-fuchsia-400 shadow-xs whitespace-nowrap tabular-nums">
            مرحله {toPersianDigits(step)} از ۳
          </span>
          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} className="w-10 h-10 lg:hidden" />
        </div>
      </header>

      {/* Progress Bar */}
      <div className="w-full h-2 rounded-full bg-white/80 dark:bg-[#191732] overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-l from-[#b80066] to-violet-400 transition-transform duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Wizard Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[32px] p-5 sm:p-7 card-elevated space-y-5"
      >
        {step === 1 && (
          <>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              اطلاعات پایه‌ی پروژه
            </h2>

            {initialPreset?.estimatedBudgetToman && (
              <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 p-3 text-xs font-bold text-emerald-800 dark:text-emerald-200 tabular-nums">
                مبلغ برآورد تعرفه صنفی انتخاب‌شده: {formatToman(initialPreset.estimatedBudgetToman)}
              </div>
            )}

            <div className="space-y-2">
              <label
                htmlFor="wizard-title"
                className="block text-sm font-extrabold text-slate-900 dark:text-white"
              >
                عنوان پروژه
              </label>
              <input
                id="wizard-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError(null);
                }}
                placeholder="مثلاً: طراحی اپلیکیشن رزرو آنلاین"
                className="w-full h-12 px-5 rounded-full bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/25 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-2 focus:outline-fuchsia-600"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="wizard-client"
                className="block text-sm font-extrabold text-slate-900 dark:text-white"
              >
                نام کارفرما / برند
              </label>
              <input
                id="wizard-client"
                type="text"
                value={clientName}
                onChange={(e) => {
                  setClientName(e.target.value);
                  setError(null);
                }}
                placeholder="مثلاً: استارتاپ سفرنو"
                className="w-full h-12 px-5 rounded-full bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/25 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-2 focus:outline-fuchsia-600"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-bold text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="w-full py-3.5 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-sm font-extrabold shadow-md cursor-pointer transition-colors"
            >
              مرحله‌ی بعد
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              دسته‌بندی، زمان‌بندی و رنگ کارت
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="wizard-category"
                  className="block text-xs font-extrabold text-slate-700 dark:text-slate-200"
                >
                  حوزه طراحی
                </label>
                <input
                  id="wizard-category"
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/25 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="wizard-deadline"
                  className="block text-xs font-extrabold text-slate-700 dark:text-slate-200"
                >
                  تاریخ تحویل پیش‌بینی‌شده
                </label>
                <input
                  id="wizard-deadline"
                  type="text"
                  value={deadlineLabel}
                  onChange={(e) => setDeadlineLabel(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/25 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="wizard-budget"
                  className="block text-xs font-extrabold text-slate-700 dark:text-slate-200"
                >
                  بودجه برآوردی (تومان)
                </label>
                <input
                  id="wizard-budget"
                  type="number"
                  dir="ltr"
                  value={estimatedBudget}
                  onChange={(e) => setEstimatedBudget(Number(e.target.value) || 0)}
                  className="w-full h-11 px-4 rounded-2xl bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/25 text-sm font-latin"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="wizard-github"
                  className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200"
                >
                  <GitBranch className="w-3.5 h-3.5 text-[#b80066] dark:text-fuchsia-400" />
                  <span>مخزن گیت‌هاب (اختیاری)</span>
                </label>
                <input
                  id="wizard-github"
                  type="text"
                  dir="ltr"
                  value={githubRepo}
                  onChange={(e) => setGithubRepo(e.target.value)}
                  placeholder="owner/repo"
                  className="w-full h-11 px-4 rounded-2xl bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/25 text-sm font-latin"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="wizard-desc"
                className="block text-xs font-extrabold text-slate-700 dark:text-slate-200"
              >
                خلاصه اهداف پروژه
              </label>
              <textarea
                id="wizard-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="توضیح کوتاهی درباره نیازهای کارفرما و خروجی‌های کلیدی..."
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/25 text-sm"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-extrabold text-slate-700 dark:text-slate-200">
                پالت کارت پروژه
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ACCENT_CHOICES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setAccent(c.id)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-2xl border text-xs font-bold cursor-pointer ${
                      accent === c.id
                        ? 'border-[#b80066] bg-fuchsia-50 dark:bg-fuchsia-950/50 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-violet-400/20 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded-full ${c.dot}`} />
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-6 py-3.5 rounded-full bg-slate-100 dark:bg-[#232042] text-slate-800 dark:text-white text-sm font-bold cursor-pointer"
              >
                قبلی
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 py-3.5 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-sm font-extrabold cursor-pointer"
              >
                مرحله‌ی بعد
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              تنظیم مراحل تحویل و انتشار
            </h2>

            <div className="space-y-2">
              <label
                htmlFor="wizard-stages"
                className="block text-xs font-extrabold text-slate-700 dark:text-slate-200"
              >
                مراحل پیشرفت (با ویرگول جدا کنید)
              </label>
              <input
                id="wizard-stages"
                type="text"
                value={stagesText}
                onChange={(e) => setStagesText(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/25 text-sm"
              />
            </div>

            <div className="rounded-3xl bg-slate-50 dark:bg-[#100e22] border border-slate-200/80 dark:border-violet-400/20 p-4 space-y-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white">
                <FolderKanban className="w-4 h-4 text-[#b80066] dark:text-fuchsia-400" />
                <span>پیش‌نمایش خلاصه پروژه</span>
              </div>
              <div className="text-slate-600 dark:text-slate-300">عنوان: {title}</div>
              <div className="text-slate-600 dark:text-slate-300">کارفرما: {clientName}</div>
              <div className="text-slate-600 dark:text-slate-300 tabular-nums">
                مبلغ برآورد: {formatToman(estimatedBudget)} • ددلاین: {deadlineLabel}
              </div>
              {githubRepo.trim() && (
                <div className="text-slate-600 dark:text-slate-300 font-latin">
                  GitHub: {githubRepo.trim()}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-3.5 rounded-full bg-slate-100 dark:bg-[#232042] text-slate-800 dark:text-white text-sm font-bold cursor-pointer"
              >
                قبلی
              </button>
              <button
                type="submit"
                className="flex-1 py-3.5 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-sm font-extrabold shadow-md cursor-pointer"
              >
                ساخت و ثبت پروژه
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
};
