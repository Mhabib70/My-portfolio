import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calculator,
  Cloud,
  FolderX,
  LogIn,
  LogOut,
  RefreshCw,
  Settings,
  Star,
  WifiOff,
} from 'lucide-react';
import type { CloudUser } from '../cloud';
import type {
  AppSettings,
  CaseStudy,
  DesignerProfile,
  TariffCategoryId,
  TariffConfig,
  ThemeMode,
} from '../types/portfolio';
import { formatToman, toPersianDigits } from '../utils/portfolioLogic';
import { Avatar, ShowcaseImage, SubScreenHeader, ThemeToggleButton } from './CommonUI';

/* 1. Designer Profile View (06_7b4b5afe.png) */
interface ProfileViewProps {
  profile: DesignerProfile;
  caseStudies: CaseStudy[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onOpenPublicPortfolio: () => void;
  onOpenCaseStudy: (id: string) => void;
}

type ProfileTab = 'درباره' | 'مهارت‌ها' | 'نمونه‌کارها' | 'نظرات مشتریان';

export const DesignerProfileView: React.FC<ProfileViewProps> = ({
  profile,
  caseStudies,
  theme,
  onToggleTheme,
  onOpenSettings,
  onOpenPublicPortfolio,
  onOpenCaseStudy,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('درباره');

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
          پروفایل طراح
        </h1>
        <div className="flex items-center gap-2.5">
          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} className="lg:hidden" />
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="تنظیمات"
            className="w-11 h-11 rounded-full bg-white/95 dark:bg-[#191732] border border-slate-200/70 dark:border-violet-400/20 shadow-sm flex items-center justify-center text-slate-800 dark:text-slate-100 hover:scale-105 transition-transform cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Hero Profile Card */}
      <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[32px] p-6 card-elevated text-center space-y-5">
        <div className="flex flex-col items-center">
          <Avatar
            src={profile.avatar}
            alt={profile.name}
            sizeClass="w-24 h-24"
            ringClass="ring-4 ring-violet-100 dark:ring-violet-900/50"
          />
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-3">
            {profile.name}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {profile.title}
          </p>

          <div className="flex items-center justify-center gap-2 mt-2.5">
            <div className="flex items-center gap-0.5 text-orange-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 tabular-nums">
              {toPersianDigits(profile.rating)} ({toPersianDigits(profile.reviewCount)} نظر)
            </span>
          </div>
        </div>

        {/* 3 Pastel Metric Boxes */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-3xl p-4 bg-[#f3ecff] dark:bg-violet-950/60">
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-violet-100 tabular-nums">
              {toPersianDigits(profile.successfulProjects)}
            </div>
            <div className="text-xs font-medium text-slate-600 dark:text-violet-200/80 mt-1">
              پروژه موفق
            </div>
          </div>

          <div className="rounded-3xl p-4 bg-[#dff0ff] dark:bg-sky-950/60">
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-sky-100 tabular-nums">
              {toPersianDigits(profile.activeProjects)}
            </div>
            <div className="text-xs font-medium text-slate-600 dark:text-sky-200/80 mt-1">
              پروژه فعال
            </div>
          </div>

          <div className="rounded-3xl p-4 bg-[#dffbe8] dark:bg-emerald-950/60">
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-emerald-100 tabular-nums">
              {toPersianDigits(profile.satisfactionRate)}%
            </div>
            <div className="text-xs font-medium text-slate-600 dark:text-emerald-200/80 mt-1">
              رضایت کارفرما
            </div>
          </div>
        </div>
      </section>

      {/* Profile Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {(['درباره', 'مهارت‌ها', 'نمونه‌کارها', 'نظرات مشتریان'] as ProfileTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-transform cursor-pointer ${
              activeTab === tab
                ? 'bg-[#121124] dark:bg-fuchsia-600 text-white shadow-sm'
                : 'bg-white/95 dark:bg-[#191732] text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-violet-400/20'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'درباره' && (
        <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-4">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            درباره‌ی من
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {profile.bio}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {profile.skills.map((skill, idx) => {
              const colors = [
                'bg-rose-50 text-[#b80066] dark:bg-fuchsia-950/60 dark:text-fuchsia-300',
                'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
                'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
                'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
              ];
              return (
                <span
                  key={skill}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${colors[idx % colors.length]}`}
                >
                  {skill}
                </span>
              );
            })}
          </div>
        </section>
      )}

      {activeTab === 'مهارت‌ها' && (
        <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-4">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            تخصص‌ها و ابزارهای حرفه‌ای
          </h3>
          <div className="space-y-4">
            {profile.skillDetails.map((item) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                  <span className="text-slate-800 dark:text-slate-100">{item.name}</span>
                  <span className="text-[#b80066] dark:text-fuchsia-400 tabular-nums">
                    {toPersianDigits(item.level)}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-[#232042] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-[#b80066] to-violet-500"
                    style={{ width: `${item.level}%` }}
                  />
                </div>
                <div className="text-[11px] font-latin text-slate-500 dark:text-slate-400">
                  {item.tool}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'نمونه‌کارها' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {caseStudies.map((cs) => (
            <button
              key={cs.id}
              type="button"
              onClick={() => onOpenCaseStudy(cs.id)}
              className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] overflow-hidden card-elevated text-right hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <ShowcaseImage src={cs.coverImage} alt={cs.title} className="w-full h-44" />
              <div className="p-4 space-y-1">
                <div className="text-xs font-bold text-[#b80066] dark:text-fuchsia-400">
                  {cs.portfolioSubtitle}
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  {cs.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{cs.summary}</div>
              </div>
            </button>
          ))}
        </section>
      )}

      {activeTab === 'نظرات مشتریان' && (
        <section className="space-y-3">
          {profile.reviews.map((rev) => (
            <article
              key={rev.id}
              className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 card-elevated space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar src={rev.avatar} alt={rev.clientName} sizeClass="w-11 h-11" />
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {rev.clientName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{rev.role}</div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#b80066] dark:text-fuchsia-400">
                  {rev.project}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                «{rev.quote}»
              </p>
            </article>
          ))}
        </section>
      )}

      {/* Public Portfolio Banner */}
      <button
        type="button"
        onClick={onOpenPublicPortfolio}
        className="w-full rounded-[28px] bg-[#b80066] hover:bg-[#9f0058] text-white p-5 sm:p-6 shadow-xl shadow-fuchsia-900/20 flex items-center justify-between gap-4 text-right transition-transform cursor-pointer"
      >
        <div>
          <div className="text-base sm:text-lg font-extrabold">ویترین عمومی پورتفولیو</div>
          <div className="text-xs sm:text-sm text-white/85 mt-0.5">
            مشاهده‌ی صفحه‌ی معرفی برای کارفرماهای جدید
          </div>
        </div>
        <span className="w-11 h-11 rounded-full bg-white text-slate-900 flex items-center justify-center shrink-0">
          <ArrowLeft className="w-5 h-5" />
        </span>
      </button>
    </div>
  );
};

/* 2. Settings View (14_a66e01a4.png) + Cloud Sync + Tariff Base Rates Editor */
const CloudCredentialsForm: React.FC<{
  busy: boolean;
  onSignIn: (email: string, password: string) => void;
  onRegister: (email: string, password: string, displayName: string) => void;
}> = ({ busy, onSignIn, onRegister }) => {
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (busy || !email.trim() || password.length < 8) return;
    if (mode === 'signin') {
      onSignIn(email.trim(), password);
    } else {
      onRegister(email.trim(), password, displayName.trim() || email.split('@')[0]);
    }
  };

  const inputClass =
    'w-full px-4 py-2.5 rounded-2xl bg-white dark:bg-[#232042] border border-slate-200/70 dark:border-violet-400/20 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-fuchsia-600';

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        برای همگام‌سازی پروژه‌ها، کدهای پیگیری مشتریان و جدول تعرفه اصناف، با ایمیل و رمز عبور وارد شوید یا حساب بسازید.
      </p>

      {mode === 'register' && (
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="نام نمایشی (اختیاری)"
          className={inputClass}
          autoComplete="name"
        />
      )}
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="ایمیل"
        className={`${inputClass} font-latin text-left`}
        dir="ltr"
        autoComplete="email"
      />
      <input
        type="password"
        required
        minLength={8}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="رمز عبور (حداقل ۸ کاراکتر)"
        className={inputClass}
        dir="ltr"
        autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
      />

      <button
        type="submit"
        disabled={busy || !email.trim() || password.length < 8}
        className="w-full py-3 px-4 rounded-full bg-[#b80066] hover:bg-[#9f0058] disabled:opacity-50 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
      >
        <LogIn className="w-4 h-4" />
        <span>{mode === 'signin' ? 'ورود به حساب ابری' : 'ساخت حساب و ورود'}</span>
      </button>

      <button
        type="button"
        onClick={() => setMode(mode === 'signin' ? 'register' : 'signin')}
        className="w-full text-center text-xs font-bold text-[#b80066] dark:text-fuchsia-400 cursor-pointer"
      >
        {mode === 'signin' ? 'حساب ندارید؟ ثبت‌نام کنید' : 'حساب دارید؟ وارد شوید'}
      </button>
    </form>
  );
};

