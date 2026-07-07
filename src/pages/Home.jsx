import React from 'react';
import { APPS, GAME_APPS, SPECIAL_TOOLS } from '../data/apps.js';
import SectionHeader from '../components/SectionHeader.jsx';
import { getFirstAllowedRoute, hasRouteAccess } from '../utils/permissions.js';

function getItemTarget(item) {
  if (!item) return '#/apps';
  if (item.route) return `#/${item.route}`;
  return `#/tool/${item.slug}`;
}

function HomeShowcaseCard({ item, language, tone = 'blue' }) {
  const title = language === 'vi' ? item.titleVi || item.title : item.title;
  const desc = language === 'vi' ? item.descVi || item.desc : item.desc;
  return (
    <button className={`showcase-card tone-${tone}`} onClick={() => (window.location.hash = getItemTarget(item))}>
      <span className={`showcase-icon tone-${tone}`} aria-hidden="true">{item.icon}</span>
      <div className="showcase-copy">
        <strong>{title}</strong>
        <small>{desc}</small>
      </div>
    </button>
  );
}

export default function Home({ language, hasApiKey, currentUser }) {
  const allFeatured = [...APPS, ...GAME_APPS, ...SPECIAL_TOOLS].filter((item) => item.featured);
  const featured = allFeatured.slice(0, 4);
  const startRoute = currentUser ? getFirstAllowedRoute(currentUser) : 'apps';
  const libraryRoute = currentUser && hasRouteAccess(currentUser, 'library') ? 'library' : startRoute;

  const labels = {
    title: language === 'vi' ? 'Dạy học • AI • Tổ chuyên môn' : 'Teaching • AI • Department',
    sub: language === 'vi'
      ? 'Không gian dạy học AI trực quan, gọn gàng và chuyên nghiệp.'
      : 'A clean, visual and professional AI teaching workspace.',
    start: language === 'vi' ? 'Bắt đầu làm việc' : 'Start working',
    library: language === 'vi' ? 'Mở thư viện' : 'Open library',
    featuredEyebrow: language === 'vi' ? 'Nổi bật' : 'Featured',
    featuredTitle: language === 'vi' ? 'Ứng dụng nên dùng trước' : 'Best places to start',
    featuredText: language === 'vi'
      ? 'Các ứng dụng chính được ưu tiên hiển thị lớn, rõ ràng và dễ mở nhanh.'
      : 'Core apps are shown as large quick-launch tiles.',
    todayBoard: language === 'vi' ? 'Bảng điều khiển hôm nay' : 'Today dashboard',
    dept: language === 'vi' ? 'Duyệt hồ sơ tổ viên' : 'Review teacher submissions',
    ai: language === 'vi' ? 'AI tạo nội dung' : 'AI content',
    schedule: language === 'vi' ? 'Lịch làm việc' : 'Work schedule',
    appAreas: language === 'vi' ? 'khu vực ứng dụng' : 'app areas',
    gameAreas: language === 'vi' ? 'khu vực game' : 'game areas',
    tools: language === 'vi' ? 'khu vực công cụ' : 'tool areas',
  };

  const primaryApp = APPS[0];
  const secondaryApp = APPS.find((item) => item.slug === 'activity-studio') || APPS[1];
  const thirdApp = APPS.find((item) => item.slug === 'exam-studio') || APPS[2];
  const gameApp = GAME_APPS[0];

  return (
    <div className="page home-page">
      <section className="home-stage home-hero-169 panel">
        <div className="home-hero-left">
          <div className="home-brand-panel">
            <div className="home-brand-logo-wrap">
              <img src="/logo-brian-english.png" alt="Brian English logo" className="home-brand-logo" />
            </div>
            <div className="home-brand-copy">
              <span className="home-brand-eyebrow">Brian English Studio</span>
              <h1>{labels.title}</h1>
            </div>
          </div>

          <p className="home-hero-sub">{labels.sub}</p>

          <div className="home-hero-actions">
            <button className="primary" onClick={() => (window.location.hash = `#/${startRoute}`)}>{labels.start}</button>
            <button className="secondary" onClick={() => (window.location.hash = `#/${libraryRoute}`)}>{labels.library}</button>
          </div>

          <div className="home-hero-chips">
            <span>{APPS.length} {labels.appAreas}</span>
            <span>{GAME_APPS.length} {labels.gameAreas}</span>
            <span>{SPECIAL_TOOLS.length} {labels.tools}</span>
            <span className={hasApiKey ? 'good' : 'warn'}>{hasApiKey ? 'ON AI' : 'OFF AI'}</span>
          </div>
        </div>

        <div className="home-hero-right">
          <div className="home-dashboard-card">
            <div className="dashboard-dots"><span /><span /><span /></div>
            <strong>{labels.todayBoard}</strong>
            <div className="dashboard-track primary-track">
              <span>{labels.dept}</span>
              <b>12</b>
            </div>
            <div className="dashboard-track"><span>{labels.ai}</span><b>AI</b></div>
            <div className="dashboard-track"><span>{labels.schedule}</span><b>07</b></div>
          </div>

          <button className="home-floating-app app-a" onClick={() => (window.location.hash = getItemTarget(thirdApp))}>
            <span className="floating-icon tone-purple">{thirdApp?.icon || 'EX'}</span>
            <strong>{language === 'vi' ? thirdApp?.titleVi || thirdApp?.title : thirdApp?.title}</strong>
            <small>{language === 'vi' ? thirdApp?.groupVi || thirdApp?.group : thirdApp?.group}</small>
          </button>

          <button className="home-floating-app app-b" onClick={() => (window.location.hash = getItemTarget(primaryApp))}>
            <span className="floating-icon tone-orange">{primaryApp?.icon || 'DP'}</span>
            <strong>{language === 'vi' ? primaryApp?.titleVi || primaryApp?.title : primaryApp?.title}</strong>
            <small>{language === 'vi' ? primaryApp?.groupVi || primaryApp?.group : primaryApp?.group}</small>
          </button>

          <button className="home-floating-app app-c" onClick={() => (window.location.hash = getItemTarget(gameApp))}>
            <span className="floating-icon tone-teal">{gameApp?.icon || 'GH'}</span>
            <strong>{language === 'vi' ? gameApp?.titleVi || gameApp?.title : gameApp?.title}</strong>
            <small>{language === 'vi' ? gameApp?.groupVi || gameApp?.group : gameApp?.group}</small>
          </button>

          <span className="hero-orb orb-blue" aria-hidden="true" />
          <span className="hero-orb orb-teal" aria-hidden="true" />
          <span className="hero-orb orb-orange" aria-hidden="true" />
        </div>
      </section>

      <section className="home-featured-section">
        <SectionHeader
          eyebrow={labels.featuredEyebrow}
          title={labels.featuredTitle}
          text={labels.featuredText}
        />
        <div className="showcase-grid">
          <HomeShowcaseCard item={primaryApp} language={language} tone="blue" />
          <HomeShowcaseCard item={secondaryApp} language={language} tone="purple" />
          <HomeShowcaseCard item={thirdApp} language={language} tone="orange" />
          <HomeShowcaseCard item={gameApp} language={language} tone="teal" />
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow={language === 'vi' ? 'Khám phá thêm' : 'Explore more'}
          title={language === 'vi' ? 'Mở nhanh các ứng dụng còn lại' : 'Quick access to more apps'}
          text={language === 'vi' ? 'Danh sách bên dưới được chuẩn hóa lại để hiển thị rõ tên ứng dụng, mô tả gọn và bố cục đều hơn.' : 'The grid below uses a cleaner layout with larger titles and shorter descriptions.'}
        />
        <div className="card-grid">
          {allFeatured.slice(0, 8).map((item) => (
            <HomeShowcaseCard key={item.slug} item={item} language={language} tone={item.tone || 'blue'} />
          ))}
        </div>
      </section>
    </div>
  );
}
