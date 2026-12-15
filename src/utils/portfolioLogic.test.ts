import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_APP_STATE, ASSETS } from '../data/seedData';
import {
  advanceProjectStage,
  appendChatMessage,
  createNewProject,
  filterProjects,
  getUnreadCounts,
  markAllNotificationsRead,
  moveTaskColumn,
  searchWorkspace,
  toggleTaskSubtask,
  toPersianDigits,
  validateNewProjectDraft,
  validateProjectCode,
} from './portfolioLogic';

test('toPersianDigits converts ASCII numbers cleanly', () => {
  assert.equal(toPersianDigits('55%'), '۵۵%');
  assert.equal(toPersianDigits(1405), '۱۴۰۵');
});

test('filterProjects returns matching subsets', () => {
  assert.equal(filterProjects(INITIAL_APP_STATE.projects, 'همه').length, 6);
  const pending = filterProjects(INITIAL_APP_STATE.projects, 'در انتظار تأیید');
  assert.ok(pending.every((p) => p.status === 'در انتظار تأیید'));
  assert.equal(pending.length, 2);
});

test('toggleTaskSubtask recalculates progress and moves to done when 100%', () => {
  const updated = toggleTaskSubtask(INITIAL_APP_STATE.tasks, 'tsk-1', 'st-2');
  const tsk1 = updated.find((t) => t.id === 'tsk-1');
  assert.ok(tsk1);
  assert.equal(tsk1.progress, 100);
  assert.equal(tsk1.column, 'done');
});

test('moveTaskColumn updates column and adjusts progress', () => {
  const moved = moveTaskColumn(INITIAL_APP_STATE.tasks, 'tsk-3', 'done');
  const tsk3 = moved.find((t) => t.id === 'tsk-3');
  assert.equal(tsk3?.column, 'done');
  assert.equal(tsk3?.progress, 100);
});

test('advanceProjectStage advances active stage, updates progress, and appends activity', () => {
  const baseProject = INITIAL_APP_STATE.projects[0];
  const next = advanceProjectStage(baseProject, 'امروز • ۱۶:۰۰');
  assert.equal(next.stages[1].status, 'completed');
  assert.equal(next.stages[2].status, 'active');
  assert.equal(next.progress, 50);
  assert.equal(next.activities[0].timestamp, 'امروز • ۱۶:۰۰');
});

test('validateProjectCode matches tracking codes case-insensitively and handles Persian digits', () => {
  const found = validateProjectCode(INITIAL_APP_STATE.projects, 'prj-۱۴۰۵');
  assert.equal(found?.id, 'prj-digimod');
  assert.equal(validateProjectCode(INITIAL_APP_STATE.projects, 'INVALID-999'), null);
});

test('validateNewProjectDraft rejects empty required fields and createNewProject adds project + notification', () => {
  assert.equal(
    validateNewProjectDraft({
      title: '',
      clientName: 'سفرنو',
      category: 'وب',
      description: '',
      deadlineLabel: '',
      accent: 'magenta',
      initialStages: [],
    }).valid,
    false
  );

  const res = createNewProject(
    INITIAL_APP_STATE,
    {
      title: 'اپلیکیشن رزرو آنلاین',
      clientName: 'استارتاپ سفرنو',
      category: 'اپلیکیشن موبایل',
      description: 'طراحی کامل فرایند رزرو',
      deadlineLabel: '۲۵ دی ۱۴۰۵',
      accent: 'blue',
      initialStages: ['تحقیق', 'وایرفریم', 'رابط کاربری', 'تحویل'],
    },
    ASSETS.digimodMockup
  );

  assert.equal(res.state.projects.length, INITIAL_APP_STATE.projects.length + 1);
  assert.equal(res.createdProject.title, 'اپلیکیشن رزرو آنلاین');
  assert.equal(res.state.activeProjectId, res.createdProject.id);
});

test('searchWorkspace finds projects, tasks, and case studies', () => {
  const hits = searchWorkspace(INITIAL_APP_STATE, 'فروشگاهی');
  assert.ok(hits.some((h) => h.kind === 'project'));
  const csHits = searchWorkspace(INITIAL_APP_STATE, 'دیجی‌مد');
  assert.ok(csHits.some((h) => h.kind === 'case-study'));
});

test('appendChatMessage and markAllNotificationsRead update state cleanly', () => {
  const nextThreads = appendChatMessage(INITIAL_APP_STATE.threads, 'th-sara', 'تأیید شد، عالیه!', '۱۰:۵۰');
  const sara = nextThreads.find((t) => t.id === 'th-sara');
  assert.equal(sara?.messages.length, 3);
  assert.equal(sara?.unreadCount, 0);

  const cleared = markAllNotificationsRead(INITIAL_APP_STATE.notifications);
  assert.ok(cleared.every((n) => !n.unread));

  const counts = getUnreadCounts(INITIAL_APP_STATE);
  assert.equal(counts.unreadMessages, 2);
  assert.equal(counts.unreadNotifications, 3);
});
