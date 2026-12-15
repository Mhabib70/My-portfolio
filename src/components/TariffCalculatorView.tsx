import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  Clock,
  Copy,
  FileSpreadsheet,
  Flame,
  Minus,
  Plus,
  Printer,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import type {
  TariffCategoryId,
  TariffConfig,
  TariffQuoteResult,
  ThemeMode,
} from '../types/portfolio';
import {
  calculateTariffQuote,
  formatToman,
  toPersianDigits,
} from '../utils/portfolioLogic';
import { SubScreenHeader } from './CommonUI';

interface TariffCalculatorViewProps {
  tariffConfig: TariffConfig;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBack: () => void;
  onCreateProjectFromQuote: (quote: TariffQuoteResult) => void;
}

export const TariffCalculatorView: React.FC<TariffCalculatorViewProps> = ({
  tariffConfig,
  theme,
  onToggleTheme,
  onBack,
  onCreateProjectFromQuote,
}) => {
  const [categoryId, setCategoryId] = useState<TariffCategoryId>('website');
  const activeCategory =
    tariffConfig.categories.find((c) => c.id === categoryId) ?? tariffConfig.categories[0];

  const [unitsByCategory, setUnitsByCategory] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const c of tariffConfig.categories) {
      initial[c.id] = c.minUnits;
    }
    return initial;
  });

  const [selectedFeatureIds, setSelectedFeatureIds] = useState<string[]>(['web-darkmode']);
  const [urgency, setUrgency] = useState<'normal' | 'urgent'>('normal');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const currentUnits = unitsByCategory[activeCategory.id] ?? activeCategory.minUnits;

  const quote = useMemo(
    () =>
      calculateTariffQuote(tariffConfig, {
        categoryId: activeCategory.id,
        units: currentUnits,
        selectedFeatureIds,
        urgency,
      }),
    [tariffConfig, activeCategory.id, currentUnits, selectedFeatureIds, urgency]
  );

  const handleSelectCategory = (nextId: TariffCategoryId) => {
    setCategoryId(nextId);
    setSelectedFeatureIds([]);
  };

  const handleUnitsChange = (nextVal: number) => {
    const clamped = Math.min(
      activeCategory.maxUnits,
      Math.max(activeCategory.minUnits, Math.round(nextVal))
    );
    setUnitsByCategory((prev) => ({ ...prev, [activeCategory.id]: clamped }));
  };

  const handleToggleFeature = (featureId: string) => {
    setSelectedFeatureIds((prev) =>
      prev.includes(featureId) ? prev.filter((id) => id !== featureId) : [...prev, featureId]
    );
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(quote.summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <SubScreenHeader
        title="محاسبه‌گر آنلاین تعرفه اصناف"
        onBack={onBack}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      {/* Guild Reference Notice Banner */}
      <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 card-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-fuchsia-50 dark:bg-fuchsia-950/60 text-[#b80066] dark:text-fuchsia-300 flex items-center justify-center shrink-0">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              برآورد هوشمند قیمت طراحی و توسعه
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {tariffConfig.guildYearLabel}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold self-start sm:self-center">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>به‌روزرسانی لحظه‌ای</span>
        </span>
      </section>

      {/* Service Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {tariffConfig.categories.map((cat) => {
          const active = cat.id === activeCategory.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCategory(cat.id)}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-transform ${
                active
                  ? 'bg-[#121124] dark:bg-fuchsia-600 text-white shadow-sm'
                  : 'bg-white/95 dark:bg-[#191732] text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-violet-400/20 hover:bg-white dark:hover:bg-[#232042]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Main Estimator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Configurator Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Scale / Units Slider Card */}
          <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  مقیاس و حجم پروژه ({activeCategory.label})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {activeCategory.guildReference}
                </p>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-fuchsia-50 dark:bg-fuchsia-950/70 text-[#b80066] dark:text-fuchsia-300 text-xs sm:text-sm font-extrabold tabular-nums">
                {toPersianDigits(currentUnits)} {activeCategory.unitLabel}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="کاهش تعداد واحد"
                onClick={() => handleUnitsChange(currentUnits - 1)}
                disabled={currentUnits <= activeCategory.minUnits}
                className="w-10 h-10 rounded-full bg-slate-100 dark:bg-[#232042] text-slate-800 dark:text-white disabled:opacity-40 flex items-center justify-center cursor-pointer shrink-0"
              >
                <Minus className="w-4 h-4" />
              </button>

              <input
                type="range"
                aria-label={`تعداد ${activeCategory.unitLabel}`}
                min={activeCategory.minUnits}
                max={activeCategory.maxUnits}
                value={currentUnits}
                onChange={(e) => handleUnitsChange(Number(e.target.value))}
                className="flex-1 accent-[#b80066] cursor-pointer h-2 rounded-lg"
              />

              <button
                type="button"
                aria-label="افزایش تعداد واحد"
                onClick={() => handleUnitsChange(currentUnits + 1)}
                disabled={currentUnits >= activeCategory.maxUnits}
                className="w-10 h-10 rounded-full bg-slate-100 dark:bg-[#232042] text-slate-800 dark:text-white disabled:opacity-40 flex items-center justify-center cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">
              <span>حداقل: {toPersianDigits(activeCategory.minUnits)}</span>
              <span>تعرفه هر واحد اضافه: {formatToman(activeCategory.unitPriceToman)}</span>
              <span>حداکثر: {toPersianDigits(activeCategory.maxUnits)}</span>
            </div>
          </section>

          {/* Features Toggle Checklist */}
          <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-3.5">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              قابلیت‌ها و ماژول‌های تخصصی
            </h3>
            <div className="space-y-2.5">
              {activeCategory.features.map((feat) => {
                const selected = selectedFeatureIds.includes(feat.id);
                return (
                  <button
                    key={feat.id}
                    type="button"
                    role="switch"
                    aria-checked={selected}
                    onClick={() => handleToggleFeature(feat.id)}
                    className={`w-full text-right rounded-2xl p-4 border transition-transform cursor-pointer flex items-center justify-between gap-3 ${
                      selected
                        ? 'border-[#b80066] bg-fuchsia-50/70 dark:bg-fuchsia-950/40'
                        : 'border-slate-200/80 dark:border-violet-400/20 bg-white/70 dark:bg-[#100e22]/60 hover:border-fuchsia-300'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center mt-0.5 shrink-0 ${
                          selected
                            ? 'bg-[#b80066] text-white'
                            : 'bg-slate-100 dark:bg-[#232042] text-transparent border border-slate-300 dark:border-violet-400/30'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {feat.label}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {feat.description}
                        </div>
                      </div>
                    </div>

                    <div className="text-left shrink-0 tabular-nums">
                      <div className="text-xs sm:text-sm font-extrabold text-[#b80066] dark:text-fuchsia-300">
                        +{formatToman(feat.priceToman)}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        +{toPersianDigits(feat.extraDays)} روز کاری
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Delivery Urgency Selector */}
          <section className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-3">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              سرعت اجرا و تحویل
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setUrgency('normal')}
                className={`rounded-2xl p-4 border text-right flex items-center justify-between gap-2 cursor-pointer ${
                  urgency === 'normal'
                    ? 'border-[#121124] dark:border-fuchsia-500 bg-slate-100 dark:bg-fuchsia-950/40'
                    : 'border-slate-200 dark:border-violet-400/20'
                }`}
              >
                <div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    زمان‌بندی استاندارد
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    بدون هزینه مازاد فوریت
                  </div>
                </div>
                <Clock className="w-5 h-5 text-slate-600 dark:text-slate-300 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setUrgency('urgent')}
                className={`rounded-2xl p-4 border text-right flex items-center justify-between gap-2 cursor-pointer ${
                  urgency === 'urgent'
                    ? 'border-[#b80066] bg-rose-50 dark:bg-fuchsia-950/50'
                    : 'border-slate-200 dark:border-violet-400/20'
                }`}
              >
                <div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    تحویل فوری و ویژه
                  </div>
                  <div className="text-xs text-[#b80066] dark:text-fuchsia-300 mt-0.5 tabular-nums">
                    کاهش ۲۸٪ زمان • ضریب ×{toPersianDigits(tariffConfig.urgencyMultiplier)}
                  </div>
                </div>
                <Flame className="w-5 h-5 text-[#b80066] dark:text-fuchsia-400 shrink-0" />
              </button>
            </div>
          </section>
        </div>

        {/* Right Live Quote Summary (5 cols) */}
        <aside className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
          <div className="rounded-[30px] bg-gradient-to-br from-[#a5005c] via-[#bf0069] to-[#7c1fa2] text-white p-6 shadow-xl shadow-fuchsia-900/25 space-y-5">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
                برآورد آنلاین • {quote.categoryLabel}
              </span>
              <Sparkles className="w-5 h-5 text-amber-200" />
            </div>

            <div>
              <div className="text-xs text-white/80">مبلغ کل برآورد پروژه</div>
              <div
                data-testid="tariff-total-price"
                className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums"
              >
                {formatToman(quote.totalPriceToman)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-2xl bg-white/15 p-3.5">
                <div className="text-[11px] text-white/80">پیش‌پرداخت شروع (۳۰٪)</div>
                <div className="text-sm font-extrabold mt-1 tabular-nums">
                  {formatToman(quote.prepaymentToman)}
                </div>
              </div>
              <div className="rounded-2xl bg-white/15 p-3.5">
                <div className="text-[11px] text-white/80">زمان تحویل تخمینی</div>
                <div className="text-sm font-extrabold mt-1 tabular-nums">
                  {toPersianDigits(quote.estimatedDays)} روز کاری
                </div>
              </div>
            </div>
          </div>

          {/* Transparent Breakdown Card */}
          <div className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[28px] p-5 sm:p-6 card-elevated space-y-3.5">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#b80066] dark:text-fuchsia-400" />
              <span>جزئیات شفاف محاسبه</span>
            </h3>

            <div className="space-y-2.5 text-xs sm:text-sm tabular-nums">
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span>پکیج پایه ({quote.categoryLabel})</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatToman(quote.basePriceToman)}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span>مقیاس اضافه ({toPersianDigits(quote.units)} {quote.unitLabel})</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatToman(quote.unitsCostToman)}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                <span>ماژول‌ها ({toPersianDigits(quote.selectedFeatureLabels.length)} مورد)</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatToman(quote.featuresCostToman)}
                </span>
              </div>
              {quote.urgencySurchargeToman > 0 && (
                <div className="flex items-center justify-between text-[#b80066] dark:text-fuchsia-300">
                  <span>ضریب تحویل فوری</span>
                  <span className="font-bold">+{formatToman(quote.urgencySurchargeToman)}</span>
                </div>
              )}
            </div>

            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                onClick={() => onCreateProjectFromQuote(quote)}
                className="w-full py-3.5 px-5 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-sm font-extrabold shadow-md cursor-pointer transition-transform active:scale-[0.99]"
              >
                ثبت سفارش پروژه با این مشخصات
              </button>

              <button
                type="button"
                onClick={() => setShowInvoiceModal(true)}
                className="w-full py-3 px-5 rounded-full bg-slate-100 dark:bg-[#232042] hover:bg-slate-200 dark:hover:bg-[#2f2b57] text-slate-800 dark:text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>مشاهده و چاپ پیش‌فاکتور</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Pro-Forma Invoice Modal */}
      {showInvoiceModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowInvoiceModal(false)}
        >
          <div
            className="bg-white dark:bg-[#16142c] border border-slate-200 dark:border-violet-400/25 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                پیش‌فاکتور برآورد پروژه
              </h4>
              <button
                type="button"
                aria-label="بستن پیش‌فاکتور"
                onClick={() => setShowInvoiceModal(false)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-[#232042] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-[#100e22] border border-slate-200/80 dark:border-violet-400/20 p-4 space-y-2 text-xs sm:text-sm whitespace-pre-line leading-relaxed text-slate-700 dark:text-slate-200 tabular-nums">
              {quote.summaryText}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleCopySummary}
                className="py-3 px-4 rounded-full bg-slate-100 dark:bg-[#232042] text-slate-800 dark:text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>{copied ? 'کپی شد!' : 'کپی متن برآورد'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="py-3 px-4 rounded-full bg-[#b80066] text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>چاپ / ذخیره PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
