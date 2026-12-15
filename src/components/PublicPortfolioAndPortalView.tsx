import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  LayoutTemplate,
  Smartphone,
} from 'lucide-react';
import { ASSETS } from '../data/seedData';
import { CaseStudy, DesignerProfile, Project, ThemeMode } from '../types/portfolio';
import { Avatar, ShowcaseImage, SubScreenHeader, ThemeToggleButton } from './CommonUI';

/* 1. Public Portfolio Showcase (12_d610c229.png) */
interface PublicPortfolioViewProps {
  profile: DesignerProfile;
  caseStudies: CaseStudy[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBack: () => void;
  onOpenClientLogin: () => void;
  onOpenCreateProject: () => void;
  onOpenCaseStudy: (id: string) => void;
  onStartChat: () => void;
}

export const PublicPortfolioView: React.FC<PublicPortfolioViewProps> = ({
  profile,
  caseStudies,
  theme,
  onToggleTheme,
  onBack,
  onOpenClientLogin,
  onOpenCreateProject,
  onOpenCaseStudy,
  onStartChat,
}) => {
  const leadReview = profile.reviews[0];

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
          کمک به کسب‌وکارها برای ساخت اپلیکیشن‌ها و وب‌سایت‌های مدرن، سریع و کاربرپسند همراه با پنل پیگیری زنده‌ی پروژه.
        </p>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-3">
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
          برای مشاوره رایگان و برآورد زمان، همین حالا پیام بدهید.
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={onStartChat}
            className="w-full sm:w-auto px-10 py-3.5 rounded-full bg-white text-slate-900 text-sm font-extrabold hover:bg-slate-100 cursor-pointer transition-colors shadow-sm"
          >
            شروع گفتگو
          </button>
        </div>
      </section>
    </div>
  );
};

/* 2. Case Study Detail View (13_76b4d931.png) */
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
}) => (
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

/* 3. Client Portal Login View (07_ae14f5bf.png) */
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
  const [showOtp, setShowOtp] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      setError('لطفاً کد پیگیری پروژه را وارد کنید (مثلاً PRJ-1405).');
      return;
    }
    const matched = projects.find((p) => p.trackingCode.toUpperCase() === cleaned);
    if (!matched) {
      setError('کد پروژه یافت نشد. کدهای نمونه مثل PRJ-1405 یا FIN-1405 را امتحان کنید.');
      return;
    }
    setError(null);
    onLoginSuccess(matched);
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
          کد پروژه را وارد کنید تا مراحل طراحی، فایل‌ها و زمان‌بندی را ببینید.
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
          className="w-full py-3.5 px-6 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
        >
          <span>ورود به پنل پروژه</span>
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
