import React, { useEffect, useMemo, useState } from 'react';
import {
  getMyPermissionRequests,
  getPermissionRequests,
  PERMISSION_REQUESTS_EVENT,
} from '../utils/permissionRequests.js';
import {
  DEPARTMENT_SNAPSHOT_EVENT,
  DEPARTMENT_SUBMISSION_REQUESTS_EVENT,
  DEPARTMENT_SUBMISSIONS_EVENT,
  listDepartmentSubmissionRequests,
  listDepartmentSubmissions,
  loadDepartmentSnapshot,
} from '../utils/departmentStore.js';

const SCHOOL_YEAR = '2026-2027';

const routeLabels = {
  vi: {
    home: 'Trang chủ',
    apps: 'Ứng dụng',
    games: 'Trò chơi',
    tools: 'Công cụ',
    department: 'Tổ chuyên môn',
    resources: 'Tài nguyên',
    library: 'Thư viện',
    practice: 'Luyện tập',
    qa: 'Kiểm tra',
    contact: 'Liên hệ',
    settings: 'Cài đặt',
    admin: 'Quản trị',
    setup: 'Supabase',
    login: 'Đăng nhập',
    register: 'Đăng kí',
    tool: 'Công cụ',
    nowAt: 'ĐANG Ở',
    role: 'VAI TRÒ',
    guest: 'KHÁCH',
    aiReady: 'AI ĐÃ SẴN SÀNG',
    aiMissing: 'CHƯA CÀI API KEY',
    dept: 'TỔ CHUYÊN MÔN',
    deptSub: 'Thông báo · hồ sơ · lịch',
    deptScheduleEmpty: 'Chưa có lịch tổ',
    deptSchedulePrefix: 'Lịch',
    notice: 'THÔNG BÁO',
    noNotice: 'Không có mới',
    newNotice: 'mới',
    openCurrent: 'Mở mục hiện tại',
    openSchedule: 'Mở lịch/tổ chuyên môn',
    openAccount: 'Mở tài khoản/quản trị',
    openAi: 'Mở cài đặt AI',
    openDept: 'Mở tổ chuyên môn',
    openNotice: 'Mở bảng thông báo',
    panelTitle: 'Thông báo',
    panelSubtitle: 'Chỉ hiển thị thông báo từ Tổ chuyên môn và Quản trị cấp quyền.',
    close: 'Đóng',
    delete: 'Xoá',
    clearAll: 'Xoá tất cả',
    emptyTitle: 'Không có thông báo mới',
    emptyText: 'Thông báo đã xoá sẽ không hiện lại trên máy này.',
    loading: 'Đang tải thông báo...',
    permissionSource: 'Quản trị cấp quyền',
    departmentSource: 'Tổ chuyên môn',
    open: 'Mở',
    due: 'Hạn',
    pendingPermission: 'Yêu cầu cấp quyền mới',
    permissionApproved: 'Quyền truy cập đã được duyệt',
    permissionRejected: 'Yêu cầu quyền đã bị từ chối',
    pendingSubmission: 'Hồ sơ tổ viên chờ duyệt',
    departmentRequest: 'TTCM yêu cầu nộp hồ sơ',
  },
  en: {
    home: 'Home',
    apps: 'Apps',
    games: 'Games',
    tools: 'Tools',
    department: 'Department',
    resources: 'Resources',
    library: 'Library',
    practice: 'Practice',
    qa: 'Check',
    contact: 'Contact',
    settings: 'Settings',
    admin: 'Admin',
    setup: 'Setup',
    login: 'Login',
    register: 'Register',
    tool: 'Tool',
    nowAt: 'CURRENT',
    role: 'ROLE',
    guest: 'GUEST',
    aiReady: 'AI READY',
    aiMissing: 'ADD API KEY',
    dept: 'DEPARTMENT',
    deptSub: 'Notices · files · schedule',
    deptScheduleEmpty: 'No department schedule',
    deptSchedulePrefix: 'Schedule',
    notice: 'NOTICES',
    noNotice: 'No new notices',
    newNotice: 'new',
    openCurrent: 'Open current page',
    openSchedule: 'Open schedule/department',
    openAccount: 'Open account/admin',
    openAi: 'Open AI settings',
    openDept: 'Open department',
    openNotice: 'Open notification panel',
    panelTitle: 'Notifications',
    panelSubtitle: 'Only department and permission-management notices are shown here.',
    close: 'Close',
    delete: 'Delete',
    clearAll: 'Clear all',
    emptyTitle: 'No new notifications',
    emptyText: 'Deleted notifications will stay hidden on this device.',
    loading: 'Loading notifications...',
    permissionSource: 'Permission admin',
    departmentSource: 'Department',
    open: 'Open',
    due: 'Due',
    pendingPermission: 'New permission request',
    permissionApproved: 'Access approved',
    permissionRejected: 'Access rejected',
    pendingSubmission: 'Teacher submission pending review',
    departmentRequest: 'Department submission request',
  },
};

