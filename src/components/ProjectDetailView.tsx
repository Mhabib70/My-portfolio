import React, { useState } from 'react';
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  FileCode2,
  GitBranch,
  GitCommitHorizontal,
  MessageSquare,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  GitHubSyncSnapshot,
  Project,
  ProjectFile,
  ThemeMode,
} from '../types/portfolio';
import {
  buildDefaultBillingMilestones,
  computeBillingTotals,
  formatToman,
  toPersianDigits,
} from '../utils/portfolioLogic';
import { ShowcaseImage, SubScreenHeader } from './CommonUI';

interface ProjectDetailViewProps {
  project: Project;
  theme: ThemeMode;
  clientModeCode?: string | null;
  onToggleTheme: () => void;
  onBack: () => void;
  onAdvanceStage: (projectId: string) => void;
  onApplyGithubSync: (projectId: string, snapshot: GitHubSyncSnapshot) => void;
  onToggleBillingMilestone: (projectId: string, milestoneId: string) => void;
  onOpenChat: () => void;
  onExitClientMode?: () => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  project,
  theme,
  clientModeCode,
  onToggleTheme,
  onBack,
  onAdvanceStage,
  onApplyGithubSync,
  onToggleBillingMilestone,
  onOpenChat,
  onExitClientMode,
}) => {
  const [previewFile, setPreviewFile] = useState<ProjectFile | null>(null);
  const [stageFeedback, setStageFeedback] = useState<string | null>(null);
  const [repoInput, setRepoInput] = useState(project.githubRepo ?? 'vercel/commerce');
  const [syncingGithub, setSyncingGithub] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);

  const allCompleted = project.stages.every((s) => s.status === 'completed');
  const billingMilestones =
    project.billingMilestones && project.billingMilestones.length > 0
      ? project.billingMilestones
      : buildDefaultBillingMilestones(project.estimatedBudgetToman ?? 28_000_000);
  const billingTotals = computeBillingTotals(project);

  const handleApproveStage = () => {
    onAdvanceStage(project.id);
    setStageFeedback('مرحله فعلی با موفقیت تأیید شد و به کارفرما اطلاع‌رسانی گردید.');
    setTimeout(() => setStageFeedback(null), 3500);
  };

  const handleSyncGithub = async () => {
    if (!repoInput.trim()) {
      setGithubError('لطفاً نام مخزن گیت‌هاب را به‌صورت owner/repo وارد کنید.');
      return;
    }
    setSyncingGithub(true);
    setGithubError(null);
    try {
      const response = await fetch(
        `/api/github/sync?repo=${encodeURIComponent(repoInput.trim())}`
      );
      const data = await response.json();
      if (!response.ok) {
        setGithubError(data.error || 'خطا در همگام‌سازی گیت‌هاب.');
        return;
      }
      onApplyGithubSync(project.id, data as GitHubSyncSnapshot);
      setStageFeedback(`مخزن گیت‌هاب ${data.repo} به‌صورت زنده با نقشه‌راه پروژه همگام‌سازی شد.`);
      setTimeout(() => setStageFeedback(null), 3500);
    } catch {
      setGithubError('ارتباط با سرویس همگام‌سازی گیت‌هاب برقرار نشد.');
    } finally {
      setSyncingGithub(false);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <SubScreenHeader
        title="جزئیات پروژه"
        onBack={onBack}
        theme={theme}
        onToggleTheme={onToggleTheme}
        leftExtra={
          clientModeCode ? (
            <button
              type="button"
              onClick={onExitClientMode}
              className="px-3 py-1.5 rounded-full bg-fuchsia-50 dark:bg-fuchsia-950/60 text-[#b80066] dark:text-fuchsia-300 text-xs font-bold cursor-pointer"
            >
              خروج از پنل مشتری
            </button>
          ) : null
        }
      />

      {/* Hero Showcase Card matching 04_b4c90764.png */}
      <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[30px] overflow-hidden card-elevated">
        <div className="relative">
          <ShowcaseImage
            src={project.coverImage}
            alt={project.title}
            className="w-full h-56 sm:h-72 object-cover"
          />
          <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-white/90 dark:bg-[#121124]/90 backdrop-blur-md text-xs font-bold font-latin text-slate-900 dark:text-white shadow-sm">
            {project.trackingCode}
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-2.5">
          <div className="text-xs font-bold text-[#b80066] dark:text-fuchsia-400">
            {project.category} • کارفرما: {project.clientName}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            {project.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {project.description}
          </p>
        </div>
      </section>

      {/* Progress Milestones Stepper Card */}
      <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            مراحل پیشرفت
          </h3>
          <span className="text-base font-extrabold text-[#b80066] dark:text-fuchsia-400 tabular-nums">
            {toPersianDigits(project.progress)}%
          </span>
        </div>

        <div className="flex items-start justify-between gap-2 overflow-x-auto no-scrollbar py-1">
          {project.stages.map((stage, idx) => {
            const isCompleted = stage.status === 'completed';
            const isActive = stage.status === 'active';
            return (
              <React.Fragment key={stage.id}>
                <div className="flex flex-col items-center gap-2 min-w-[64px] text-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-extrabold transition-transform tabular-nums ${
                      isCompleted
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : isActive
                        ? 'bg-[#b80066] text-white shadow-md ring-4 ring-fuchsia-200 dark:ring-fuchsia-900/50'
                        : 'bg-slate-100 dark:bg-[#232042] text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {isCompleted ? <Check className="w-5 h-5" /> : toPersianDigits(idx + 1)}
                  </div>
                  <span
                    className={`text-xs font-bold whitespace-nowrap ${
                      isActive
                        ? 'text-[#b80066] dark:text-fuchsia-400'
                        : isCompleted
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {stage.label}
                  </span>
                </div>

                {idx < project.stages.length - 1 && (
                  <div className="flex-1 pt-5 min-w-[18px]">
                    <div
                      className={`h-1 rounded-full ${
                        isCompleted ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-[#252246]'
                      }`}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>

      {/* Live GitHub Roadmap Sync Card */}
      <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-slate-900 dark:bg-violet-950 text-white dark:text-violet-200 flex items-center justify-center shrink-0">
              <GitBranch className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                همگام‌سازی لحظه‌ای نقشه راه گیت‌هاب
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                تبدیل خودکار کامیت‌ها و مایلستون‌های گیت‌هاب به گزارش شفاف برای کارفرما
              </p>
            </div>
          </div>

          {project.githubLastSyncedAt && (
            <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold self-start sm:self-center tabular-nums">
              آخرین همگام‌سازی: {project.githubLastSyncedAt}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            dir="ltr"
            value={repoInput}
            onChange={(e) => {
              setRepoInput(e.target.value);
              setGithubError(null);
            }}
            placeholder="owner/repo (e.g. vercel/commerce)"
            aria-label="آدرس مخزن گیت‌هاب"
            className="flex-1 h-11 px-4 rounded-2xl bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/25 text-xs sm:text-sm font-latin text-slate-900 dark:text-white focus:outline-2 focus:outline-fuchsia-600"
          />
          <button
            type="button"
            onClick={handleSyncGithub}
            disabled={syncingGithub}
            className="h-11 px-5 rounded-2xl bg-[#121124] dark:bg-fuchsia-600 hover:opacity-95 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer shrink-0 transition-transform active:scale-[0.98]"
          >
            <RefreshCw className={`w-4 h-4 ${syncingGithub ? 'animate-spin' : ''}`} />
            <span>{syncingGithub ? 'در حال دریافت تغییرات...' : 'همگام‌سازی لحظه‌ای گیت‌هاب'}</span>
          </button>
        </div>

        {githubError && (
          <p role="alert" className="text-xs font-bold text-rose-600 dark:text-rose-400">
            {githubError}
          </p>
        )}

        {project.githubSync && (
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 dark:bg-[#100e22] p-3.5 text-xs">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-latin font-bold text-slate-900 dark:text-white">
                  {project.githubSync.fullName}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 font-latin">
                  branch: {project.githubSync.defaultBranch}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-100 dark:bg-fuchsia-950/70 text-[#b80066] dark:text-fuchsia-300 font-bold tabular-nums">
                  پیشرفت مخزن: {toPersianDigits(project.githubSync.suggestedProgress)}%
                </span>
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {toPersianDigits(project.githubSync.branchesCount)} شاخه •{' '}
                  {toPersianDigits(project.githubSync.commits.length)} کامیت اخیر
                </span>
              </div>
              <a
                href={project.githubSync.htmlUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#b80066] dark:text-fuchsia-300 font-bold hover:underline"
              >
                <span>مشاهده در گیت‌هاب</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="space-y-2">
              {project.githubSync.commits.slice(0, 4).map((commit) => (
                <div
                  key={commit.sha}
                  className="rounded-2xl border border-slate-200/70 dark:border-violet-400/15 p-3 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <GitCommitHorizontal className="w-4 h-4 text-[#b80066] dark:text-fuchsia-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {commit.persianSummary}
                      </div>
                      <div className="text-[11px] font-latin text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {commit.author} • {commit.rawMessage}
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-[#232042] text-[11px] font-latin text-slate-700 dark:text-slate-200 shrink-0">
                    {commit.shortSha}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Milestone Billing & Financial Installments Card */}
      <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                برنامه‌ی مالی و اقساط مراحل پروژه
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                مبلغ کل قرارداد: {formatToman(billingTotals.totalToman)} • پرداخت‌شده:{' '}
                {formatToman(billingTotals.paidToman)}
              </p>
            </div>
          </div>
          <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {toPersianDigits(billingTotals.paidPercent)}% تسویه‌شده
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-[#232042] overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400"
            style={{ width: `${billingTotals.paidPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {billingMilestones.map((item) => {
            const isPaid = item.status === 'paid';
            const isDue = item.status === 'due';
            return (
              <div
                key={item.id}
                className={`rounded-2xl p-4 border space-y-2.5 flex flex-col justify-between ${
                  isPaid
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-500/35'
                    : isDue
                    ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-500/40'
                    : 'bg-slate-50/70 dark:bg-[#100e22] border-slate-200/80 dark:border-violet-400/15'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-[#b80066] dark:text-fuchsia-300">
                      {item.stageLabel}
                    </span>
                    {isPaid && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                    {item.title}
                  </div>
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                    {formatToman(item.amountToman)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleBillingMilestone(project.id, item.id)}
                  className={`w-full py-2 px-3 rounded-xl text-[11px] font-extrabold cursor-pointer ${
                    isPaid
                      ? 'bg-emerald-600 text-white'
                      : isDue
                      ? 'bg-[#b80066] hover:bg-[#9f0058] text-white'
                      : 'bg-white dark:bg-[#191732] border border-slate-200 dark:border-violet-400/20 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {isPaid ? 'پرداخت‌شده (تغییر وضعیت)' : isDue ? 'ثبت پرداخت و تأیید قسط' : 'تغییر به پرداخت‌شده'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Files & Deliverables + Timeline (2-column on desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        {/* Files & Outputs */}
        <section className="space-y-3">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            فایل‌ها و خروجی‌ها
          </h3>
          <div className="space-y-3">
            {project.files.map((file) => (
              <div
                key={file.id}
                className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[26px] p-4 card-elevated flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ShowcaseImage
                    src={file.thumbnail}
                    alt={file.title}
                    className="w-14 h-12 rounded-2xl shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                      {file.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate tabular-nums">
                      {file.meta}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenChat}
                    aria-label={`ارسال نظر برای ${file.title}`}
                    className="w-10 h-10 rounded-full bg-slate-100 dark:bg-[#232042] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#2e2a54] flex items-center justify-center cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewFile(file)}
                    aria-label={`دانلود ${file.title}`}
                    className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 hover:bg-sky-200 dark:hover:bg-sky-900 flex items-center justify-center cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Activity Timeline */}
        <section className="space-y-3">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            تایم‌لاین فعالیت‌ها
          </h3>
          <div className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[26px] p-5 card-elevated space-y-4">
            {project.activities.slice(0, 8).map((act, idx) => (
              <div
                key={act.id}
                className={`pr-4 border-r-2 ${
                  idx === 0
                    ? 'border-[#b80066] dark:border-fuchsia-400'
                    : 'border-slate-200 dark:border-violet-400/25'
                }`}
              >
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {act.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                  {act.timestamp}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Feedback Banner if Stage Approved */}
      {stageFeedback && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-500/40 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{stageFeedback}</span>
        </div>
      )}

      {/* Primary Bottom CTA */}
      <button
        type="button"
        onClick={handleApproveStage}
        disabled={allCompleted}
        className={`w-full py-4 px-6 rounded-full font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg transition-transform cursor-pointer ${
          allCompleted
            ? 'bg-emerald-600 text-white cursor-default shadow-emerald-900/20'
            : 'bg-[#b80066] hover:bg-[#9f0058] text-white shadow-fuchsia-900/25 active:scale-[0.99]'
        }`}
      >
        <BadgeCheck className="w-5 h-5" />
        <span>{allCompleted ? 'تمام مراحل پروژه تأیید و تکمیل شد' : 'تأیید مرحله فعلی پروژه'}</span>
      </button>

      {/* File Spec Preview Modal */}
      {previewFile && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="bg-white dark:bg-[#16142c] border border-slate-200 dark:border-violet-400/25 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileCode2 className="w-5 h-5 text-[#b80066] dark:text-fuchsia-400" />
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {previewFile.title}
                </h4>
              </div>
              <button
                type="button"
                aria-label="بستن پیش‌نمایش فایل"
                onClick={() => setPreviewFile(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-[#232042] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ShowcaseImage
              src={previewFile.thumbnail}
              alt={previewFile.title}
              className="w-full h-44 rounded-2xl"
            />
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <div>
                نام خروجی: <span className="font-latin font-bold">{previewFile.urlHint}</span>
              </div>
              <div>
                نسخه و جزئیات: {previewFile.meta} • حجم {previewFile.size}
              </div>
            </div>
            <a
              href={`data:text/plain;charset=utf-8,${encodeURIComponent(
                `Project: ${project.title}\nFile: ${previewFile.title} (${previewFile.urlHint})\nMeta: ${previewFile.meta}`
              )}`}
              download={`${previewFile.urlHint}.txt`}
              onClick={() => setPreviewFile(null)}
              className="w-full py-3 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>دریافت بسته فایل و مشخصات</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
