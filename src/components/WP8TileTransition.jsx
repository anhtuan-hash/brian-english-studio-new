import React from 'react';

const routeNames = {
  vi: {
    home: 'Trang chủ', apps: 'Ứng dụng', games: 'Trò chơi', tools: 'Công cụ', department: 'Tổ chuyên môn',
    resources: 'Tài nguyên', library: 'Thư viện', practice: 'Luyện tập', qa: 'Kiểm tra', contact: 'Liên hệ',
    settings: 'Cài đặt', login: 'Đăng nhập', register: 'Đăng kí', admin: 'Quản trị', setup: 'Supabase', tool: 'Công cụ',
  },
  en: {
    home: 'Home', apps: 'Apps', games: 'Games', tools: 'Tools', department: 'Department', resources: 'Resources',
    library: 'Library', practice: 'Practice', qa: 'QA', contact: 'Contact', settings: 'Settings', login: 'Sign in',
    register: 'Register', admin: 'Admin', setup: 'Supabase', tool: 'Tool',
  },
};

export default function WP8TileTransition({ route = 'home', language = 'vi', active = false }) {
  const t = routeNames[language] || routeNames.vi;
  const label = t[route] || route;
  return (
    <div className={`wp8-door-transition ${active ? 'is-active' : 'is-idle'}`} aria-hidden="true">
      <div className="wp8-door-stage">
        <div className="wp8-door-tile tile-a"><span>Brian</span></div>
        <div className="wp8-door-tile tile-b"><span>{label}</span></div>
        <div className="wp8-door-tile tile-c"><span>English</span></div>
        <div className="wp8-door-tile tile-d"><span>Studio</span></div>
      </div>
    </div>
  );
}
