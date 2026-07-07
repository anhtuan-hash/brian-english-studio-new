import React, { useRef } from 'react';

export default function TextLabActivities({ language, currentUser }) {
  const frameWrapRef = useRef(null);

  const openFullscreen = async () => {
    const el = frameWrapRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await el.requestFullscreen();
    } catch {
      window.open('/textlab/index.html', '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="page textlab-page">
      <button className="back-btn" onClick={() => window.history.back()}>← {language === 'vi' ? 'Quay lại' : 'Back'}</button>

      <section className="tool-hero panel textlab-hero">
        <div>
          <span className="eyebrow">Activity Studio</span>
          <h1>🧪 Activity Studio</h1>
          <p>
            {language === 'vi'
              ? 'Xưởng tạo hoạt động tương tác từ văn bản: có AI, preview live, toàn màn hình và xuất HTML offline.'
              : 'A text-to-activity studio with built-in AI, live preview, fullscreen mode and offline HTML export.'}
          </p>
        </div>
        <div className="tool-state">
          <span>{language === 'vi' ? 'AI tạo nội dung' : 'AI generation'}</span>
          <span>{language === 'vi' ? '18 mẫu hoạt động' : '18 templates'}</span>
          <span>{language === 'vi' ? 'Offline HTML' : 'Offline HTML'}</span>
          <span>{currentUser ? currentUser.role : 'Teacher'}</span>
        </div>
      </section>

      <section className="panel textlab-shell">
        <div className="textlab-toolbar">
          <div>
            <strong>{language === 'vi' ? 'Activity Studio' : 'Activity Studio'}</strong>
            <span>{language === 'vi' ? 'Tạo bằng AI, xem thử, dạy trực tiếp hoặc tải gói offline.' : 'Generate with AI, preview, teach live, or download an offline package.'}</span>
          </div>
          <div className="preview-actions wrap-actions">
            <button className="primary" onClick={openFullscreen}>⛶ {language === 'vi' ? 'Toàn màn hình' : 'Fullscreen'}</button>
            <button className="secondary" onClick={() => window.open('/textlab/index.html', '_blank', 'noopener,noreferrer')}>↗ {language === 'vi' ? 'Mở riêng' : 'Open separately'}</button>
            <a className="secondary textlab-download-link" href="/downloads/brian-textlab-activities-v1.zip" download>
              ⬇ {language === 'vi' ? 'Tải gói offline' : 'Download offline'}
            </a>
          </div>
        </div>

        <div className="textlab-frame-wrap" ref={frameWrapRef}>
          <iframe
            title="Activity Studio"
            src="/textlab/index.html"
            className="textlab-frame"
            allow="fullscreen"
          />
        </div>
      </section>
    </div>
  );
}