function formatClock(language, date) {
  const locale = language === 'vi' ? 'vi-VN' : 'en-US';
  const time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(date);
  const day = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' }).format(date);
  return { time, day };
}

function routeName(route, language) {
  const t = routeLabels[language] || routeLabels.vi;
  if (route?.startsWith('tool')) return t.tool;
  return t[route] || t.home;
}

function userLabel(currentUser, language) {
  if (!currentUser) return (routeLabels[language] || routeLabels.vi).guest;
  return String(currentUser.name || currentUser.email || 'ACCOUNT').toUpperCase();
}

function navTo(route) {
  window.location.hash = `#/${route}`;
}

function safeCurrentRoute(route) {
  if (!route || route === 'tool') return 'apps';
  return route;
}

function userKey(currentUser) {
  return currentUser?.id || currentUser?.email || 'guest';
}

function dismissedStorageKey(currentUser) {
  return `bes-ios-notifications-dismissed:${userKey(currentUser)}`;
}

function readDismissed(currentUser) {
  try {
    const raw = localStorage.getItem(dismissedStorageKey(currentUser));
    const parsed = JSON.parse(raw || '[]');
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveDismissed(currentUser, setValue) {
  try {
    localStorage.setItem(dismissedStorageKey(currentUser), JSON.stringify([...setValue]));
  } catch {
    // Ignore storage failures.
  }
}

function formatDate(value, language) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-US', { dateStyle: 'short', timeStyle: 'short' }).format(date);
}

const DEPARTMENT_LOCAL_STORE_PREFIX = 'bes-department-workspace-v1';
const DEPARTMENT_SHARED_SUFFIX = 'shared';

function parseScheduleDateTime(item) {
  const dateText = String(item?.date || '').trim();
  if (!dateText) return null;
  const timeText = String(item?.startTime || '00:00').trim() || '00:00';
  const date = new Date(`${dateText}T${timeText.length === 5 ? timeText : '00:00'}`);
  if (Number.isNaN(date.getTime())) {
    const fallback = new Date(dateText);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
  return date;
}

function formatScheduleDate(item, language) {
  const date = parseScheduleDateTime(item);
  if (!date) return '';
  const locale = language === 'vi' ? 'vi-VN' : 'en-US';
  const datePart = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }).format(date);
  const timePart = item?.startTime ? ` ${item.startTime}${item.endTime ? `-${item.endTime}` : ''}` : '';
  return `${datePart}${timePart}`;
}

function getSharedScheduleKeys() {
  return [
    `${DEPARTMENT_LOCAL_STORE_PREFIX}:${DEPARTMENT_SHARED_SUFFIX}:${SCHOOL_YEAR}`,
    `${DEPARTMENT_LOCAL_STORE_PREFIX}:${DEPARTMENT_SHARED_SUFFIX}`,
  ];
}

