import React, { useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  CheckCircle2,
  Clapperboard,
  Image as ImageIcon,
  KeyRound,
  LayoutTemplate,
  MoveHorizontal,
  Play,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/seedData';
import type {
  CaseStudy,
  DesignerProfile,
  MediaShowcaseItem,
  Project,
  ThemeMode,
} from '../types/portfolio';
import { lookupTrackedProjectInCloud } from '../firebase';
import { toPersianDigits } from '../utils/portfolioLogic';
import { Avatar, ShowcaseImage, SubScreenHeader, ThemeToggleButton } from './CommonUI';

/* 1. Public Portfolio Showcase (12_d610c229.png) + Social/Motion Gallery + Tariff CTA */
interface PublicPortfolioViewProps {
  profile: DesignerProfile;
  caseStudies: CaseStudy[];
  mediaShowcase: MediaShowcaseItem[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBack: () => void;
  onOpenClientLogin: () => void;
  onOpenCreateProject: () => void;
  onOpenTariffCalculator: () => void;
  onOpenCaseStudy: (id: string) => void;
  onStartChat: () => void;
}

const SHOWCASE_PALETTES: Record<MediaShowcaseItem['palette'], string> = {
  fuchsia: 'from-[#b80066] via-[#d81b7e] to-[#6a1b9a]',
  violet: 'from-[#3b1c7a] via-[#5e35b1] to-[#b80066]',
  sky: 'from-[#006494] via-[#0288d1] to-[#4527a0]',
  emerald: 'from-[#046c4e] via-[#0e9f6e] to-[#0284c7]',
};

export const PublicPortfolioView: React.FC<PublicPortfolioViewProps> = ({
  profile,
  caseStudies,
  mediaShowcase,
  theme,
  onToggleTheme,
  onBack,
  onOpenClientLogin,
  onOpenCreateProject,
  onOpenTariffCalculator,
  onOpenCaseStudy,
  onStartChat,
}) => {
  const leadReview = profile.reviews[0];
  const [mediaFilter, setMediaFilter] = useState<'all' | 'social' | 'motion'>('all');
  const [selectedMedia, setSelectedMedia] = useState<MediaShowcaseItem | null>(null);

  const filteredMedia =
    mediaFilter === 'all'
      ? mediaShowcase
      : mediaShowcase.filter((item) => item.kind === mediaFilter);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SubScreenHeader
        title="پورتفولیوی آروین راد"
        onBack={onBack}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      {/* Hero Card */}
      <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[32px] p-6 sm:p-8 card-elevated space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <Avatar
              src={profile.avatar}
              alt={profile.name}
              sizeClass="w-20 h-20"
              ringClass="ring-4 ring-rose-100 dark:ring-fuchsia-900/40"
            />
            <div>
              <span className="text-xs font-extrabold text-[#b80066] dark:text-fuchsia-400">
                آماده‌ی پروژه‌های جدید
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 leading-tight">
                طراحی محصول دیجیتال و وب
              </h2>
            </div>
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
          کمک به کسب‌وکارها برای ساخت اپلیکیشن‌ها و وب‌سایت‌های مدرن، پکیج‌های گرافیک شبکه‌های اجتماعی و تیزرهای موشن‌گرافیک همراه با پنل پیگیری زنده‌ی پروژه.
        </p>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center gap-3">
          <button
            type="button"
            onClick={onOpenClientLogin}
            className="py-3.5 px-7 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-xs sm:text-sm font-extrabold shadow-md cursor-pointer transition-colors"
          >
            ورود مشتریان
          </button>
          <button
            type="button"
            onClick={onOpenCreateProject}
            className="py-3.5 px-7 rounded-full bg-white dark:bg-[#232042] border border-slate-200 dark:border-violet-400/25 text-slate-900 dark:text-white text-xs sm:text-sm font-extrabold hover:bg-slate-50 dark:hover:bg-[#2d2954] cursor-pointer transition-colors"
          >
            سفارش پروژه
          </button>
          <button
            type="button"
            onClick={onOpenTariffCalculator}
            className="py-3.5 px-6 rounded-full bg-slate-900 dark:bg-violet-900/80 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 hover:opacity-95 cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
            <span>محاسبه‌گر آنلاین تعرفه اصناف</span>
          </button>
        </div>
      </section>

      {/* Selected Works */}
      <section className="space-y-3.5">
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
          نمونه‌کارهای منتخب
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {caseStudies.map((cs) => (
            <button
              key={cs.id}
              type="button"
              onClick={() => onOpenCaseStudy(cs.id)}
              className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[30px] overflow-hidden card-elevated text-right hover:-translate-y-1 transition-transform cursor-pointer group"
            >
              <ShowcaseImage
                src={cs.coverImage}
                alt={cs.title}
                className="w-full h-52 sm:h-60 group-hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="p-5 sm:p-6 space-y-1.5">
                <div className="text-xs font-extrabold text-[#b80066] dark:text-fuchsia-400">
                  {cs.portfolioSubtitle}
                </div>
                <h4 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {cs.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {cs.summary}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Graphics, Social & Motion Showcase Section */}
      <section className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              گالری گرافیک سوشال و موشن‌گرافیک
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              نمونه‌کارهای پست و استوری اینستاگرام، ریلز و تیزرهای موشن‌گرافیک
            </p>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {[
              { id: 'all' as const, label: 'همه' },
              { id: 'social' as const, label: 'پست و استوری' },
              { id: 'motion' as const, label: 'موشن و ریلز' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMediaFilter(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
                  mediaFilter === tab.id
                    ? 'bg-[#121124] dark:bg-fuchsia-600 text-white'
                    : 'bg-white/95 dark:bg-[#191732] text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-violet-400/20'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredMedia.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedMedia(item)}
              className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[26px] p-3.5 card-elevated text-right hover:-translate-y-1 transition-transform cursor-pointer flex flex-col justify-between gap-3"
            >
              {/* Tactile Preview Canvas */}
              <div
                className={`relative w-full h-40 rounded-2xl bg-gradient-to-br ${
                  SHOWCASE_PALETTES[item.palette]
                } p-4 text-white flex flex-col justify-between overflow-hidden`}
              >
                <div className="flex items-center justify-between gap-2 relative z-10">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-[10px] font-bold">
                    {item.previewTag}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                    {item.kind === 'motion' ? (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <ImageIcon className="w-3.5 h-3.5" />
                    )}
                  </span>
                </div>
                <div className="relative z-10">
                  <div className="text-[11px] text-white/80">{item.kindLabel}</div>
                  <div className="text-sm font-extrabold leading-snug mt-0.5">{item.title}</div>
                </div>
                <div
                  aria-hidden="true"
                  className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-white/15 pointer-events-none"
                />
              </div>

              <div className="px-1 space-y-1">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {item.client}
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>{item.durationOrSlides}</span>
                  <span className="font-latin">{item.dimensions}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Design Services + Client Testimonial */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-6 space-y-3">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">خدمات طراحی</h3>
          <div className="grid grid-cols-2 gap-3.5">
            <div className="rounded-[26px] p-5 bg-[#efe9ff] dark:bg-violet-950/60 border border-violet-200/60 dark:border-violet-500/25 space-y-2.5">
              <LayoutTemplate className="w-6 h-6 text-[#b80066] dark:text-fuchsia-400" />
              <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                طراحی وب‌سایت
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                واکنش‌گرا و بهینه برای سئو
              </p>
            </div>

            <div className="rounded-[26px] p-5 bg-[#cbe5ff] dark:bg-sky-950/60 border border-sky-200/60 dark:border-sky-500/25 space-y-2.5">
              <Smartphone className="w-6 h-6 text-slate-900 dark:text-sky-300" />
              <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                اپلیکیشن موبایل
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                طراحی اختصاصی iOS و اندروید
              </p>
            </div>

            <div className="rounded-[26px] p-5 bg-[#ffe5f1] dark:bg-fuchsia-950/60 border border-fuchsia-200/60 dark:border-fuchsia-500/25 space-y-2.5">
              <ImageIcon className="w-6 h-6 text-[#b80066] dark:text-fuchsia-300" />
              <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                گرافیک پست و استوری
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                ست محتوای اینستاگرام و کمپین
              </p>
            </div>

            <div className="rounded-[26px] p-5 bg-[#dffbe8] dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-500/25 space-y-2.5">
              <Clapperboard className="w-6 h-6 text-emerald-700 dark:text-emerald-300" />
              <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                موشن‌گرافیک و ریلز
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                تیزر معرفی محصول و تدوین حرفه‌ای
              </p>
            </div>
          </div>
        </section>

        {leadReview && (
          <section className="lg:col-span-6 flex flex-col justify-end">
            <article className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-3 h-full flex flex-col justify-center">
              <div className="flex items-center gap-3">
                <Avatar src={leadReview.avatar} alt={leadReview.clientName} sizeClass="w-12 h-12" />
                <div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {leadReview.clientName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {leadReview.role}
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                «{leadReview.quote}»
              </p>
            </article>
          </section>
        )}
      </div>

      {/* Bottom Magenta CTA Banner */}
      <section className="rounded-[32px] bg-[#b80066] text-white p-6 sm:p-8 text-center space-y-4 shadow-xl shadow-fuchsia-900/20">
        <h3 className="text-xl sm:text-2xl font-extrabold">پروژه‌ای در ذهن دارید؟</h3>
        <p className="text-xs sm:text-sm text-white/90">
          برای مشاوره رایگان و برآورد آنلاین تعرفه، همین حالا اقدام کنید.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onStartChat}
            className="w-full sm:w-auto px-10 py-3.5 rounded-full bg-white text-slate-900 text-sm font-extrabold hover:bg-slate-100 cursor-pointer transition-colors shadow-sm"
          >
            شروع گفتگو
          </button>
          <button
            type="button"
            onClick={onOpenTariffCalculator}
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-sm font-extrabold cursor-pointer transition-colors"
          >
            محاسبه آنلاین قیمت پروژه
          </button>
        </div>
      </section>

      {/* Media Showcase Preview Modal */}
      {selectedMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedMedia(null)}
        >
          <div
            className="bg-white dark:bg-[#16142c] border border-slate-200 dark:border-violet-400/25 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#b80066] dark:text-fuchsia-300">
                {selectedMedia.kindLabel}
              </span>
              <button
                type="button"
                aria-label="بستن پیش‌نمایش"
                onClick={() => setSelectedMedia(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-[#232042] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div
              className={`rounded-2xl bg-gradient-to-br ${
                SHOWCASE_PALETTES[selectedMedia.palette]
              } p-6 text-white space-y-2`}
            >
              <div className="text-xs font-bold text-white/80">{selectedMedia.client}</div>
              <h4 className="text-lg font-extrabold">{selectedMedia.title}</h4>
              <div className="text-xs text-white/85 pt-2 tabular-nums">
                {selectedMedia.durationOrSlides} •{' '}
                <span className="font-latin">{selectedMedia.dimensions}</span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedMedia.summary}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedMedia(null);
                onOpenTariffCalculator();
              }}
              className="w-full py-3 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              برآورد تعرفه پروژه مشابه
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* 2. Case Study Detail View (13_76b4d931.png) + Interactive Before/After Slider */
interface CaseStudyViewProps {
  caseStudy: CaseStudy;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBack: () => void;
  onOrderSimilar: (cs: CaseStudy) => void;
}

export const CaseStudyView: React.FC<CaseStudyViewProps> = ({
  caseStudy,
  theme,
  onToggleTheme,
  onBack,
  onOrderSimilar,
}) => {
  const [splitPercent, setSplitPercent] = useState(55);

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <SubScreenHeader
        title="مطالعه‌ی موردی"
        onBack={onBack}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <div className="rounded-[30px] overflow-hidden card-elevated">
        <ShowcaseImage
          src={caseStudy.coverImage}
          alt={caseStudy.title}
          className="w-full h-56 sm:h-80"
        />
      </div>

      <div className="space-y-1.5">
        <div className="text-xs sm:text-sm font-extrabold text-[#b80066] dark:text-fuchsia-400">
          {caseStudy.category}
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          {caseStudy.title}
        </h2>
      </div>

      {/* Interactive Before / After Comparison Slider */}
      {caseStudy.comparison && (
        <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#b80066] dark:text-fuchsia-400" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                مقایسه تعاملی قبل و بعد از بازطراحی
              </h3>
            </div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
              نمای نسخه جدید: {toPersianDigits(splitPercent)}%
            </span>
          </div>

          {/* Visual Split Canvas */}
          <div className="relative h-56 sm:h-64 rounded-2xl overflow-hidden border border-slate-200 dark:border-violet-400/25 select-none">
            {/* Background: Old / Before */}
            <div className="absolute inset-0 bg-slate-200 dark:bg-[#1d1a36] flex items-center justify-center">
              <img
                src={caseStudy.coverImage}
                alt={caseStudy.comparison.beforeTitle}
                className="w-full h-full object-cover grayscale contrast-75 opacity-60 blur-[1px]"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-900/80 text-white text-[11px] font-bold">
                {caseStudy.comparison.beforeTitle}
              </span>
            </div>

            {/* Foreground: Redesigned / After */}
            <div
              className="absolute inset-y-0 right-0 overflow-hidden"
              style={{ width: `${splitPercent}%` }}
            >
              <img
                src={caseStudy.coverImage}
                alt={caseStudy.comparison.afterTitle}
                className="w-full h-full object-cover max-w-none"
                style={{ width: '100vw' }}
              />
              <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#b80066] text-white text-[11px] font-bold shadow">
                {caseStudy.comparison.afterTitle}
              </span>
            </div>

            {/* Divider Handle */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 w-0.5 bg-white shadow-lg pointer-events-none"
              style={{ right: `${splitPercent}%` }}
            >
              <div className="w-8 h-8 -mr-4 rounded-full bg-white text-slate-900 shadow-lg flex items-center justify-center absolute top-1/2 -translate-y-1/2">
                <MoveHorizontal className="w-4 h-4" />
              </div>
            </div>
          </div>

          <input
            type="range"
            min={10}
            max={90}
            value={splitPercent}
            aria-label="لغزنده مقایسه قبل و بعد از طراحی"
            onChange={(e) => setSplitPercent(Number(e.target.value))}
            className="w-full accent-[#b80066] cursor-pointer"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl bg-slate-50 dark:bg-[#100e22] p-3.5 space-y-1.5">
              <div className="font-extrabold text-slate-700 dark:text-slate-200">
                چالش‌های نسخه قبل:
              </div>
              {caseStudy.comparison.beforePoints.map((pt) => (
                <div key={pt} className="text-slate-500 dark:text-slate-400">
                  • {pt}
                </div>
              ))}
            </div>
            <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/35 p-3.5 space-y-1.5">
              <div className="font-extrabold text-emerald-800 dark:text-emerald-300">
                دستاوردهای نسخه جدید:
              </div>
              {caseStudy.comparison.afterPoints.map((pt) => (
                <div key={pt} className="text-emerald-700 dark:text-emerald-200">
                  ✓ {pt}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 1. Problem & Challenge */}
      <section className="bg-white/95 dark:bg-[#16142c] border-2 border-[#d9480f]/80 dark:border-orange-500/60 rounded-[28px] p-5 sm:p-6 card-elevated space-y-2">
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          {caseStudy.problemTitle}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {caseStudy.problemText}
        </p>
      </section>

      {/* 2. Design Process */}
      <section className="bg-white/95 dark:bg-[#16142c] border-2 border-[#0077b6]/75 dark:border-sky-500/60 rounded-[28px] p-5 sm:p-6 card-elevated space-y-2">
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          {caseStudy.processTitle}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {caseStudy.processText}
        </p>
      </section>

      {/* 3. Final Result */}
      <section className="bg-[#dffbe8] dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-500/30 rounded-[30px] p-5 sm:p-6 space-y-4">
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          ۳. نتیجه‌ی نهایی
        </h3>
        <div className="grid grid-cols-2 gap-3.5">
          {caseStudy.metrics.map((m) => (
            <div
              key={m.label}
              className="bg-white/95 dark:bg-[#16142c] rounded-3xl p-4 sm:p-5 text-center shadow-xs"
            >
              <div
                className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${
                  m.tone === 'green'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-[#0077b6] dark:text-sky-400'
                }`}
                dir="ltr"
              >
                {m.value}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 mt-1">
                {m.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={() => onOrderSimilar(caseStudy)}
        className="w-full py-4 px-6 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-sm sm:text-base font-extrabold shadow-lg shadow-fuchsia-900/25 cursor-pointer transition-colors"
      >
        سفارش پروژه‌ی مشابه
      </button>
    </div>
  );
};

/* 3. Client Portal Login View (07_ae14f5bf.png) with Cloud Lookup Fallback */
interface ClientLoginViewProps {
  projects: Project[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLoginSuccess: (project: Project) => void;
  onOpenPublicPortfolio: () => void;
  onBack: () => void;
}

export const ClientLoginView: React.FC<ClientLoginViewProps> = ({
  projects,
  theme,
  onToggleTheme,
  onLoginSuccess,
  onOpenPublicPortfolio,
  onBack,
}) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checkingCloud, setCheckingCloud] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      setError('لطفاً کد پیگیری پروژه را وارد کنید (مثلاً PRJ-1405).');
      return;
    }

    const localMatch = projects.find((p) => p.trackingCode.toUpperCase() === cleaned);
    if (localMatch) {
      setError(null);
      onLoginSuccess(localMatch);
      return;
    }

    setCheckingCloud(true);
    try {
      const cloudProject = await lookupTrackedProjectInCloud(cleaned);
      if (cloudProject) {
        setError(null);
        onLoginSuccess(cloudProject);
        return;
      }
      setError('کد پروژه یافت نشد. کدهای نمونه مثل PRJ-1405 یا FIN-1405 را امتحان کنید.');
    } catch {
      setError('کد پروژه یافت نشد. کدهای نمونه مثل PRJ-1405 یا FIN-1405 را امتحان کنید.');
    } finally {
      setCheckingCloud(false);
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpEmail.trim()) return;
    setOtpSent(true);
  };

  return (
    <div className="max-w-lg mx-auto space-y-6 py-2">
      {/* Top Bar matching 07_ae14f5bf.png */}
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-full bg-white/95 dark:bg-[#191732] border border-slate-200/70 dark:border-violet-400/20 shadow-sm text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white cursor-pointer"
        >
          پورتفولیوی آروین راد
        </button>

        <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />
      </header>

      {/* Hero 3D Mockup Card */}
      <div className="rounded-[32px] overflow-hidden card-elevated bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20">
        <ShowcaseImage
          src={ASSETS.fintechMockup}
          alt="مشاهده نمونه‌کارها و پیشرفت پروژه"
          className="w-full h-56 sm:h-64"
        />
      </div>

      {/* Headline & Copy */}
      <div className="text-center space-y-2 px-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
          مشاهده‌ی نمونه‌کارها و پیشرفت پروژه
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          کد پروژه را وارد کنید تا مراحل طراحی، تغییرات گیت‌هاب، فایل‌ها و اقساط مالی را ببینید.
        </p>
      </div>

      {/* Tracking Code Login Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[30px] p-5 sm:p-6 card-elevated space-y-4"
      >
        <div className="space-y-2">
          <label
            htmlFor="project-tracking-code"
            className="block text-sm font-extrabold text-slate-900 dark:text-white"
          >
            کد پیگیری پروژه
          </label>
          <input
            id="project-tracking-code"
            type="text"
            dir="ltr"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError(null);
            }}
            placeholder="PRJ-1405"
            className="w-full h-12 px-5 rounded-full bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/25 text-center font-latin font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-2 focus:outline-fuchsia-600"
          />
          {error && <p className="text-xs font-bold text-rose-600 dark:text-rose-400">{error}</p>}
        </div>

        {/* Quick demo code helpers */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">کدهای آماده:</span>
          {projects.slice(0, 2).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setCode(p.trackingCode);
                setError(null);
              }}
              className="px-3 py-1 rounded-full bg-slate-100 dark:bg-[#232042] text-[11px] font-latin font-bold text-slate-700 dark:text-slate-200 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/60 cursor-pointer"
            >
              {p.trackingCode}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={checkingCloud}
          className="w-full py-3.5 px-6 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
        >
          <span>{checkingCloud ? 'در حال جست‌وجو در سرور...' : 'ورود به پنل پروژه'}</span>
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              setShowOtp((prev) => !prev);
              setOtpSent(false);
            }}
            className="text-xs font-extrabold text-[#0077b6] dark:text-sky-400 hover:underline cursor-pointer"
          >
            دریافت کد یک‌بار مصرف ایمیلی
          </button>
        </div>

        {showOtp && (
          <div className="pt-3 border-t border-slate-100 dark:border-violet-400/15 space-y-2.5">
            {otpSent ? (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl p-3">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>کد یک‌بار مصرف به ایمیل شما ارسال شد. کد نمونه: PRJ-1405</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  dir="ltr"
                  value={otpEmail}
                  onChange={(e) => setOtpEmail(e.target.value)}
                  placeholder="client@brand.com"
                  className="flex-1 h-10 px-4 rounded-full bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/20 text-xs font-latin"
                />
                <button
                  type="button"
                  onClick={handleOtpSubmit}
                  className="h-10 px-4 rounded-full bg-[#121124] dark:bg-fuchsia-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>ارسال کد</span>
                </button>
              </div>
            )}
          </div>
        )}
      </form>

      <div className="text-center pb-4">
        <button
          type="button"
          onClick={onOpenPublicPortfolio}
          className="text-xs sm:text-sm font-extrabold text-[#b80066] dark:text-fuchsia-400 hover:underline cursor-pointer"
        >
          مشاهده‌ی پورتفولیوی عمومی نمونه‌کارها
        </button>
      </div>
    </div>
  );
};