interface SettingsViewProps {
  theme: ThemeMode;
  settings: AppSettings;
  tariffConfig: TariffConfig;
  cloudUser: CloudUser | null;
  cloudSyncBusy: boolean;
  cloudSyncMessage: string | null;
  onToggleTheme: () => void;
  onToggleSetting: (key: keyof AppSettings) => void;
  onUpdateTariffBasePrice: (categoryId: TariffCategoryId, nextBaseToman: number) => void;
  onSignInCloud: (email: string, password: string) => void;
  onRegisterCloud: (email: string, password: string, displayName: string) => void;
  onSignOutCloud: () => void;
  onSyncNow: () => void;
  onBack: () => void;
  onOpenSystemStates: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  theme,
  settings,
  tariffConfig,
  cloudUser,
  cloudSyncBusy,
  cloudSyncMessage,
  onToggleTheme,
  onToggleSetting,
  onUpdateTariffBasePrice,
  onSignInCloud,
  onRegisterCloud,
  onSignOutCloud,
  onSyncNow,
  onBack,
  onOpenSystemStates,
}) => (
  <div className="space-y-5 max-w-2xl mx-auto">
    <SubScreenHeader
      title="تنظیمات"
      onBack={onBack}
      theme={theme}
      onToggleTheme={onToggleTheme}
    />

    {/* Appearance Card */}
    <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-4">
      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">ظاهر و نمایش</h2>
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
            تم تاریک (<span className="font-latin">Dark Mode</span>)
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            استفاده از پالت نیلی-بنفش عمیق ({theme === 'dark' ? 'فعال' : 'غیرفعال'})
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          className="px-5 py-2.5 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-xs font-extrabold cursor-pointer shrink-0 transition-colors"
        >
          تغییر تم
        </button>
      </div>
    </section>

    {/* Cloud Sync Card */}
    <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-4">
      <div className="flex items-center gap-2.5">
        <Cloud className="w-5 h-5 text-[#b80066] dark:text-fuchsia-400" />
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          همگام‌سازی ابری و حساب کاربری
        </h2>
      </div>

      {cloudUser ? (
        <div className="space-y-3">
          <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                اتصال ابری فعال
              </div>
              <div className="text-xs font-latin text-slate-700 dark:text-slate-200 truncate">
                {cloudUser.email}
              </div>
            </div>
            <button
              type="button"
              onClick={onSignOutCloud}
              className="px-3.5 py-2 rounded-full bg-white dark:bg-[#232042] text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onSyncNow}
            disabled={cloudSyncBusy}
            className="w-full py-3 px-4 rounded-full bg-[#121124] dark:bg-fuchsia-600 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${cloudSyncBusy ? 'animate-spin' : ''}`} />
            <span>
              {cloudSyncBusy ? 'در حال ذخیره‌سازی در فضای ابری...' : 'ذخیره و همگام‌سازی پروژه‌ها و تعرفه در کلود'}
            </span>
          </button>
        </div>
      ) : (
        <CloudCredentialsForm
          busy={cloudSyncBusy}
          onSignIn={onSignInCloud}
          onRegister={onRegisterCloud}
        />
      )}

      {cloudSyncMessage && (
        <p role="status" className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
          {cloudSyncMessage}
        </p>
      )}
    </section>

    {/* Editable Guild Tariff Base Rates */}
    <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-4">
      <div className="flex items-center gap-2.5">
        <Calculator className="w-5 h-5 text-[#b80066] dark:text-fuchsia-400" />
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          تنظیم نرخ پایه تعرفه اصناف (تومان)
        </h2>
      </div>
      <div className="space-y-3">
        {tariffConfig.categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-violet-400/15 last:border-b-0 last:pb-0"
          >
            <div>
              <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                {cat.label}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                نرخ فعلی: {formatToman(cat.basePriceToman)}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateTariffBasePrice(cat.id, Math.max(1_000_000, cat.basePriceToman - 1_000_000))
                }
                className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-[#232042] text-xs font-bold cursor-pointer tabular-nums"
              >
                -۱ میلیون
              </button>
              <button
                type="button"
                onClick={() => onUpdateTariffBasePrice(cat.id, cat.basePriceToman + 1_000_000)}
                className="px-3 py-1.5 rounded-full bg-fuchsia-50 dark:bg-fuchsia-950/60 text-[#b80066] dark:text-fuchsia-300 text-xs font-bold cursor-pointer tabular-nums"
              >
                +۱ میلیون
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>

    {/* Client Portal Settings Card */}
    <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-4">
      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">پنل مشتریان</h2>

      <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-violet-400/15">
        <div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
            اطلاع‌رسانی خودکار پیشرفت
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            ارسال ایمیل با تکمیل هر مرحله
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.autoProgressEmail}
          aria-label="اطلاع‌رسانی خودکار پیشرفت"
          onClick={() => onToggleSetting('autoProgressEmail')}
          className={`w-13 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
            settings.autoProgressEmail
              ? 'bg-[#b80066]'
              : 'bg-slate-300 dark:bg-slate-700'
          }`}
        >
          <span
            className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
              settings.autoProgressEmail ? '-translate-x-6' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
            نمایش عمومی نمونه‌کارها
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            انتشار خودکار پروژه‌های تحویل‌شده
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.publicPortfolioAutoPublish}
          aria-label="نمایش عمومی نمونه‌کارها"
          onClick={() => onToggleSetting('publicPortfolioAutoPublish')}
          className={`w-13 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
            settings.publicPortfolioAutoPublish
              ? 'bg-[#b80066]'
              : 'bg-slate-300 dark:bg-slate-700'
          }`}
        >
          <span
            className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
              settings.publicPortfolioAutoPublish ? '-translate-x-6' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </section>

    {/* System States Preview Link */}
    <button
      type="button"
      onClick={onOpenSystemStates}
      className="w-full bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[26px] p-5 card-elevated flex items-center justify-between gap-3 text-right hover:border-fuchsia-400/50 transition-transform cursor-pointer"
    >
      <span className="text-sm font-extrabold text-slate-900 dark:text-white">
        پیش‌نمایش حالت‌های خالی، خطا و آفلاین
      </span>
      <ArrowLeft className="w-5 h-5 text-[#b80066] dark:text-fuchsia-400 shrink-0" />
    </button>
  </div>
);