function readLocalDepartmentPayloads(currentUser) {
  const preferred = [
    ...getSharedScheduleKeys(),
    `${DEPARTMENT_LOCAL_STORE_PREFIX}:${currentUser?.id || ''}`,
    `${DEPARTMENT_LOCAL_STORE_PREFIX}:${currentUser?.email || ''}`,
    `${DEPARTMENT_LOCAL_STORE_PREFIX}:guest`,
  ].filter(Boolean);
  const keys = new Set(preferred);
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key?.startsWith(`${DEPARTMENT_LOCAL_STORE_PREFIX}:`)) keys.add(key);
    }
  } catch {
    // ignore storage enumeration failures
  }

  const payloads = [];
  keys.forEach((key) => {
    try {
      const payload = JSON.parse(localStorage.getItem(key) || 'null');
      if (payload && typeof payload === 'object') payloads.push(payload);
    } catch {
      // ignore bad local records
    }
  });
  return payloads;
}

function getUpcomingScheduleEntries(payload) {
  const schedules = Array.isArray(payload?.workSchedules) ? payload.workSchedules : [];
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return schedules
    .map((item) => ({ item, date: parseScheduleDateTime(item) }))
    .filter((entry) => entry.date && entry.date >= now)
    .filter((entry) => !/hoàn thành|completed|done/i.test(String(entry.item?.status || '')))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

function summarizeDepartmentSchedule(payload, language) {
  const next = getUpcomingScheduleEntries(payload)[0];
  if (!next) return null;
  const schedules = Array.isArray(payload?.workSchedules) ? payload.workSchedules : [];
  const title = String(next.item.title || next.item.type || (language === 'vi' ? 'Lịch làm việc tổ' : 'Department schedule')).trim();
  const meta = formatScheduleDate(next.item, language);
  return { title, meta, total: schedules.length };
}

function readLocalDepartmentSchedule(currentUser, language) {
  const payloads = readLocalDepartmentPayloads(currentUser);
  for (const payload of payloads) {
    const summary = summarizeDepartmentSchedule(payload, language);
    if (summary) return summary;
  }
  return null;
}

async function loadDepartmentScheduleSummary(currentUser, language) {
  try {
    const cloud = await loadDepartmentSnapshot(SCHOOL_YEAR);
    const cloudSummary = summarizeDepartmentSchedule(cloud?.snapshot?.payload, language);
    if (cloudSummary) return cloudSummary;
  } catch {
    // Keep menu usable when cloud is unavailable.
  }
  return readLocalDepartmentSchedule(currentUser, language);
}

function isTargetedRequest(request, currentUser, isAdmin) {
  if (isAdmin) return true;
  if (!request) return false;
  if (request.status && request.status !== 'open') return false;
  if (request.target_mode !== 'selected') return true;
  const email = String(currentUser?.email || '').toLowerCase();
  const targets = Array.isArray(request.target_emails) ? request.target_emails : [];
  return targets.map((item) => String(item || '').toLowerCase()).includes(email);
}

function sortNotifications(a, b) {
  return new Date(b.date || b.createdAt || 0).getTime() - new Date(a.date || a.createdAt || 0).getTime();
}

async function buildNotificationList({ currentUser, language, isAdmin }) {
  const t = routeLabels[language] || routeLabels.vi;
  const notifications = [];
  if (!currentUser?.id) return notifications;

  try {
    if (isAdmin) {
      const requests = await getPermissionRequests();
      requests
        .filter((item) => item.status === 'pending')
        .slice(0, 25)
        .forEach((item) => notifications.push({
          id: `permission-admin:${item.id}`,
          source: 'permission',
          sourceLabel: t.permissionSource,
          icon: '🔐',
          tone: 'purple',
          title: t.pendingPermission,
          body: `${item.requester_name || item.requester_email || 'Teacher'} · ${item.item_title || item.permission_id}`,
          meta: formatDate(item.created_at || item.updated_at, language),
          date: item.created_at || item.updated_at,
          target: 'admin',
        }));
    } else {
      const mine = await getMyPermissionRequests(currentUser.id);
      mine
        .filter((item) => ['approved', 'rejected'].includes(item.status))
        .slice(0, 20)
        .forEach((item) => notifications.push({
          id: `permission-user:${item.id}:${item.status}`,
          source: 'permission',
          sourceLabel: t.permissionSource,
          icon: item.status === 'approved' ? '✅' : '⛔',
          tone: item.status === 'approved' ? 'green' : 'red',
          title: item.status === 'approved' ? t.permissionApproved : t.permissionRejected,
          body: item.item_title || item.permission_id,
          meta: formatDate(item.updated_at || item.created_at, language),
          date: item.updated_at || item.created_at,
          target: item.status === 'approved' ? 'apps' : 'settings',
        }));
    }
  } catch {
    // Permission table may be unavailable. Keep panel usable.
  }

  try {
    const requestResult = await listDepartmentSubmissionRequests(SCHOOL_YEAR);
    if (requestResult?.ok) {
      requestResult.requests
        .filter((request) => request.status === 'open')
        .filter((request) => isTargetedRequest(request, currentUser, isAdmin))
        .slice(0, 25)
        .forEach((request) => notifications.push({
          id: `department-request:${request.id}`,
          source: 'department',
          sourceLabel: t.departmentSource,
          icon: '🏫',
          tone: 'blue',
          title: t.departmentRequest,
          body: request.title || request.category || 'Department request',
          meta: request.due_date ? `${t.due}: ${formatDate(request.due_date, language)}` : formatDate(request.created_at || request.updated_at, language),
          date: request.created_at || request.updated_at || request.due_date,
          target: 'department',
        }));
    }
  } catch {
    // Department request table may be unavailable. Keep panel usable.
  }

  try {
    let schedulePayload = null;
    try {
      const cloud = await loadDepartmentSnapshot(SCHOOL_YEAR);
      schedulePayload = cloud?.snapshot?.payload || null;
    } catch {
      schedulePayload = null;
    }
    const schedulePayloads = schedulePayload ? [schedulePayload, ...readLocalDepartmentPayloads(currentUser)] : readLocalDepartmentPayloads(currentUser);
    const seenSchedules = new Set();
    schedulePayloads
      .flatMap((payload) => getUpcomingScheduleEntries(payload))
      .slice(0, 12)
      .forEach(({ item, date }) => {
        const id = `department-schedule:${item.id || item.title || date.toISOString()}`;
        if (seenSchedules.has(id)) return;
        seenSchedules.add(id);
        notifications.push({
          id,
          source: 'department',
          sourceLabel: t.departmentSource,
          icon: '📅',
          tone: 'blue',
          title: language === 'vi' ? 'Lịch làm việc tổ chuyên môn' : 'Department work schedule',
          body: item.title || item.type || (language === 'vi' ? 'Lịch làm việc' : 'Work schedule'),
          meta: formatScheduleDate(item, language),
          date: date.toISOString(),
          target: 'department',
        });
      });
  } catch {
    // Keep notifications usable if schedule cache is unavailable.
  }

  if (isAdmin) {
    try {
      const submissionResult = await listDepartmentSubmissions(SCHOOL_YEAR);
      if (submissionResult?.ok) {
        submissionResult.submissions
          .filter((submission) => submission.status === 'pending')
          .slice(0, 25)
          .forEach((submission) => notifications.push({
            id: `department-submission:${submission.id}`,
            source: 'department',
            sourceLabel: t.departmentSource,
            icon: '📄',
            tone: 'orange',
            title: t.pendingSubmission,
            body: `${submission.submitter_name || submission.submitter_email || 'Teacher'} · ${submission.title || submission.request_title || submission.category}`,
            meta: formatDate(submission.created_at || submission.updated_at, language),
            date: submission.created_at || submission.updated_at,
            target: 'department',
          }));
      }
    } catch {
      // Department submissions table may be unavailable.
    }
  }

  return notifications.sort(sortNotifications);
}

export default function StatusMenuBar({ language = 'vi', route = 'home', currentUser, hasApiKey }) {
  const [now, setNow] = useState(() => new Date());
  const [panelOpen, setPanelOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [dismissedIds, setDismissedIds] = useState(() => readDismissed(currentUser));
  const [loading, setLoading] = useState(false);
  const [departmentSchedule, setDepartmentSchedule] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setDismissedIds(readDismissed(currentUser));
  }, [currentUser?.id, currentUser?.email]);

  useEffect(() => {
    const refresh = () => setRefreshTick((value) => value + 1);
    const timer = window.setInterval(refresh, 20000);
    window.addEventListener(PERMISSION_REQUESTS_EVENT, refresh);
    window.addEventListener(DEPARTMENT_SNAPSHOT_EVENT, refresh);
    window.addEventListener(DEPARTMENT_SUBMISSION_REQUESTS_EVENT, refresh);
    window.addEventListener(DEPARTMENT_SUBMISSIONS_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(PERMISSION_REQUESTS_EVENT, refresh);
      window.removeEventListener(DEPARTMENT_SNAPSHOT_EVENT, refresh);
      window.removeEventListener(DEPARTMENT_SUBMISSION_REQUESTS_EVENT, refresh);
      window.removeEventListener(DEPARTMENT_SUBMISSIONS_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const t = routeLabels[language] || routeLabels.vi;
  const clock = useMemo(() => formatClock(language, now), [language, now]);
  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    let alive = true;
    setLoading(true);
    buildNotificationList({ currentUser, language, isAdmin })
      .then((list) => { if (alive) setNotifications(list); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [currentUser?.id, currentUser?.email, currentUser?.role, language, isAdmin, refreshTick]);

  useEffect(() => {
    let alive = true;
    loadDepartmentScheduleSummary(currentUser, language)
      .then((summary) => { if (alive) setDepartmentSchedule(summary); })
      .catch(() => { if (alive) setDepartmentSchedule(null); });
    return () => { alive = false; };
  }, [currentUser?.id, currentUser?.email, language, refreshTick]);

  const visibleNotifications = useMemo(
    () => notifications.filter((item) => !dismissedIds.has(item.id)),
    [notifications, dismissedIds],
  );

  const noticeLabel = visibleNotifications.length
    ? `${visibleNotifications.length} ${t.newNotice}`
    : t.noNotice;

  const dismissNotification = (event, id) => {
    event.stopPropagation();
    setDismissedIds((current) => {
      const next = new Set(current);
      next.add(id);
      saveDismissed(currentUser, next);
      return next;
    });
  };

  const clearAllNotifications = () => {
    const next = new Set(dismissedIds);
    notifications.forEach((item) => next.add(item.id));
    saveDismissed(currentUser, next);
    setDismissedIds(next);
  };

  const openNotification = (item) => {
    setPanelOpen(false);
    navTo(item.target || 'department');
  };

  const items = [
    {
      icon: '▣',
      title: t.nowAt,
      value: routeName(route, language),
      target: safeCurrentRoute(route),
      hint: t.openCurrent,
    },
    {
      icon: '◔',
      title: clock.time,
      value: clock.day,
      target: currentUser ? 'department' : 'login',
      hint: t.openSchedule,
    },
    {
      icon: '◉',
      title: userLabel(currentUser, language),
      value: currentUser ? `Vai trò: ${currentUser.role || 'user'}` : t.guest,
      target: currentUser ? (isAdmin ? 'admin' : 'settings') : 'login',
      hint: t.openAccount,
    },
    {
      icon: hasApiKey ? '✓' : '△',
      title: hasApiKey ? t.aiReady : t.aiMissing,
      value: hasApiKey ? 'openrouter • gpt-4o-mini' : 'Bấm để thêm key',
      target: currentUser ? 'settings' : 'login',
      hint: t.openAi,
    },
    {
      icon: '⌂',
      title: t.dept,
      value: departmentSchedule
        ? `${t.deptSchedulePrefix}: ${departmentSchedule.title}${departmentSchedule.meta ? ` · ${departmentSchedule.meta}` : ''}`
        : t.deptScheduleEmpty,
      target: currentUser ? 'department' : 'login',
      hint: t.openDept,
    },
  ];

  return (
    <div className="bes-status-shell" aria-label="Status menu bar">
      <div className="bes-status-bar">
        {items.map((item, idx) => (
          <button
            key={`${item.title}-${idx}`}
            type="button"
            className="bes-status-chip bes-status-action"
            onClick={() => navTo(item.target)}
            title={item.hint}
            aria-label={`${item.hint}: ${item.title} ${item.value}`}
          >
            <span className="bes-status-icon" aria-hidden="true">{item.icon}</span>
            <span className="bes-status-copy">
              <strong>{item.title}</strong>
              <small>{item.value}</small>
            </span>
          </button>
        ))}
        <button
          type="button"
          className={`bes-status-chip bes-status-action bes-notice-toggle ${panelOpen ? 'active' : ''}`}
          onClick={() => setPanelOpen((value) => !value)}
          title={t.openNotice}
          aria-label={`${t.openNotice}: ${noticeLabel}`}
          aria-expanded={panelOpen}
        >
          <span className="bes-status-icon bes-notice-icon" aria-hidden="true">🔔</span>
          <span className="bes-status-copy">
            <strong>{t.notice}</strong>
            <small>{noticeLabel}</small>
          </span>
        </button>
      </div>

      {panelOpen ? (
        <div className="ios-notification-layer" onMouseDown={(event) => event.target === event.currentTarget && setPanelOpen(false)}>
          <aside className="ios-notification-panel" aria-label={t.panelTitle}>
            <header className="ios-notification-header">
              <div>
                <span className="ios-notification-eyebrow">Brian English Studio</span>
                <h2>{t.panelTitle}</h2>
                <p>{t.panelSubtitle}</p>
              </div>
              <button type="button" className="ios-notification-close" onClick={() => setPanelOpen(false)}>{t.close}</button>
            </header>

            <div className="ios-notification-scroll">
              {loading ? <div className="ios-notification-empty"><strong>{t.loading}</strong></div> : null}
              {!loading && !visibleNotifications.length ? (
                <div className="ios-notification-empty">
                  <span>✨</span>
                  <strong>{t.emptyTitle}</strong>
                  <small>{t.emptyText}</small>
                </div>
              ) : null}
              {!loading && visibleNotifications.map((item) => (
                <article
                  key={item.id}
                  className={`ios-notification-card tone-${item.tone}`}
                  onClick={() => openNotification(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      openNotification(item);
                    }
                  }}
                >
                  <span className="ios-notification-card-icon" aria-hidden="true">{item.icon}</span>
                  <div className="ios-notification-card-copy">
                    <div className="ios-notification-card-top">
                      <strong>{item.title}</strong>
                      <em>{item.sourceLabel}</em>
                    </div>
                    <p>{item.body}</p>
                    {item.meta ? <small>{item.meta}</small> : null}
                    <div className="ios-notification-card-actions">
                      <button type="button" onClick={(event) => { event.stopPropagation(); openNotification(item); }}>{t.open}</button>
                      <button type="button" className="delete" onClick={(event) => dismissNotification(event, item.id)}>{t.delete}</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <footer className="ios-notification-footer">
              <span>{visibleNotifications.length} {t.newNotice}</span>
              <button type="button" onClick={clearAllNotifications} disabled={!visibleNotifications.length}>{t.clearAll}</button>
            </footer>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
