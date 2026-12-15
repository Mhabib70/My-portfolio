import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  GripVertical,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/seedData';
import { TaskColumnId, TaskItem, TaskPriority, ThemeMode } from '../types/portfolio';
import { toPersianDigits } from '../utils/portfolioLogic';
import { Avatar, ShowcaseImage, SubScreenHeader } from './CommonUI';

interface TaskBoardViewProps {
  tasks: TaskItem[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBack: () => void;
  onOpenSearch: () => void;
  onOpenCalendar: () => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onMoveTask: (taskId: string, targetColumn: TaskColumnId) => void;
  onAddTask: (task: { title: string; description: string; priority: TaskPriority }) => void;
}

type BoardMode = 'تابلو' | 'لیست' | 'تقویم';

const COLUMNS: { id: TaskColumnId; title: string; headerClass: string }[] = [
  {
    id: 'todo',
    title: 'در انتظار انجام',
    headerClass:
      'bg-[#efe8ff] dark:bg-violet-950/80 text-slate-900 dark:text-violet-100 border border-violet-200/70 dark:border-violet-500/30',
  },
  {
    id: 'in_progress',
    title: 'در حال انجام',
    headerClass:
      'bg-[#dcfce7] dark:bg-emerald-950/80 text-slate-900 dark:text-emerald-100 border border-emerald-200/70 dark:border-emerald-500/30',
  },
  {
    id: 'done',
    title: 'تکمیل‌شده',
    headerClass:
      'bg-[#e0f2fe] dark:bg-sky-950/80 text-slate-900 dark:text-sky-100 border border-sky-200/70 dark:border-sky-500/30',
  },
];

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  فوری: 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300',
  مهم: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/80 dark:text-fuchsia-300',
  عادی: 'bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300',
};