/* 3. System States View (15_ae6c0b60.png) */
interface SystemStatesViewProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBack: () => void;
  onOpenCreateProject: () => void;
}

export const SystemStatesView: React.FC<SystemStatesViewProps> = ({
  theme,
  onToggleTheme,
  onBack,
  onOpenCreateProject,
}) => {
  const [retrying, setRetrying] = useState(false);
  const [retryDone, setRetryDone] = useState(false);

  const handleRetry = () => {
    setRetrying(true);
    setRetryDone(false);
    setTimeout(() => {
      setRetrying(false);
      setRetryDone(true);
    }, 900);
  };

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <SubScreenHeader
        title="وضعیت‌های سیستم"
        onBack={onBack}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      {/* Empty State Card */}
      <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[30px] p-6 sm:p-8 card-elevated text-center space-y-3">
        <div className="w-14 h-14 mx-auto rounded-full bg-violet-100 dark:bg-violet-950/70 text-violet-600 dark:text-violet-300 flex items-center justify-center">
          <FolderX className="w-6 h-6" />
        </div>
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          هنوز پروژه‌ای ثبت نشده است
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
          اولین پروژه‌ی خود را بسازید و لینک پیگیری را برای کارفرما بفرستید.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onOpenCreateProject}
            className="px-6 py-3 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-xs sm:text-sm font-extrabold cursor-pointer shadow-md"
          >
            ایجاد پروژه‌ی جدید
          </button>
        </div>
      </section>

      {/* Error State Card */}
      <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[30px] p-6 sm:p-8 card-elevated text-center space-y-3">
        <div className="w-14 h-14 mx-auto rounded-full bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-300 flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          {retryDone ? 'اتصال با سرور برقرار شد' : 'خطا در بارگذاری اطلاعات'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
          {retryDone
            ? 'اطلاعات پروژه‌ها با موفقیت همگام‌سازی شدند.'
            : 'ارتباط با سرور موقتاً قطع شد. لطفاً دوباره تلاش کنید.'}
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={handleRetry}
            className="px-6 py-2.5 rounded-full bg-slate-100 dark:bg-[#232042] hover:bg-slate-200 dark:hover:bg-[#2f2b57] text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <RefreshCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} />
            <span>{retrying ? 'در حال اتصال...' : 'تلاش مجدد'}</span>
          </button>
        </div>
      </section>

      {/* Offline & Skeleton Loading Card */}
      <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[30px] p-6 card-elevated space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-sky-100 dark:bg-sky-950/70 text-sky-600 dark:text-sky-300 flex items-center justify-center shrink-0">
            <WifiOff className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              حالت آفلاین و اسکلت بارگذاری
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              نمایش آخرین داده‌های ذخیره‌شده تا اتصال مجدد
            </p>
          </div>
        </div>

        <div className="space-y-2.5 animate-pulse">
          <div className="h-3.5 rounded-full bg-slate-200/80 dark:bg-[#252246] w-2/3 mr-auto" />
          <div className="h-3.5 rounded-full bg-slate-200/70 dark:bg-[#252246] w-full" />
          <div className="h-3.5 rounded-full bg-slate-200/60 dark:bg-[#252246] w-4/5 mr-auto" />
        </div>
      </section>
    </div>
  );
};
