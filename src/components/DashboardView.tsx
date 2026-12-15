import React from 'react';
import {
  ArrowLeft,
  Bell,
  Clock,
  FileText,
  FolderOpen,
  MessageSquare,
  MoreVertical,
  Plus,
  Search,
} from 'lucide-react';
import { ASSETS } from '../data/seedData';
import { PortfolioAppState, Project, ProjectFilter, ScreenId } from '../types/portfolio';
import { filterProjects, getUnreadCounts, toPersianDigits } from '../utils/portfolioLogic';
import { Avatar, ShowcaseImage, ThemeToggleButton } from './CommonUI';

interface DashboardViewProps {
  state: PortfolioAppState;
  filter: ProjectFilter;
  onChangeFilter: (f: ProjectFilter) => void;
  onToggleTheme: () => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenProject: (projectId: string) => void;
}

const FILTER_OPTIONS: ProjectFilter[] = ['همه', 'فعال', 'در انتظار تأیید', 'تحویل‌شده'];

const FOLDER_CARD_STYLES: Record<
  Project['accent'],
  { bg: string; tab: string; bar: string; text: string }
> = {
  green: {
    bg: 'bg-[#94eb95] dark:bg-emerald-950/70 dark:border dark:border-emerald-500/30',
    tab: 'bg-[#86db87] dark:bg-emerald-800/80',
    bar: 'bg-slate-900 dark:bg-emerald-300',
    text: 'text-slate-900 dark:text-emerald-50',
  },
  blue: {
    bg: 'bg-[#92c7fb] dark:bg-sky-950/70 dark:border dark:border-sky-500/30',
    tab: 'bg-[#7cb8f4] dark:bg-sky-800/80',
    bar: 'bg-slate-900 dark:bg-sky-300',
    text: 'text-slate-900 dark:text-sky-50',
  },
  cyan: {
    bg: 'bg-[#95eef3] dark:bg-cyan-950/70 dark:border dark:border-cyan-500/30',
    tab: 'bg-[#7be0e6] dark:bg-cyan-800/80',
    bar: 'bg-slate-900 dark:bg-cyan-300',
    text: 'text-slate-900 dark:text-cyan-50',
  },
  purple: {
    bg: 'bg-[#d4bcfb] dark:bg-violet-950/70 dark:border dark:border-violet-500/30',
    tab: 'bg-[#bfa3f3] dark:bg-violet-800/80',
    bar: 'bg-slate-900 dark:bg-violet-300',
    text: 'text-slate-900 dark:text-violet-50',
  },
  magenta: {
    bg: 'bg-[#f8b4d9] dark:bg-fuchsia-950/70 dark:border dark:border-fuchsia-500/30',
    tab: 'bg-[#e895c3] dark:bg-fuchsia-800/80',
    bar: 'bg-slate-900 dark:bg-fuchsia-300',
    text: 'text-slate-900 dark:text-fuchsia-50',
  },
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  filter,
  onChangeFilter,
  onToggleTheme,
  onNavigate,
  onOpenProject,
}) => {
  const counts = getUnreadCounts(state);
  const filteredProjects = filterProjects(state.projects, filter);
  const featuredProjects = filteredProjects.filter((p) => p.featured);
  const runningProjects = filteredProjects.filter((p) => !p.featured);
  const urgentProject = state.projects.find((p) => p.isUrgent) ?? state.projects[0];

  return (
    <div className="space-y-6">
      {/* Top Header Bar matching 01_f92efb7b.png */}
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-3 bg-white/95 dark:bg-[#191732] border border-slate-200/70 dark:border-violet-400/20 rounded-full py-1.5 pl-4 pr-1.5 shadow-sm hover:shadow transition-transform cursor-pointer"
        >
          <Avatar src={state.profile.avatar} alt={state.profile.name} sizeClass="w-10 h-10" />
          <div className="text-right">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">سلام،</div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
              {state.profile.name}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2.5">
          <ThemeToggleButton theme={state.theme} onToggle={onToggleTheme} className="lg:hidden" />

          <button
            type="button"
            onClick={() => onNavigate('notifications')}
            aria-label="اعلان‌ها"
            className="relative w-11 h-11 rounded-full bg-white/95 dark:bg-[#191732] text-slate-800 dark:text-slate-100 border border-slate-200/70 dark:border-violet-400/20 shadow-sm hover:scale-105 active:scale-95 transition-transform flex items-center justify-center cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {counts.unreadNotifications > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-[#b80066] ring-2 ring-white dark:ring-[#191732]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('create-project')}
            aria-label="ایجاد پروژه‌ی جدید"
            className="w-11 h-11 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white shadow-md shadow-fuchsia-900/25 hover:scale-105 active:scale-95 transition-transform flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Search & KPI Grid (responsive: stacked on mobile, balanced 2-col on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Global Search Trigger Pill */}
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="w-full flex items-center justify-between gap-3 bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] px-4 sm:px-5 py-3.5 sm:py-4 card-elevated text-right hover:border-fuchsia-400/50 transition-transform cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              <Search className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0" />
              <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-snug">
                جست‌وجوی پروژه‌ها، فایل‌ها و مشتریان...
              </span>
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-[#232042] text-xs font-semibold text-slate-600 dark:text-slate-300 shrink-0">
              سراسری
            </span>
          </button>

          {/* 3 KPI Stat Cards */}
          <div className="grid grid-cols-3 gap-3 flex-1">
            <button
              type="button"
              onClick={() => onChangeFilter('فعال')}
              className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-3xl p-4 card-elevated flex flex-col items-center justify-center text-center hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <span className="text-2xl sm:text-3xl font-extrabold text-[#b80066] dark:text-fuchsia-400 tabular-nums">
                {toPersianDigits(counts.activeProjectsCount)}
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1">
                پروژه‌ی فعال
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-3xl p-4 card-elevated flex flex-col items-center justify-center text-center hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <span className="text-2xl sm:text-3xl font-extrabold text-[#d9480f] dark:text-orange-400 tabular-nums">
                {toPersianDigits(counts.urgentDeadlinesCount || 2)}
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1">
                ددلاین نزدیک
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('messages')}
              className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-3xl p-4 card-elevated flex flex-col items-center justify-center text-center hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <span className="text-2xl sm:text-3xl font-extrabold text-[#0077b6] dark:text-sky-400 tabular-nums">
                {toPersianDigits(state.threads.length)}
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1">
                پیام جدید
              </span>
            </button>
          </div>
        </div>

        {/* Public Portfolio & Urgent Delivery Banners */}
        <div className="lg:col-span-7 flex flex-col gap-4 justify-between">
          {/* Live Client Portfolio Banner */}
          <button
            type="button"
            onClick={() => onNavigate('portfolio')}
            className="w-full bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[26px] p-4 card-elevated flex items-center justify-between gap-4 text-right hover:border-fuchsia-400/50 transition-transform cursor-pointer group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <ShowcaseImage
                src={ASSETS.fintechMockup}
                alt="پورتفولیوی زنده مشتریان"
                className="w-16 h-14 rounded-2xl shrink-0 shadow-sm"
              />
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                  پورتفولیوی زنده مشتریان
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  مشاهده‌ی ویترین عمومی نمونه‌کارها و ورود با کد پروژه
                </div>
              </div>
            </div>
            <span className="w-10 h-10 rounded-full bg-fuchsia-50 dark:bg-fuchsia-950/60 text-[#b80066] dark:text-fuchsia-300 flex items-center justify-center shrink-0 group-hover:-translate-x-1 transition-transform">
              <ArrowLeft className="w-5 h-5" />
            </span>
          </button>

          {/* Tariff Estimator Quick Banner */}
          <button
            type="button"
            onClick={() => onNavigate('tariff-calculator')}
            className="w-full bg-gradient-to-l from-[#121124] via-[#221c44] to-[#6d1351] text-white rounded-[26px] p-4 card-elevated flex items-center justify-between gap-4 text-right hover:opacity-95 transition-transform cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-extrabold truncate">
                محاسبه‌گر آنلاین تعرفه اصناف ۱۴۰۵
              </div>
              <div className="text-xs text-white/80 mt-0.5 truncate">
                برآورد لحظه‌ای سایت، اپ موبایل، گرافیک سوشال و موشن با انتخاب قابلیت‌ها
              </div>
            </div>
            <span className="px-3.5 py-2 rounded-full bg-white text-slate-900 text-xs font-extrabold whitespace-nowrap shrink-0">
              محاسبه قیمت
            </span>
          </button>

          {/* Urgent Deadline Alert Card */}
          {urgentProject && (
            <button
              type="button"
              onClick={() => onOpenProject(urgentProject.id)}
              className="w-full bg-white/95 dark:bg-[#191426] border-2 border-[#d9480f]/80 dark:border-orange-500/60 rounded-[26px] p-4 card-elevated flex items-center justify-between gap-3 text-right hover:shadow-md transition-transform cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-orange-50 dark:bg-orange-950/60 text-[#d9480f] dark:text-orange-400 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                    تحویل {urgentProject.title.replace('طراحی ', '')}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {urgentProject.deadlineLabel} • نیازمند تأیید نهایی
                  </div>
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-full bg-orange-50 dark:bg-orange-950/70 text-[#d9480f] dark:text-orange-300 text-xs font-bold whitespace-nowrap shrink-0 tabular-nums">
                {toPersianDigits(urgentProject.daysRemaining ?? 3)} روز مانده
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Segmented Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChangeFilter(opt)}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-transform cursor-pointer ${
                active
                  ? 'bg-[#121124] dark:bg-fuchsia-600 text-white shadow-sm'
                  : 'bg-white/95 dark:bg-[#191732] text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-violet-400/20 hover:bg-white dark:hover:bg-[#221f42]'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {/* Featured Projects Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            پروژه‌های شاخص
          </h2>
          <button
            type="button"
            onClick={() => onChangeFilter('همه')}
            className="text-xs sm:text-sm font-bold text-[#b80066] dark:text-fuchsia-400 hover:underline cursor-pointer"
          >
            مشاهده همه
          </button>
        </div>

        {featuredProjects.length === 0 ? (
          <div className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-3xl p-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              پروژه‌ی شاخصی با فیلتر «{filter}» یافت نشد.
            </p>
            <button
              type="button"
              onClick={() => onChangeFilter('همه')}
              className="mt-3 px-4 py-2 rounded-full bg-[#b80066] text-white text-xs font-bold cursor-pointer"
            >
              نمایش همه‌ی پروژه‌ها
            </button>
          </div>
        ) : (
          <div className="flex lg:grid lg:grid-cols-2 gap-4 overflow-x-auto lg:overflow-visible no-scrollbar pb-2">
            {featuredProjects.map((project, index) => {
              const isPrimaryMagenta = project.accent === 'magenta' || index === 0;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onOpenProject(project.id)}
                  className={`min-w-[300px] sm:min-w-[330px] lg:min-w-0 text-right rounded-[30px] p-5 sm:p-6 transition-transform hover:-translate-y-0.5 cursor-pointer relative overflow-hidden ${
                    isPrimaryMagenta
                      ? 'bg-gradient-to-br from-[#a5005c] via-[#bf0069] to-[#d4127b] text-white shadow-xl shadow-fuchsia-900/25'
                      : 'bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 text-slate-900 dark:text-white card-elevated'
                  }`}
                >
                  {/* Subtle decorative circle wave */}
                  {isPrimaryMagenta && (
                    <div
                      aria-hidden="true"
                      className="absolute -top-12 -left-12 w-40 h-40 rounded-full bg-white/10 pointer-events-none"
                    />
                  )}

                  <div className="flex items-start justify-between gap-3 relative z-10">
                    <div>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold ${
                          isPrimaryMagenta
                            ? 'bg-white text-[#b80066]'
                            : 'bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300'
                        }`}
                      >
                        {project.status}
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold mt-3 leading-snug">
                        {project.title}
                      </h3>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`p-1.5 rounded-full ${
                        isPrimaryMagenta ? 'text-white/90' : 'text-slate-500'
                      }`}
                    >
                      <MoreVertical className="w-5 h-5" />
                    </span>
                  </div>

                  {/* Progress Row */}
                  <div className="mt-5 relative z-10">
                    <div className="flex items-center justify-between text-xs font-bold mb-2">
                      <span className={isPrimaryMagenta ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'}>
                        پیشرفت پروژه
                      </span>
                      <span className="tabular-nums">{toPersianDigits(project.progress)}%</span>
                    </div>
                    <div
                      className={`w-full h-2.5 rounded-full overflow-hidden ${
                        isPrimaryMagenta ? 'bg-white/25' : 'bg-slate-100 dark:bg-[#252246]'
                      }`}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isPrimaryMagenta
                            ? 'bg-gradient-to-l from-amber-200 to-yellow-300'
                            : 'bg-gradient-to-l from-[#b80066] to-violet-500'
                        }`}
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Docs & Comments */}
                  <div
                    className={`flex items-center gap-4 mt-4 text-xs font-medium relative z-10 tabular-nums ${
                      isPrimaryMagenta ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-4 h-4" />
                      <span>{toPersianDigits(project.docsCount)} مستندات</span>
                    </span>
                    <span aria-hidden="true">|</span>
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4" />
                      <span>{toPersianDigits(project.commentsCount)} دیدگاه</span>
                    </span>
                  </div>

                  {/* Footer Avatars + Deadline */}
                  <div className="flex items-center justify-between gap-2 mt-5 pt-2 relative z-10">
                    <div className="flex items-center -space-x-2 space-x-reverse">
                      {project.team.slice(0, 3).map((member) => (
                        <Avatar
                          key={member.id}
                          src={member.avatar}
                          alt={member.name}
                          sizeClass="w-8 h-8"
                          ringClass={
                            isPrimaryMagenta
                              ? 'ring-2 ring-[#b80066]'
                              : 'ring-2 ring-white dark:ring-[#16142c]'
                          }
                        />
                      ))}
                      {project.extraTeamCount > 0 && (
                        <span
                          className={`w-8 h-8 rounded-full text-[11px] font-bold flex items-center justify-center tabular-nums ${
                            isPrimaryMagenta
                              ? 'bg-white text-slate-900 ring-2 ring-[#b80066]'
                              : 'bg-slate-100 dark:bg-[#232042] text-slate-700 dark:text-slate-200 ring-2 ring-white dark:ring-[#16142c]'
                          }`}
                        >
                          +{toPersianDigits(project.extraTeamCount)}
                        </span>
                      )}
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold tabular-nums ${
                        isPrimaryMagenta
                          ? 'bg-white text-slate-900'
                          : 'bg-slate-100 dark:bg-[#232042] text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>{project.deadlineLabel}</span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Running Projects Folder-Tab Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            پروژه‌های در حال اجرا
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('tasks')}
            className="text-xs sm:text-sm font-bold text-[#b80066] dark:text-fuchsia-400 hover:underline cursor-pointer"
          >
            تابلوی تسک‌ها
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 pt-2">
          {(runningProjects.length > 0 ? runningProjects : state.projects.slice(2, 6)).map((project) => {
            const style = FOLDER_CARD_STYLES[project.accent] ?? FOLDER_CARD_STYLES.blue;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onOpenProject(project.id)}
                className={`relative rounded-[24px] p-4 pt-5 text-right transition-transform hover:-translate-y-1 cursor-pointer ${style.bg} ${style.text}`}
              >
                {/* Folder top tab */}
                <span
                  aria-hidden="true"
                  className={`absolute -top-2 right-5 w-14 h-3 rounded-t-xl ${style.tab}`}
                />

                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-extrabold truncate">
                    {project.title}
                  </span>
                  <span className="text-xs opacity-70">•••</span>
                </div>

                <div className="flex items-center gap-1.5 mt-3 text-xs opacity-80 tabular-nums">
                  <FolderOpen className="w-4 h-4 shrink-0" />
                  <span>{toPersianDigits(project.fileCount)} فایل</span>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span className="opacity-80">پیشرفت</span>
                    <span className="tabular-nums">{toPersianDigits(project.progress)}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/55 dark:bg-black/30 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
