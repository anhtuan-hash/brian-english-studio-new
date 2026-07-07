import React, { useMemo, useState } from 'react';
import ApiNotice from '../components/ApiNotice.jsx';
import PermissionRequestButton from '../components/PermissionRequestButton.jsx';
import { getRoutePermissionId, getToolPermissionId, hasRouteAccess, hasToolAccess } from '../utils/permissions.js';

const APP_ORDER = [
  'activity-studio',
  'exam-studio',
  'word2graph',
  'reading-studio',
  'speaking-studio',
  'lesson-plan-ai',
  'student-practice',
  'textcare',
  'department-workspace',
  'library-hub',
  'practice-hub',
  'games-hub',
  'admin-hub',
];

const ROUTE_APPS = [
  {
    slug: 'library-hub',
    route: 'library',
    icon: 'TV',
    tone: 'purple',
    group: 'Content',
    groupVi: 'Lưu trữ',
    title: 'Library',
    titleVi: 'Thư viện',
    desc: 'Manage saved activities, prompts, outputs and local teaching content.',
    descVi: 'Quản lý hoạt động, prompt, output và nguồn học liệu đã lưu.',
    status: 'Lưu nhanh',
  },
  {
    slug: 'practice-hub',
    route: 'practice',
    icon: 'LT',
    tone: 'pink',
    group: 'Practice',
    groupVi: 'Luyện tập',
    title: 'Practice',
    titleVi: 'Luyện tập',
    desc: 'Scored practice sessions with progress tracking for learners.',
    descVi: 'Bài luyện tập có chấm điểm, bám sát nội dung và thống kê kết quả.',
    status: 'Chấm điểm',
  },
  {
    slug: 'games-hub',
    route: 'games',
    icon: 'GH',
    tone: 'teal',
    group: 'Classroom',
    groupVi: 'Trò chơi',
    title: 'Games',
    titleVi: 'Trò chơi',
    desc: 'Open classroom games and interactive learning launchers.',
    descVi: 'Mở nhanh trò chơi lớp học và các launcher tương tác.',
    status: 'Game hub',
  },
  {
    slug: 'admin-hub',
    route: 'admin',
    icon: 'QT',
    tone: 'red',
    group: 'System',
    groupVi: 'Hệ thống',
    title: 'Admin',
    titleVi: 'Quản trị',
    desc: 'Manage users, permissions, system configuration and activity logs.',
    descVi: 'Quản lý người dùng, phân quyền, cấu hình hệ thống và nhật ký hoạt động.',
    status: 'Admin',
    adminOnly: true,
  },
];

function getTitle(item, language) {
  return language === 'vi' ? item.titleVi || item.title : item.title;
}

function getDesc(item, language) {
  return language === 'vi' ? item.descVi || item.desc : item.desc;
}

function getGroup(item, language) {
  return language === 'vi' ? item.groupVi || item.group : item.group;
}