export const TaskBoardView: React.FC<TaskBoardViewProps> = ({
  tasks,
  theme,
  onToggleTheme,
  onBack,
  onOpenSearch,
  onOpenCalendar,
  onToggleSubtask,
  onMoveTask,
  onAddTask,
}) => {
  const [boardMode, setBoardMode] = useState<BoardMode>('تابلو');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<TaskPriority>('مهم');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask({
      title: newTitle.trim(),
      description: newDesc.trim() || 'بررسی و اجرای جزئیات طراحی مطابق استاندارد سیستم دیزاین.',
      priority: newPriority,
    });
    setNewTitle('');
    setNewDesc('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-5">
      <SubScreenHeader
        title="تابلوی تسک‌ها"
        onBack={onBack}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      {/* Project Title + Thumbnail + Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <ShowcaseImage
            src={ASSETS.fintechMockup}
            alt="پروژه طراحی اپلیکیشن و وب‌سایت"
            className="w-16 h-14 rounded-2xl shadow-sm shrink-0"
          />
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
              پروژه‌ی طراحی – اپلیکیشن و وب‌سایت
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {toPersianDigits(tasks.length)} تسک فعال در مراحل طراحی
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5">
          {/* Segmented View Switcher */}
          <div className="inline-flex items-center p-1.5 rounded-full bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 shadow-sm">
            {(['تابلو', 'لیست', 'تقویم'] as BoardMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  if (mode === 'تقویم') {
                    onOpenCalendar();
                  } else {
                    setBoardMode(mode);
                  }
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-transform cursor-pointer whitespace-nowrap ${
                  boardMode === mode
                    ? 'bg-[#121124] dark:bg-fuchsia-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="جست‌وجو در تسک‌ها"
            className="w-11 h-11 rounded-full bg-white/95 dark:bg-[#191732] border border-slate-200/70 dark:border-violet-400/20 shadow-sm flex items-center justify-center text-slate-700 dark:text-slate-200 hover:scale-105 transition-transform cursor-pointer shrink-0"
          >
            <Search className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            aria-label="افزودن تسک جدید"
            className="h-11 px-4 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">تسک جدید</span>
          </button>
        </div>
      </div>

      {/* Inline Add Task Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateTask}
          className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/25 rounded-3xl p-5 card-elevated space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              افزودن تسک جدید به ستون انتظار
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              aria-label="بستن فرم"
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="عنوان تسک..."
              className="sm:col-span-2 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/20 text-sm focus:outline-2 focus:outline-fuchsia-600"
              required
            />
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
              className="px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/20 text-sm focus:outline-2 focus:outline-fuchsia-600"
            >
              <option value="فوری">اولویت: فوری</option>
              <option value="مهم">اولویت: مهم</option>
              <option value="عادی">اولویت: عادی</option>
            </select>
          </div>
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="توضیح کوتاه (اختیاری)..."
            className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-[#100e22] border border-slate-200 dark:border-violet-400/20 text-sm focus:outline-2 focus:outline-fuchsia-600"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white text-xs font-bold cursor-pointer"
            >
              ثبت تسک
            </button>
          </div>
        </form>
      )}

      {/* Board View vs List View */}
      {boardMode === 'تابلو' ? (
        <div className="flex lg:grid lg:grid-cols-3 gap-4 overflow-x-auto lg:overflow-visible no-scrollbar pb-3 items-start">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.column === col.id);
            return (
              <div
                key={col.id}
                className="min-w-[295px] sm:min-w-[320px] lg:min-w-0 flex-1 space-y-3.5"
              >
                {/* Column Header Pill */}
                <div
                  className={`flex items-center justify-between px-4 py-2.5 rounded-full ${col.headerClass}`}
                >
                  <span className="text-sm font-extrabold">{col.title}</span>
                  <span className="w-7 h-7 rounded-full bg-white dark:bg-[#121124] text-slate-900 dark:text-white text-xs font-extrabold flex items-center justify-center shadow-xs tabular-nums">
                    {toPersianDigits(colTasks.length)}
                  </span>
                </div>

                {/* Task Cards */}
                <div className="space-y-3.5">
                  {colTasks.map((task) => {
                    const cardBg =
                      task.tint === 'mint'
                        ? 'bg-[#e3fae7] dark:bg-emerald-950/45 border-emerald-200/80 dark:border-emerald-500/25'
                        : task.tint === 'sky'
                        ? 'bg-[#e8f4ff] dark:bg-sky-950/45 border-sky-200/80 dark:border-sky-500/25'
                        : 'bg-white/95 dark:bg-[#16142c] border-slate-200/70 dark:border-violet-400/20';

                    return (
                      <article
                        key={task.id}
                        className={`rounded-[26px] p-4 sm:p-5 border card-elevated space-y-3.5 transition-transform ${cardBg}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] font-bold ${PRIORITY_STYLES[task.priority]}`}
                          >
                            {task.priority}
                          </span>
                          <div className="flex items-center gap-1">
                            <select
                              aria-label={`انتقال وضعیت ${task.title}`}
                              value={task.column}
                              onChange={(e) =>
                                onMoveTask(task.id, e.target.value as TaskColumnId)
                              }
                              className="text-[11px] bg-white/80 dark:bg-[#232042] border border-slate-200/70 dark:border-violet-400/20 rounded-full px-2 py-1 text-slate-600 dark:text-slate-300 cursor-pointer"
                            >
                              <option value="todo">در انتظار</option>
                              <option value="in_progress">در حال انجام</option>
                              <option value="done">تکمیل‌شده</option>
                            </select>
                            <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                          </div>
                        </div>

                        <div>
                          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                            {task.title}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                            {task.description}
                          </p>
                        </div>

                        {/* Interactive Subtask Checklist */}
                        {task.subtasks.length > 0 && (
                          <div className="bg-slate-100/80 dark:bg-[#100e22]/80 rounded-2xl p-3 space-y-2">
                            {task.subtasks.map((st) => (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => onToggleSubtask(task.id, st.id)}
                                className="w-full flex items-center gap-2.5 text-right text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                              >
                                {st.completed ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                ) : (
                                  <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                                )}
                                <span className={st.completed ? 'line-through opacity-75' : ''}>
                                  {st.title}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Progress Bar */}
                        <div>
                          <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                            <span className="text-slate-500 dark:text-slate-400">پیشرفت</span>
                            <span className="text-slate-800 dark:text-slate-100 tabular-nums">
                              {toPersianDigits(task.progress)}%
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-200/80 dark:bg-[#252246] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                task.tint === 'mint'
                                  ? 'bg-gradient-to-l from-emerald-500 to-green-400'
                                  : 'bg-gradient-to-l from-[#b80066] to-sky-500'
                              }`}
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                        </div>

                        {/* Footer: Avatars + Date Range */}
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div className="flex items-center -space-x-2 space-x-reverse">
                            {task.assignees.map((member) => (
                              <Avatar
                                key={member.id}
                                src={member.avatar}
                                alt={member.name}
                                sizeClass="w-8 h-8"
                                ringClass="ring-2 ring-white dark:ring-[#16142c]"
                              />
                            ))}
                          </div>

                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-50 dark:bg-[#232042] text-sky-900 dark:text-sky-200 text-[11px] font-bold tabular-nums">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{task.dateRange}</span>
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="bg-white/95 dark:bg-[#16142c] border border-slate-200/70 dark:border-violet-400/20 rounded-3xl overflow-hidden card-elevated divide-y divide-slate-100 dark:divide-violet-400/15">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${PRIORITY_STYLES[task.priority]}`}
                  >
                    {task.priority}
                  </span>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                    {task.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{task.description}</p>
              </div>

              <div className="flex items-center gap-3 sm:shrink-0">
                <div className="w-28">
                  <div className="flex justify-between text-[11px] font-bold mb-1 tabular-nums">
                    <span>پیشرفت</span>
                    <span>{toPersianDigits(task.progress)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-[#252246] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-l from-[#b80066] to-sky-500 rounded-full"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>
                <select
                  aria-label={`وضعیت ${task.title}`}
                  value={task.column}
                  onChange={(e) => onMoveTask(task.id, e.target.value as TaskColumnId)}
                  className="text-xs font-semibold bg-slate-100 dark:bg-[#232042] border border-slate-200 dark:border-violet-400/20 rounded-full px-3 py-1.5 cursor-pointer"
                >
                  <option value="todo">در انتظار انجام</option>
                  <option value="in_progress">در حال انجام</option>
                  <option value="done">تکمیل‌شده</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
