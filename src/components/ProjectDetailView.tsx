import React, { useState } from 'react';
import {
  BadgeCheck,
  Check,
  Download,
  FileCode2,
  MessageSquare,
  Sparkles,
  X,
} from 'lucide-react';
import { Project, ProjectFile, ThemeMode } from '../types/portfolio';
import { toPersianDigits } from '../utils/portfolioLogic';
import { ShowcaseImage, SubScreenHeader } from './CommonUI';

interface ProjectDetailViewProps {
  project: Project;
  theme: ThemeMode;
  clientModeCode?: string | null;
  onToggleTheme: () => void;
  onBack: () => void;
  onAdvanceStage: (projectId: string) => void;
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
  onOpenChat,
  onExitClientMode,
}) => {
  const [previewFile, setPreviewFile] = useState<ProjectFile | null>(null);
  const [stageFeedback, setStageFeedback] = useState<string | null>(null);

  const allCompleted = project.stages.every((s) => s.status === 'completed');

  const handleApproveStage = () => {
    onAdvanceStage(project.id);
    setStageFeedback('مرحله فعلی با موفقیت تأیید شد و به کارفرما اطلاع‌رسانی گردید.');
    setTimeout(() => setStageFeedback(null), 3500);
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
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-extrabold transition-all tabular-nums ${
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
                        isCompleted
                          ? 'bg-emerald-500'
                          : 'bg-slate-200 dark:bg-[#252246]'
                      }`}
                    />
                  </div>
                )}
              </React.Fragment>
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
            {project.activities.map((act, idx) => (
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
        className={`w-full py-4 px-6 rounded-full font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg transition-all cursor-pointer ${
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
              <div>نام خروجی: <span className="font-latin font-bold">{previewFile.urlHint}</span></div>
              <div>نسخه و جزئیات: {previewFile.meta} • حجم {previewFile.size}</div>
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