function normalizeText(item) {
  return [item.title, item.titleVi, item.desc, item.descVi, item.group, item.groupVi, item.status]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function getPermissionId(item) {
  if (!item.route) return getToolPermissionId(item.slug);
  if (item.route === 'department' && item.slug) return getToolPermissionId(item.slug);
  return getRoutePermissionId(item.route) || '';
}

function isLocked(item, currentUser) {
  if (!currentUser || currentUser.role === 'admin') return false;
  if (item.adminOnly) return true;
  if (item.route) return !hasRouteAccess(currentUser, item.route, item);
  return !hasToolAccess(currentUser, item.slug);
}


const HERO_SPOTLIGHTS = [
  {
    slug: 'exam-studio',
    icon: '✦',
    title: 'Exam Studio',
    descVi: 'Quiz, word form, cloze và Google Form.',
    desc: 'Quiz, word form, cloze and Google Form.',
    tone: 'violet',
  },
  {
    slug: 'activity-studio',
    icon: '✣',
    title: 'Activity Studio',
    descVi: 'Tạo hoạt động tương tác và dạy trực tiếp.',
    desc: 'Create interactive activities and teach live.',
    tone: 'mint',
  },
];

const HERO_QUICK_ITEMS = [
  {
    slug: 'exam-studio',
    icon: '✦',
    title: 'Exam Studio',
    descVi: 'Quiz, word form, cloze và Google Form.',
    desc: 'Quiz, word form, cloze and Google Form.',
    tone: 'violet',
  },
  {
    slug: 'word2graph',
    icon: '✣',
    title: 'WordGraph Studio',
    descVi: 'Sơ đồ từ vựng, collocation và outline AI.',
    desc: 'Vocabulary maps, collocations and AI outlines.',
    tone: 'mint',
  },
  {
    slug: 'textcare',
    icon: '✓',
    title: 'TextCare',
    descVi: 'Chuẩn hóa văn bản và preview A4.',
    desc: 'Normalize documents and preview in A4.',
    tone: 'peach',
  },
];

function findLaunchItem(launchItems, slug) {
  return launchItems.find((item) => item.slug === slug);
}

function openLaunchItem(item) {
  if (!item) return;
  window.location.hash = item.route ? `#/${item.route}` : `#/tool/${item.slug}`;
}

function AppsHeroIllustration() {
  return (
    <div className="apps-hero-illustration" aria-hidden="true">
      <span className="apps-hero-orbit one" />
      <span className="apps-hero-orbit two" />
      <span className="apps-hero-cube cube-a" />
      <span className="apps-hero-cube cube-b" />
      <span className="apps-hero-cube cube-c" />
      <span className="apps-hero-cube cube-d" />

      <div className="apps-iso-center">
        <span className="apps-iso-window-dot" />
        <img src="/logo-brian-english.png" alt="" />
        <div className="apps-iso-dashboard-lines">
          <i />
          <i />
          <i />
        </div>
        <div className="apps-iso-chart">
          <b />
          <b />
          <b />
        </div>
      </div>

      <div className="apps-iso-card quiz-card">
        <strong>Quiz</strong>
        <div className="apps-choice-grid"><span>A</span><span>B</span><span>C</span><span>D</span></div>
        <small>Câu hỏi trắc nghiệm</small>
      </div>

      <div className="apps-iso-card cloze-card">
        <strong>Cloze</strong>
        <p>He goes to <em /> school every day.</p>
        <small>Điền khuyết</small>
      </div>

      <div className="apps-iso-card word-card">
        <strong>Word Form</strong>
        <p>education → <b>educational</b></p>
        <small>Từ dạng đúng</small>
      </div>

      <div className="apps-iso-card activity-card">
        <strong>Activity</strong>
        <div className="apps-avatar-row"><span /><span /><span /></div>
        <small>Hoạt động tương tác</small>
      </div>

      <div className="apps-iso-card ai-card">
        <strong>AI Support</strong>
        <div className="apps-ai-bot"><span>AI</span><i /></div>
        <small>Trợ lý AI</small>
      </div>

      <div className="apps-iso-card text-card">
        <strong>Text Tools</strong>
        <div className="apps-text-lines"><span>T</span><i /><i /></div>
        <small>Công cụ văn bản</small>
      </div>

      <div className="apps-iso-card resource-card">
        <strong>Teaching Resources</strong>
        <div className="apps-folder-icon"><i /></div>
        <small>Học liệu & tài nguyên</small>
      </div>
    </div>
  );
}

function AppsSpotlightCard({ item, language, launchItems }) {
  const target = findLaunchItem(launchItems, item.slug);
  return (
    <button type="button" className={`apps-spotlight-card tone-${item.tone}`} onClick={() => openLaunchItem(target)}>
      <span className="apps-soft-icon">{item.icon}</span>
      <strong>{item.title}</strong>
      <small>{language === 'vi' ? item.descVi : item.desc}</small>
    </button>
  );
}

function AppsQuickRow({ item, language, launchItems }) {
  const target = findLaunchItem(launchItems, item.slug);
  return (
    <button type="button" className={`apps-quick-row tone-${item.tone}`} onClick={() => openLaunchItem(target)}>
      <span className="apps-soft-icon">{item.icon}</span>
      <span>
        <strong>{item.title}</strong>
        <small>{language === 'vi' ? item.descVi : item.desc}</small>
      </span>
    </button>
  );
}

function AppsShowcaseHero({ language, launchItems, filtered, hasApiKey }) {
  return (
    <section className="apps-showcase-hero" aria-label={language === 'vi' ? 'Hero ứng dụng' : 'Apps hero'}>
      <div className="apps-hero-main-card">
        <div className="apps-hero-copy-v58">
          <div className="apps-mini-brand">
            <img src="/logo-brian-english.png" alt="Brian English logo" />
            <span>Brian English Studio</span>
          </div>
          <h1>{language === 'vi' ? 'Truy cập nhanh các ứng dụng dạy học' : 'Quick access to teaching apps'}</h1>
          <p>
            {language === 'vi'
              ? 'Bộ ứng dụng tích hợp AI hỗ trợ soạn giảng, kiểm tra, đánh giá, quản trị học liệu và điều hành chuyên môn.'
              : 'A unified suite of AI-powered teaching apps for content creation, assessment, resources and department work.'}
          </p>
          <div className="apps-hero-buttons">
            <button type="button" className="primary" onClick={() => document.getElementById('apps-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              {language === 'vi' ? 'Mở ứng dụng' : 'Open apps'}
            </button>
            <button type="button" className="secondary" onClick={() => document.querySelector('.android-search input')?.focus()}>
              {language === 'vi' ? 'Khám phá thêm' : 'Explore more'}
            </button>
          </div>
          <div className="apps-hero-stats-v58">
            <span><b>{launchItems.length}</b><small>{language === 'vi' ? 'Ứng dụng phổ biến' : 'popular apps'}</small></span>
            <span><b>{filtered.length}</b><small>{language === 'vi' ? 'Kết quả tìm thấy' : 'results found'}</small></span>
            <span><b>{hasApiKey ? 'ON' : 'OFF'}</b><small>{language === 'vi' ? 'AI hỗ trợ' : 'AI support'}</small></span>
          </div>
        </div>
        <AppsHeroIllustration />
      </div>

      <aside className="apps-hero-side-panel">
        <div className="apps-spotlight-grid">
          {HERO_SPOTLIGHTS.map((item) => (
            <AppsSpotlightCard key={item.slug} item={item} language={language} launchItems={launchItems} />
          ))}
        </div>
        <div className="apps-quick-panel">
          <h2>{language === 'vi' ? 'Truy cập nhanh các ứng dụng dạy học' : 'Quick access'}</h2>
          {HERO_QUICK_ITEMS.map((item) => (
            <AppsQuickRow key={item.slug} item={item} language={language} launchItems={launchItems} />
          ))}
        </div>
      </aside>
    </section>
  );
}

function PopularAppTile({ item, language, currentUser, index }) {
  const locked = isLocked(item, currentUser);
  const colorClass = `launcher-color-${(index % 8) + 1}`;
  return (
    <button
      type="button"
      className={`apps-popular-tile ${colorClass} ${locked ? 'is-locked' : ''}`}
      onClick={() => {
        if (!locked) openLaunchItem(item);
      }}
    >
      <span>{item.icon}</span>
      <strong>{getTitle(item, language)}</strong>
    </button>
  );
}

function LauncherCard({ item, language, currentUser, index }) {
  const title = getTitle(item, language);
  const desc = getDesc(item, language);
  const group = getGroup(item, language);
  const target = item.route ? `#/${item.route}` : `#/tool/${item.slug}`;
  const locked = isLocked(item, currentUser);
  const permissionId = getPermissionId(item);
  const colorClass = `launcher-color-${(index % 8) + 1}`;

  return (
    <article className={`android-app-card ${colorClass} ${item.featured ? 'is-featured' : ''} ${locked ? 'is-locked' : ''}`}>
      {locked ? <span className="android-lock-pill">{language === 'vi' ? 'Cần quyền' : 'Locked'}</span> : null}
      <button
        type="button"
        className="android-app-main"
        onClick={() => {
          if (!locked) window.location.hash = target;
        }}
        aria-label={`${language === 'vi' ? 'Mở' : 'Open'} ${title}`}
      >
        <span className="android-app-icon" aria-hidden="true">{item.icon}</span>
        <span className="android-app-copy">
          <strong>{title}</strong>
          <small>{group}</small>
        </span>
      </button>
      <p>{desc}</p>
      <div className="android-app-foot">
        <span>{item.api ? (language === 'vi' ? 'AI hỗ trợ' : 'AI powered') : item.status}</span>
        {locked ? (
          permissionId ? <PermissionRequestButton currentUser={currentUser} permissionId={permissionId} item={item} language={language} className="android-request-btn" /> : null
        ) : (
          <button type="button" onClick={() => (window.location.hash = target)}>
            {language === 'vi' ? 'Mở ứng dụng' : 'Open app'} <b>→</b>
          </button>
        )}
      </div>
    </article>
  );
}

export default function WebApps({ apps, language, hasApiKey, currentUser }) {
  const [query, setQuery] = useState('');

  const launchItems = useMemo(() => {
    const routeApps = ROUTE_APPS.filter((item) => !item.adminOnly || currentUser?.role === 'admin');
    const merged = [...apps, ...routeApps];
    const seen = new Set();
    return merged
      .filter((item) => {
        const key = item.route ? `${item.route}:${item.slug}` : item.slug;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => {
        const ai = APP_ORDER.indexOf(a.slug);
        const bi = APP_ORDER.indexOf(b.slug);
        return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
      });
  }, [apps, currentUser?.role]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return launchItems;
    return launchItems.filter((item) => normalizeText(item).includes(q));
  }, [launchItems, query]);

  return (
    <div className="page android-app-page apps-page-v58">
      <AppsShowcaseHero language={language} launchItems={launchItems} filtered={filtered} hasApiKey={hasApiKey} />

      <div className="apps-popular-strip">
        <div className="apps-popular-head">
          <strong>{language === 'vi' ? 'Ứng dụng phổ biến' : 'Popular apps'}</strong>
          <span>›</span>
        </div>
        <div className="apps-popular-list">
          {launchItems.slice(0, 8).map((item, index) => (
            <PopularAppTile key={`${item.route || 'tool'}-${item.slug}-popular`} item={item} language={language} currentUser={currentUser} index={index} />
          ))}
        </div>
        <div className="android-app-actions">
        <label className="android-search">
          <span>⌕</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={language === 'vi' ? 'Tìm ứng dụng...' : 'Search apps...'}
          />
        </label>
        <span className="android-view-chip">▦ {language === 'vi' ? 'Lưới' : 'Grid'}</span>
        </div>
      </div>

      <div className="android-api-strip">
        <ApiNotice language={language} hasApiKey={hasApiKey} />
      </div>

      <div className="android-grid-meta">
        <strong>{filtered.length}</strong>
        <span>{language === 'vi' ? 'ứng dụng sẵn sàng' : 'apps ready'}</span>
      </div>

      {filtered.length ? (
        <section id="apps-grid" className="android-app-grid" aria-label={language === 'vi' ? 'Lưới ứng dụng' : 'App grid'}>
          {filtered.map((item, index) => (
            <LauncherCard key={`${item.route || 'tool'}-${item.slug}`} item={item} language={language} currentUser={currentUser} index={index} />
          ))}
        </section>
      ) : (
        <section className="android-empty-state">
          <h2>{language === 'vi' ? 'Không tìm thấy ứng dụng' : 'No apps found'}</h2>
          <p>{language === 'vi' ? 'Thử nhập tên khác hoặc xoá bộ lọc tìm kiếm.' : 'Try another keyword or clear the search field.'}</p>
        </section>
      )}
    </div>
  );
}
