import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Briefcase,
  Calculator,
  CalendarDays,
  Cloud,
  FileText,
  Home,
  LayoutGrid,
  Mail,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import type { ScreenId, ThemeMode } from '../types/portfolio';
import { toPersianDigits } from '../utils/portfolioLogic';

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'خطای غیرمنتظره در برنامه رخ داد.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen studio-canvas flex items-center justify-center p-6 text-slate-900 dark:text-white"
        >
          <div className="max-w-md w-full bg-white/95 dark:bg-[#16142c] border border-slate-200 dark:border-violet-400/25 rounded-[30px] p-6 text-center space-y-4 shadow-xl">
            <h2 className="text-lg font-extrabold">خطای غیرمنتظره رخ داد</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              لطفاً صفحه را بارگذاری مجدد کنید یا به داشبورد اصلی بازگردید.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-full bg-[#b80066] text-white text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              بارگذاری مجدد صفحه
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const Avatar: React.FC<{
  src: string;
  alt: string;
  sizeClass?: string;
  ringClass?: string;
}> = ({ src, alt, sizeClass = 'w-10 h-10', ringClass = '' }) => {
  const [failed, setFailed] = useState(false);
  const initials = alt.trim().slice(0, 2);

  if (failed || !src) {
    return (
      <div
        className={`${sizeClass} ${ringClass} rounded-full bg-gradient-to-br from-fuchsia-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0 select-none`}
        aria-label={alt}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} ${ringClass} rounded-full object-cover shrink-0 bg-slate-200 dark:bg-slate-800`}
    />
  );
};

export const ShowcaseImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = 'w-full h-48' }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-violet-100 via-fuchsia-50 to-sky-100 dark:from-indigo-950 dark:via-purple-950 dark:to-slate-900 flex flex-col items-center justify-center gap-2 p-4 text-center`}
      >
        <LayoutGrid className="w-8 h-8 text-fuchsia-700 dark:text-fuchsia-300" />
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover`}
    />
  );
};

export const ThemeToggleButton: React.FC<{
  theme: ThemeMode;
  onToggle: () => void;
  className?: string;
}> = ({ theme, onToggle, className = '' }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به تم تاریک'}
    className={`w-11 h-11 rounded-full bg-white/95 dark:bg-[#191732] text-slate-800 dark:text-amber-300 border border-slate-200/70 dark:border-violet-400/20 shadow-sm hover:scale-105 active:scale-95 transition-transform flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-fuchsia-600 ${className}`}
  >
    {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
  </button>
);

export const BackButton: React.FC<{
  onClick: () => void;
  label?: string;
}> = ({ onClick, label = 'بازگشت' }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className="w-11 h-11 rounded-full bg-white/95 dark:bg-[#191732] text-slate-800 dark:text-slate-100 border border-slate-200/70 dark:border-violet-400/20 shadow-sm hover:scale-105 active:scale-95 transition-transform flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-fuchsia-600"
  >
    <ArrowRight className="w-5 h-5" />
  </button>
);

export const SubScreenHeader: React.FC<{
  title: string;
  onBack: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  leftExtra?: React.ReactNode;
}> = ({ title, onBack, theme, onToggleTheme, leftExtra }) => (
  <header className="flex items-center justify-between gap-3 py-2 mb-4">
    <BackButton onClick={onBack} />
    <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50 truncate text-center">
      {title}
    </h1>
    <div className="flex items-center gap-2 shrink-0">
      {leftExtra}
      <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />
    </div>
  </header>
);

interface NavShellProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  unreadMessages: number;
  unreadNotifications: number;
  designerAvatar: string;
  designerName: string;
  cloudUserEmail?: string | null;
  showMobileDock: boolean;
  children: React.ReactNode;
}

const MAIN_NAV_ITEMS: { id: ScreenId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'داشبورد', icon: Home },
  { id: 'tasks', label: 'تابلوی تسک‌ها', icon: FileText },
  { id: 'calendar', label: 'تقویم و گزارش‌ها', icon: Sparkles },
  { id: 'messages', label: 'پیام‌های مشتریان', icon: Mail },
  { id: 'profile', label: 'پروفایل طراح', icon: User },
];

export const AppShell: React.FC<NavShellProps> = ({
  currentScreen,
  onNavigate,
  theme,
  onToggleTheme,
  unreadMessages,
  unreadNotifications,
  designerAvatar,
  designerName,
  cloudUserEmail,
  showMobileDock,
  children,
}) => {
  const isNavActive = (id: ScreenId) => {
    if (id === 'messages' && currentScreen === 'chat') return true;
    if (id === 'dashboard' && (currentScreen === 'project-detail' || currentScreen === 'create-project'))
      return true;
    return currentScreen === id;
  };

  return (
    <div className="min-h-screen studio-canvas text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Persistent Sidebar (lg+) */}
      <aside className="hidden lg:flex lg:w-72 xl:w-80 flex-col justify-between sticky top-0 h-screen p-5 border-l border-slate-200/70 dark:border-violet-400/15 bg-white/70 dark:bg-[#100e22]/85 backdrop-blur-xl shrink-0">
        <div className="space-y-6">
          {/* Brand & Designer Card */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="flex items-center gap-3 text-right hover:opacity-90 transition-opacity cursor-pointer min-w-0"
            >
              <Avatar
                src={designerAvatar}
                alt={designerName}
                sizeClass="w-11 h-11"
                ringClass="ring-2 ring-fuchsia-500/30"
              />
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  {designerName}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  استودیو طراحی محصول
                </div>
              </div>
            </button>
            <ThemeToggleButton theme={theme} onToggle={onToggleTheme} className="w-10 h-10" />
          </div>

          {/* Primary Create CTA */}
          <button
            type="button"
            onClick={() => onNavigate('create-project')}
            className="w-full py-3 px-4 rounded-2xl bg-[#b80066] hover:bg-[#9f0058] text-white font-bold text-sm shadow-lg shadow-fuchsia-900/20 flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>ایجاد پروژه‌ی جدید</span>
          </button>

          {/* Main Navigation */}
          <nav aria-label="ناوبری اصلی" className="space-y-1.5">
            {MAIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-transform cursor-pointer ${
                    active
                      ? 'bg-[#121124] dark:bg-fuchsia-600 text-white shadow-md'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white/90 dark:hover:bg-[#1c1938]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'messages' && unreadMessages > 0 && (
                    <span className="min-w-6 h-6 px-1.5 rounded-full bg-[#b80066] dark:bg-white text-white dark:text-[#121124] text-xs font-bold flex items-center justify-center tabular-nums">
                      {toPersianDigits(unreadMessages)}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Secondary Studio Shortcuts */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-violet-400/15 space-y-1.5">
            <div className="px-3 pb-1 text-xs font-bold text-slate-400 dark:text-slate-500">
              درگاه مشتریان و ابزارها
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tariff-calculator')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                currentScreen === 'tariff-calculator'
                  ? 'bg-fuchsia-50 dark:bg-fuchsia-950/50 text-[#b80066] dark:text-fuchsia-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-[#1c1938]'
              }`}
            >
              <Calculator className="w-4 h-4 shrink-0" />
              <span>محاسبه‌گر آنلاین تعرفه اصناف</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('portfolio')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                currentScreen === 'portfolio' || currentScreen === 'case-study'
                  ? 'bg-fuchsia-50 dark:bg-fuchsia-950/50 text-[#b80066] dark:text-fuchsia-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-[#1c1938]'
              }`}
            >
              <Briefcase className="w-4 h-4 shrink-0" />
              <span>ویترین عمومی پورتفولیو</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('client-login')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                currentScreen === 'client-login'
                  ? 'bg-fuchsia-50 dark:bg-fuchsia-950/50 text-[#b80066] dark:text-fuchsia-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-[#1c1938]'
              }`}
            >
              <CalendarDays className="w-4 h-4 shrink-0" />
              <span>ورود مشتریان با کد پروژه</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('search')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                currentScreen === 'search'
                  ? 'bg-fuchsia-50 dark:bg-fuchsia-950/50 text-[#b80066] dark:text-fuchsia-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-[#1c1938]'
              }`}
            >
              <Search className="w-4 h-4 shrink-0" />
              <span>جست‌وجوی سراسری</span>
            </button>
          </div>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-slate-200/80 dark:border-violet-400/15">
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/80 dark:bg-[#191732] border border-slate-200/70 dark:border-violet-400/15 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#221f42] cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Cloud className="w-3.5 h-3.5 text-[#b80066] dark:text-fuchsia-400 shrink-0" />
              <span className="truncate">
                {cloudUserEmail ? `ابری متصل (${cloudUserEmail})` : 'اتصال به حساب ابری'}
              </span>
            </span>
            <span className="text-[#b80066] dark:text-fuchsia-300 shrink-0">مدیریت</span>
          </button>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white/80 dark:bg-[#191732] border border-slate-200/70 dark:border-violet-400/15 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#221f42] transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span>اعلان‌ها</span>
              {unreadNotifications > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#b80066] text-white text-[11px] tabular-nums">
                  {toPersianDigits(unreadNotifications)}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label="تنظیمات"
              className="p-2.5 rounded-xl bg-white/80 dark:bg-[#191732] border border-slate-200/70 dark:border-violet-400/15 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#221f42] transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Container */}
      <main
        className={`flex-1 min-w-0 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 ${
          showMobileDock ? 'pb-28 lg:pb-10' : 'pb-10'
        }`}
      >
        {children}
      </main>

      {/* Floating Bottom Navigation Dock (Mobile & Tablet < lg) */}
      {showMobileDock && (
        <nav
          aria-label="منوی پایین"
          className="lg:hidden fixed bottom-3 left-3 right-3 z-40 max-w-md mx-auto"
        >
          <div className="bg-white/95 dark:bg-[#15132b]/95 backdrop-blur-xl border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] px-3 py-2 shadow-[0_14px_38px_-10px_rgba(20,16,56,0.2)] flex items-center justify-between">
            {MAIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-label={item.label}
                  aria-current={active ? 'page' : undefined}
                  className={`relative min-w-[46px] min-h-[46px] rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                    active
                      ? 'bg-[#121124] dark:bg-fuchsia-600 text-white w-12 h-12 shadow-md scale-105'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.id === 'messages' && unreadMessages > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-[#b80066] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white dark:border-[#15132b] tabular-nums">
                      {toPersianDigits(unreadMessages)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
