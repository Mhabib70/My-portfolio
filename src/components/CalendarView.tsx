import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, MoreVertical, Rocket } from 'lucide-react';
import { CalendarProgressCard, ScheduleSlotItem, ThemeMode } from '../types/portfolio';
import { toPersianDigits } from '../utils/portfolioLogic';
import { Avatar, BackButton, ThemeToggleButton } from './CommonUI';

interface CalendarViewProps {
  calendarCards: CalendarProgressCard[];
  scheduleSlots: ScheduleSlotItem[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBack: () => void;
  onOpenTasks: () => void;
  onOpenProject: (id: string) => void;
}

const WEEK_DAYS = [
  { num: 12, label: 'شنبه', dot: 'bg-emerald-500' },
  { num: 13, label: '۱شنبه', dot: '' },
  { num: 14, label: '۲شنبه', dot: 'bg-amber-400' },
  { num: 15, label: '۳شنبه', dot: 'bg-[#b80066]' },
  { num: 16, label: '۴شنبه', dot: 'bg-violet-500' },
  { num: 17, label: '۵شنبه', dot: '' },
  { num: 18, label: 'جمعه', dot: '' },
];

const MONTHS = ['آبان ۱۴۰۵', 'آذر ۱۴۰۵', 'دی ۱۴۰۵'];
const TIME_PILLS = ['۱۲:۰۰', '۱۳:۰۰', '۱۴:۰۰', '۱۵:۰۰', '۱۶:۰۰', '۱۷:۰۰'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  calendarCards,
  scheduleSlots,
  theme,
  onToggleTheme,
  onBack,
  onOpenTasks,
  onOpenProject,
}) => {
  const [monthIdx, setMonthIdx] = useState(1);
  const [viewMode, setViewMode] = useState<'هفتگی' | 'ماهانه'>('هفتگی');
  const [selectedDay, setSelectedDay] = useState(14);
  const [selectedTime, setSelectedTime] = useState('۱۵:۰۰');

  const daySlots = scheduleSlots.filter((s) => s.dayNumber === selectedDay);
  const visibleSlots = daySlots.length > 0 ? daySlots : scheduleSlots.slice(0, 2);

  return (
    <div className="space-y-6">
      {/* Top Bar matching 02_fd36beb6.png */}
      <header className="flex items-center justify-between gap-3">
        <BackButton onClick={onBack} />

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="ماه قبل"
            onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
            className="p-1.5 rounded-full hover:bg-white/70 dark:hover:bg-[#191732] text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            {MONTHS[monthIdx]}
          </h1>
          <button
            type="button"
            aria-label="ماه بعد"
            onClick={() => setMonthIdx((i) => Math.min(MONTHS.length - 1, i + 1))}
            className="p-1.5 rounded-full hover:bg-white/70 dark:hover:bg-[#191732] text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />
      </header>

      {/* View Mode Switch */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400">
          نمای تقویم
        </span>
        <div className="inline-flex items-center p-1 rounded-full bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 shadow-sm">
          {(['هفتگی', 'ماهانه'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-transform cursor-pointer ${
                viewMode === mode
                  ? 'bg-[#121124] dark:bg-fuchsia-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Weekly Strip OR Full Monthly Grid */}
      {viewMode === 'هفتگی' ? (
        <div className="grid grid-cols-7 gap-2 sm:gap-3">
          {WEEK_DAYS.map((day) => {
            const active = selectedDay === day.num;
            return (
              <button
                key={day.num}
                type="button"
                onClick={() => setSelectedDay(day.num)}
                className={`flex flex-col items-center py-3 px-1 rounded-[28px] transition-transform cursor-pointer ${
                  active
                    ? 'bg-[#121124] dark:bg-fuchsia-600 text-white shadow-lg scale-[1.03]'
                    : 'bg-white/75 dark:bg-[#16142c]/90 text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-[#1e1b38]'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-extrabold tabular-nums ${
                    active ? 'bg-white/15' : 'bg-white dark:bg-[#232042]'
                  }`}
                >
                  {toPersianDigits(day.num)}
                </span>
                <span className="text-[11px] font-semibold mt-2">{day.label}</span>
                <span
                  className={`w-1.5 h-1.5 rounded-full mt-1.5 ${
                    day.dot ? day.dot : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-3xl p-4 sm:p-5 card-elevated">
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 pb-3">
            {['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 30 }, (_, idx) => idx + 1).map((dayNum) => {
              const active = selectedDay === dayNum;
              const hasEvent = scheduleSlots.some((s) => s.dayNumber === dayNum);
              return (
                <button
                  key={dayNum}
                  type="button"
                  onClick={() => setSelectedDay(dayNum)}
                  className={`h-10 rounded-2xl text-xs font-bold flex flex-col items-center justify-center transition-transform cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[#121124] dark:bg-fuchsia-600 text-white shadow'
                      : 'hover:bg-slate-100 dark:hover:bg-[#232042] text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span>{toPersianDigits(dayNum)}</span>
                  {hasEvent && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                        active ? 'bg-amber-300' : 'bg-[#b80066]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Desktop 2-column split: Progress Cards + Daily Tasks & Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Progress Trend Cards */}
        <section className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              روند پیشرفت شما
            </h2>
            <button
              type="button"
              onClick={() => onOpenProject('prj-digimod')}
              className="text-xs sm:text-sm font-bold text-[#b80066] dark:text-fuchsia-400 hover:underline cursor-pointer"
            >
              مشاهده جزئیات
            </button>
          </div>

          <div className="flex sm:grid sm:grid-cols-2 gap-4 overflow-x-auto sm:overflow-visible no-scrollbar pb-2">
            {calendarCards.map((card) => (
              <div
                key={card.id}
                onClick={() => onOpenProject('prj-digimod')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onOpenProject('prj-digimod');
                }}
                className={`min-w-[265px] sm:min-w-0 rounded-[28px] p-5 space-y-4 cursor-pointer transition-transform hover:-translate-y-0.5 ${
                  card.tone === 'blue'
                    ? 'bg-[#bfe3ff] dark:bg-sky-950/75 border border-sky-200/80 dark:border-sky-500/30'
                    : 'bg-[#fef08a] dark:bg-amber-950/70 border border-amber-200/80 dark:border-amber-500/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-white/80 dark:bg-black/25 flex items-center justify-center shrink-0 text-[#0077b6] dark:text-sky-300">
                      <Rocket className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                      {card.title}
                    </h3>
                  </div>
                  <MoreVertical className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-200">
                    <span>پیشرفت</span>
                    <span className="tabular-nums">{toPersianDigits(card.progress)}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-white/75 dark:bg-black/30 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        card.tone === 'blue'
                          ? 'bg-gradient-to-l from-[#b80066] to-sky-600'
                          : 'bg-gradient-to-l from-emerald-600 to-green-400'
                      }`}
                      style={{ width: `${card.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center -space-x-2 space-x-reverse">
                    {card.team.map((m) => (
                      <Avatar
                        key={m.id}
                        src={m.avatar}
                        alt={m.name}
                        sizeClass="w-8 h-8"
                        ringClass="ring-2 ring-white dark:ring-[#16142c]"
                      />
                    ))}
                    <span className="w-8 h-8 rounded-full bg-white dark:bg-[#191732] text-slate-800 dark:text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white/70 tabular-nums">
                      +{toPersianDigits(card.extraCount)}
                    </span>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-white/95 dark:bg-[#191732] text-slate-900 dark:text-white text-[11px] font-bold tabular-nums">
                    {card.dateLabel}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tasks & Reports Timeline */}
        <section className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              تسک‌ها و گزارش‌ها
            </h2>
            <button
              type="button"
              onClick={onOpenTasks}
              className="text-xs sm:text-sm font-bold text-[#b80066] dark:text-fuchsia-400 hover:underline cursor-pointer"
            >
              مشاهده تابلو
            </button>
          </div>

          <div className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-[30px] p-4 sm:p-5 card-elevated space-y-4">
            {/* Time Slots Row */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {TIME_PILLS.map((time) => {
                const active = selectedTime === time;
                return (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setSelectedTime(time)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold tabular-nums whitespace-nowrap shrink-0 transition-transform cursor-pointer ${
                      active
                        ? 'bg-[#b80066] text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-[#232042] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {time}
                  </button>
                );
              })}
            </div>

            {/* Now Line */}
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-[#b80066] text-white text-[11px] font-bold whitespace-nowrap shrink-0 tabular-nums">
                اکنون ۱۵:۲۰
              </span>
              <div className="h-0.5 flex-1 bg-gradient-to-l from-[#b80066] to-fuchsia-300/30 rounded-full" />
            </div>

            {/* Schedule Items */}
            <div className="space-y-3">
              {visibleSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="bg-slate-50/90 dark:bg-[#1d1a38] border border-slate-200/60 dark:border-violet-400/15 rounded-3xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={slot.avatar} alt={slot.title} sizeClass="w-11 h-11" />
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {slot.title}
                      </div>
                      <div
                        className={`text-xs font-bold mt-0.5 ${
                          slot.statusTone === 'green'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-[#b80066] dark:text-fuchsia-400'
                        }`}
                      >
                        {slot.statusLabel}
                      </div>
                    </div>
                  </div>

                  <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100 tabular-nums shrink-0">
                    {toPersianDigits(slot.progress)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
