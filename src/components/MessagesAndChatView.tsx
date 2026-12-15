import React, { useState } from 'react';
import {
  Check,
  CheckCheck,
  Paperclip,
  Pin,
  Search,
  Send,
} from 'lucide-react';
import { ASSETS } from '../data/seedData';
import { ChatThread, ThemeMode } from '../types/portfolio';
import { toPersianDigits } from '../utils/portfolioLogic';
import { Avatar, BackButton, ShowcaseImage, ThemeToggleButton } from './CommonUI';

interface MessagesAndChatProps {
  mode: 'inbox' | 'chat';
  threads: ChatThread[];
  activeThreadId: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSelectThread: (threadId: string) => void;
  onBackToInbox: () => void;
  onOpenSearch: () => void;
  onSendMessage: (threadId: string, text: string) => void;
}

type InboxFilter = 'همه پیام‌ها' | 'تأییدیه‌ها' | 'پین‌شده';

const TAG_BADGE_STYLES: Record<ChatThread['tagColor'], string> = {
  pink: 'bg-pink-50 text-[#b80066] dark:bg-fuchsia-950/70 dark:text-fuchsia-300',
  blue: 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300',
  purple: 'bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300',
};

const QUICK_REPLIES = ['تأیید شد، عالیه!', 'لطفاً فایل نهایی را ارسال کنید'];

