import React, { useMemo } from 'react';
import { getFirstAllowedRoute, hasRouteAccess } from '../utils/permissions.js';

const labels = {
  vi: {
    home: 'Trang chủ',
    apps: 'Ứng dụng',
    games: 'Trò chơi',
    department: 'Tổ chuyên môn',
    library: 'Thư viện',
    admin: 'Quản trị',
    login: 'Đăng nhập',
    register: 'Đăng kí',
    subtitle: 'AI Teaching Studio',
    logout: 'Thoát',
    account: 'Tài khoản',
    guest: 'Khách',
  },
  en: {
    home: 'Home',
    apps: 'Apps',
    games: 'Games',
    department: 'Department',
    library: 'Library',
    admin: 'Admin',
    login: 'Sign in',
    register: 'Register',
    subtitle: 'AI Teaching Studio',
    logout: 'Logout',
    account: 'Account',
    guest: 'Guest',
  },
};

const navIcons = {
  home: '⌂',
  apps: '▦',
  games: '◆',
  department: '◎',
  library: '▤',
  admin: '⚙',
  login: '↪',
  register: '+',
};

function navTo(path) {
  window.location.hash = `#/${path}`;
}

function getShortName(name) {
  if (!name) return 'Teacher';
  const parts = name.trim().split(/\s+/);
  return parts.length === 1 ? parts[0] : parts[parts.length - 1];
}

function getInitial(name) {
  if (!name) return 'A';
  return name.trim().charAt(0).toUpperCase();
}

export default function Navbar({ route, language, setLanguage, theme, setTheme, hasApiKey, currentUser, onLogout }) {
  const t = labels[language] || labels.vi;
  const baseItems = [
    ['home', t.home],
    ['apps', t.apps],
    ['games', t.games],
    ['department', t.department],
    ['library', t.library],
  ];
  const navItems = currentUser
    ? (currentUser.role === 'admin' ? [...baseItems, ['admin', t.admin]] : baseItems)
    : [['home', t.home], ['login', t.login], ['register', t.register]];

  const accountLabel = useMemo(() => getShortName(currentUser?.name || currentUser?.email || t.account), [currentUser, t.account]);
  const avatar = useMemo(() => getInitial(currentUser?.name || currentUser?.email || t.account), [currentUser, t.account]);
  const accountRoute = currentUser ? getFirstAllowedRoute(currentUser) : 'login';

  return (
    <header className="topbar metro-topbar bes-navbar" aria-label="Main navigation">
      <div className="nav-wrap bes-navbar-inner">
        <button className="brand bes-brand" onClick={() => navTo('home')} aria-label="Brian English Studio">
          <img className="brand-logo bes-brand-logo" src="/logo-brian-english.png" alt="Brian English logo" />
          <span className="bes-brand-text">
            <strong>Brian English</strong>
            <small>{t.subtitle}</small>
          </span>
        </button>

        <nav className="nav-links bes-nav-pills" aria-label="Primary navigation">
          {navItems.map(([key, label]) => (
            <button
              key={key}
              className={`bes-nav-pill ${route === key ? 'active' : ''}`}
              onClick={() => navTo(key)}
              aria-current={route === key ? 'page' : undefined}
              title={label}
            >
              <span className="bes-nav-pill-icon" aria-hidden="true">{navIcons[key] || '•'}</span>
              <span className="bes-nav-pill-label">{label}</span>
            </button>
          ))}
        </nav>

        <div className="nav-actions bes-nav-actions">
          <button className="bes-account-pill" onClick={() => navTo(accountRoute)} title={currentUser ? accountLabel : t.account}>
            <span className="bes-account-avatar" aria-hidden="true">{avatar}</span>
            <span className="bes-account-text">
              <strong>{currentUser ? accountLabel : t.account}</strong>
              <small>{currentUser ? currentUser.role : t.guest}</small>
            </span>
          </button>
          <button
            className={`bes-ai-pill ${hasApiKey ? 'ok' : ''}`}
            onClick={() => navTo(currentUser ? (hasRouteAccess(currentUser, 'settings') ? 'settings' : getFirstAllowedRoute(currentUser)) : 'login')}
            title={hasApiKey ? 'AI ON' : 'AI OFF'}
          >
            {hasApiKey ? 'AI ON' : 'AI OFF'}
          </button>
          <button className="bes-mini-pill" onClick={() => setLanguage(language === 'vi' ? 'en' : 'vi')} title="Change language">
            {language === 'vi' ? 'VI' : 'EN'}
          </button>
          <button className="bes-mini-pill" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title="Change theme">
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          {currentUser ? <button className="bes-logout-pill" onClick={onLogout}>{t.logout}</button> : null}
        </div>
      </div>
    </header>
  );
}