export const MessagesAndChatView: React.FC<MessagesAndChatProps> = ({
  mode,
  threads,
  activeThreadId,
  theme,
  onToggleTheme,
  onSelectThread,
  onBackToInbox,
  onOpenSearch,
  onSendMessage,
}) => {
  const [filter, setFilter] = useState<InboxFilter>('همه پیام‌ها');
  const [draft, setDraft] = useState('');
  const [attachedNote, setAttachedNote] = useState<string | null>(null);

  const filteredThreads = threads.filter((t) => {
    if (filter === 'تأییدیه‌ها') return t.approved;
    if (filter === 'پین‌شده') return t.pinned;
    return true;
  });

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const messageBody = attachedNote ? `${draft.trim()} (${attachedNote})`.trim() : draft.trim();
    if (!messageBody || !activeThread) return;
    onSendMessage(activeThread.id, messageBody);
    setDraft('');
    setAttachedNote(null);
  };

  const renderInboxList = () => (
    <div className="space-y-5">
      {/* Header matching 05_bc09a21e.png */}
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            پیام‌های مشتریان
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            بازخوردها و تأییدیه‌های زنده‌ی پروژه‌ها
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} className="lg:hidden" />
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="جست‌وجو در پیام‌ها"
            className="w-11 h-11 rounded-full bg-white/95 dark:bg-[#191732] border border-slate-200/70 dark:border-violet-400/20 shadow-sm flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Search className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {(['همه پیام‌ها', 'تأییدیه‌ها', 'پین‌شده'] as InboxFilter[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-transform cursor-pointer ${
              filter === tab
                ? 'bg-[#121124] dark:bg-fuchsia-600 text-white shadow-sm'
                : 'bg-white/95 dark:bg-[#191732] text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-violet-400/20'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Threads */}
      <div className="space-y-3.5">
        {filteredThreads.map((thread) => {
          const isSelected = thread.id === activeThread?.id;
          return (
            <button
              key={thread.id}
              type="button"
              onClick={() => onSelectThread(thread.id)}
              className={`w-full text-right rounded-[28px] p-4 sm:p-5 bg-white/95 dark:bg-[#16142c] transition-transform hover:-translate-y-0.5 cursor-pointer card-elevated ${
                thread.pinned
                  ? 'border-2 border-[#b80066] dark:border-fuchsia-500'
                  : isSelected
                  ? 'border-2 border-slate-900 dark:border-violet-400'
                  : 'border border-slate-200/70 dark:border-violet-400/20'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <Avatar src={thread.avatar} alt={thread.clientName} sizeClass="w-12 h-12" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                        {thread.clientName} • {thread.organization}
                      </span>
                      {thread.pinned && (
                        <Pin className="w-3.5 h-3.5 text-[#b80066] dark:text-fuchsia-400 shrink-0" />
                      )}
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 shrink-0 tabular-nums">
                      {!thread.pinned && thread.approved && (
                        <CheckCheck className="w-3.5 h-3.5 text-sky-500" />
                      )}
                      {!thread.pinned && !thread.approved && (
                        <Check className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <span>{thread.lastTime}</span>
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
                    {thread.previewText}
                  </p>

                  <div className="flex items-center justify-between gap-2 mt-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          TAG_BADGE_STYLES[thread.tagColor]
                        }`}
                      >
                        {thread.projectTitle}
                      </span>
                      {thread.approved && (
                        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                          تأیید شده
                        </span>
                      )}
                    </div>

                    {thread.unreadCount > 0 && (
                      <span className="w-7 h-7 rounded-full bg-[#b80066] text-white text-xs font-extrabold flex items-center justify-center tabular-nums">
                        {toPersianDigits(thread.unreadCount)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderChatConversation = () => {
    if (!activeThread) return null;
    return (
      <div className="flex flex-col h-[calc(100vh-140px)] lg:h-[calc(100vh-96px)] bg-white/60 dark:bg-[#131126]/80 backdrop-blur-xl border border-slate-200/70 dark:border-violet-400/20 rounded-[32px] overflow-hidden card-elevated">
        {/* Chat Top Header matching 09_780005ce.png */}
        <div className="bg-white/95 dark:bg-[#191732] border-b border-slate-200/60 dark:border-violet-400/15 px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={mode === 'inbox' ? 'lg:hidden' : ''}>
              <BackButton onClick={onBackToInbox} label="بازگشت به پیام‌ها" />
            </div>
            <Avatar src={activeThread.avatar} alt={activeThread.clientName} sizeClass="w-11 h-11" />
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                {activeThread.clientName}
              </div>
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                {activeThread.online ? 'آنلاین' : 'آخرین بازدید اخیراً'} • {activeThread.projectTitle}
              </div>
            </div>
          </div>

          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} className="w-10 h-10" />
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          <div className="flex justify-center">
            <span className="px-4 py-1.5 rounded-full bg-white/95 dark:bg-[#191732] border border-slate-200/60 dark:border-violet-400/20 text-xs font-bold text-slate-600 dark:text-slate-300 shadow-xs">
              امروز • ۱۴ آذر ۱۴۰۵
            </span>
          </div>

          {activeThread.messages.map((msg) => {
            const isDesigner = msg.sender === 'designer';
            return (
              <div
                key={msg.id}
                className={`flex ${isDesigner ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[72%] rounded-[26px] p-4 shadow-sm space-y-2.5 ${
                    isDesigner
                      ? 'bg-[#b80066] text-white rounded-bl-lg'
                      : 'bg-white dark:bg-[#1e1b38] text-slate-900 dark:text-slate-100 border border-slate-200/60 dark:border-violet-400/20 rounded-br-lg'
                  }`}
                >
                  {msg.attachment && (
                    <div className="bg-white/15 rounded-2xl p-2.5 flex items-center gap-3">
                      <ShowcaseImage
                        src={msg.attachment.thumbnail || ASSETS.fintechMockup}
                        alt={msg.attachment.name}
                        className="w-14 h-12 rounded-xl shrink-0"
                      />
                      <div className="min-w-0 text-right">
                        <div className="text-xs font-bold font-latin truncate">
                          {msg.attachment.name}
                        </div>
                        <div className="text-[11px] opacity-85 mt-0.5 tabular-nums">
                          {msg.attachment.size}
                        </div>
                      </div>
                    </div>
                  )}

                  <p className="text-sm leading-relaxed">{msg.text}</p>

                  <div
                    className={`flex items-center gap-1 text-[11px] tabular-nums ${
                      isDesigner ? 'text-white/80 justify-end' : 'text-slate-400'
                    }`}
                  >
                    <span>{msg.time}</span>
                    {isDesigner && <CheckCheck className="w-3.5 h-3.5" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Replies + Composer */}
        <div className="p-3 sm:p-4 space-y-2.5 bg-white/75 dark:bg-[#16142c]/90 border-t border-slate-200/60 dark:border-violet-400/15">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => onSendMessage(activeThread.id, qr)}
                className="px-3.5 py-2 rounded-full bg-white dark:bg-[#232042] border border-slate-200/70 dark:border-violet-400/20 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-[#b80066] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                {qr}
              </button>
            ))}
          </div>

          {attachedNote && (
            <div className="text-xs font-semibold text-[#b80066] dark:text-fuchsia-300 px-2">
              فایل پیوست آماده ارسال: {attachedNote}
            </div>
          )}

          <form onSubmit={handleSend} className="flex items-center gap-2">
            <button
              type="button"
              aria-label="پیوست فایل"
              onClick={() => setAttachedNote('نسخه-نهایی-پروتوتایپ.fig')}
              className="w-11 h-11 rounded-full bg-white dark:bg-[#232042] border border-slate-200/70 dark:border-violet-400/20 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 cursor-pointer hover:text-[#b80066]"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="پیام خود را بنویسید..."
              className="flex-1 h-11 px-4 rounded-full bg-white dark:bg-[#100e22] border border-slate-200/80 dark:border-violet-400/20 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-2 focus:outline-fuchsia-600"
            />

            <button
              type="submit"
              aria-label="ارسال پیام"
              className="w-11 h-11 rounded-full bg-[#b80066] hover:bg-[#9f0058] text-white flex items-center justify-center shadow-md shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Mobile / Tablet: either Inbox OR Chat */}
      <div className="lg:hidden">
        {mode === 'inbox' ? renderInboxList() : renderChatConversation()}
      </div>

      {/* Desktop: Master-Detail Split View */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">{renderInboxList()}</div>
        <div className="lg:col-span-7">{renderChatConversation()}</div>
      </div>
    </div>
  );
};
