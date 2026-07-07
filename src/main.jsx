import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { APPS, GAME_APPS, SPECIAL_TOOLS, RESOURCE_ITEMS } from './data/apps.js';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import GlobalMusicPlayer from './components/GlobalMusicPlayer.jsx';
import Win8Loader from './components/Win8Loader.jsx';
import BubbleLayer from './components/BubbleLayer.jsx';
import StatusMenuBar from './components/StatusMenuBar.jsx';
import WindowsPhoneIndicator from './components/WindowsPhoneIndicator.jsx';
import WP8TileTransition from './components/WP8TileTransition.jsx';
import Home from './pages/Home.jsx';
import WebApps from './pages/WebApps.jsx';
import Games from './pages/Games.jsx';
import SpecialTools from './pages/SpecialTools.jsx';
import Resources from './pages/Resources.jsx';
import Contact from './pages/Contact.jsx';
import ToolPage from './pages/ToolPage.jsx';
import Settings from './pages/Settings.jsx';
import Library from './pages/Library.jsx';
import StudentPractice from './pages/StudentPractice.jsx';
import QAHealthCheck from './pages/QAHealthCheck.jsx';
import AuthPage from './pages/AuthPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import SupabaseSetup from './pages/SupabaseSetup.jsx';
import DepartmentWorkspace from './pages/DepartmentWorkspace.jsx';
import PermissionRequestButton from './components/PermissionRequestButton.jsx';
import { initializeAuthSession, logoutUser, subscribeToAuthChanges } from './utils/auth.js';
import { getActiveAiConfig, getAiConfigs, getAiProvider, getProviderSummary, setAiStorageUser } from './utils/aiProviders.js';
import { getFirstAllowedRoute, getRoutePermissionId, getPermissionItem, hasRouteAccess } from './utils/permissions.js';
import { installStoredPersonalFont, waitForPersonalFontLoad } from './utils/personalFont.js';

installStoredPersonalFont();
waitForPersonalFontLoad();

const ROUTES = ['home', 'apps', 'games', 'tools', 'department', 'resources', 'library', 'practice', 'qa', 'contact', 'settings', 'login', 'register', 'admin', 'setup'];
const PUBLIC_ROUTES = new Set(['home', 'resources', 'contact', 'login', 'register', 'setup']);

function getInitialRoute() {
  const href = window.location.href || '';
  const cleanHash = window.location.hash.replace('#/', '').replace('#', '').trim();
  if (href.includes('type=recovery') || href.includes('recovery=1')) return 'login';
  const routeOnly = cleanHash.split('?')[0].split('&')[0];
  return routeOnly || 'home';
}

function App() {
  const [route, setRoute] = useState(getInitialRoute);
  const [language, setLanguage] = useState(() => localStorage.getItem('bet-language') || 'vi');
  const [theme, setTheme] = useState(() => localStorage.getItem('bet-theme') || 'light');
  const [apiKey, setApiKey] = useState(() => getActiveAiConfig().apiKey || '');
  const [aiModel, setAiModel] = useState(() => getActiveAiConfig().model || 'gemini-flash-latest');
  const [aiProvider, setAiProviderState] = useState(() => getAiProvider());
  const [providerConfigs, setProviderConfigs] = useState(() => getAiConfigs());
  const [currentUser, setCurrentUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingState, setLoadingState] = useState({ active: true, label: 'Starting...' });

  useEffect(() => {
    let alive = true;
    const onHashChange = () => setRoute(getInitialRoute());
    window.addEventListener('hashchange', onHashChange);

    initializeAuthSession().then((user) => {
      if (!alive) return;
      setCurrentUser(user);
      setAuthReady(true);
    });

    const unsubscribe = subscribeToAuthChanges((user) => {
      if (!alive) return;
      setCurrentUser(user);
      setAuthReady(true);
    });

    return () => {
      alive = false;
      window.removeEventListener('hashchange', onHashChange);
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    const onAiSettings = () => {
      const active = getActiveAiConfig();
      setAiProviderState(getAiProvider());
      setProviderConfigs(getAiConfigs());
      setApiKey(active.apiKey || '');
      setAiModel(active.model || active.providerInfo?.defaultModel || 'gemini-flash-latest');
    };
    window.addEventListener('bes-ai-settings-updated', onAiSettings);
    return () => window.removeEventListener('bes-ai-settings-updated', onAiSettings);
  }, []);

  useEffect(() => {
    setAiStorageUser(currentUser);
    const active = getActiveAiConfig();
    setAiProviderState(getAiProvider());
    setProviderConfigs(getAiConfigs());
    setApiKey(active.apiKey || '');
    setAiModel(active.model || active.providerInfo?.defaultModel || 'gemini-flash-latest');
  }, [currentUser?.id, currentUser?.email]);

  useEffect(() => {
    document.title = 'Brian English Studio V1.0';
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('bet-theme', theme);
  }, [theme]);
  useEffect(() => { localStorage.setItem('bet-language', language); }, [language]);

  useEffect(() => {
    setLoadingState({ active: true, label: language === 'vi' ? 'Đang tải giao diện...' : 'Loading interface...' });
    const t = setTimeout(() => setLoadingState((s) => ({ ...s, active: false })), 650);
    return () => clearTimeout(t);
  }, [route, language]);

  const allTools = useMemo(() => [...APPS, ...GAME_APPS, ...SPECIAL_TOOLS], []);
  const toolSlug = route.startsWith('tool/') ? route.replace('tool/', '') : '';
  const selectedTool = allTools.find((item) => item.slug === toolSlug);
  const currentRoute = ROUTES.includes(route) ? route : selectedTool ? 'tool' : 'home';
  const accessibleApps = APPS;
  const accessibleGames = GAME_APPS;
  const accessibleTools = SPECIAL_TOOLS;

  const requiresAuth = currentRoute === 'tool' || !PUBLIC_ROUTES.has(currentRoute);
  const canAccessRoute = !requiresAuth || hasRouteAccess(currentUser, currentRoute, selectedTool);
  useEffect(() => {
    if (authReady && requiresAuth && !currentUser) {
      window.location.hash = '#/login';
    }
  }, [authReady, requiresAuth, currentUser]);

  useEffect(() => {
    if (authReady && currentUser && ['login', 'register'].includes(currentRoute)) {
      window.location.hash = `#/${getFirstAllowedRoute(currentUser)}`;
    }
  }, [authReady, currentUser, currentRoute]);

  const setGlobalLoading = (active, label = '') => setLoadingState({ active, label: label || (language === 'vi' ? 'Đang tải...' : 'Loading...') });

  const context = {
    language,
    setLanguage,
    theme,
    setTheme,
    apiKey,
    setApiKey,
    aiModel,
    setAiModel,
    aiProvider,
    setAiProviderState,
    providerConfigs,
    setProviderConfigs,
    aiSummary: getProviderSummary(),
    hasApiKey: getProviderSummary().hasKey || apiKey.trim().length > 8,
    currentUser,
    authReady,
    setCurrentUser,
    setGlobalLoading,
  };

  return (
    <div className="app-shell metro-shell material-shell">
      <BubbleLayer />
      <div className="bes-top-chrome">
        <StatusMenuBar route={currentRoute} {...context} />
        <Navbar route={currentRoute} onLogout={async () => { await logoutUser(); setCurrentUser(null); window.location.hash = '#/login'; }} {...context} />
      </div>
      <Win8Loader active={loadingState.active} label={loadingState.label} />
      <WindowsPhoneIndicator route={currentRoute} language={language} loading={loadingState.active} />
      <WP8TileTransition route={currentRoute} language={language} active={loadingState.active} />
      <main key={`${currentRoute}:${selectedTool?.slug || 'root'}`} className="wp8-page-stage wp8-door-page" data-route={currentRoute}>
        {currentRoute === 'home' && <Home {...context} />}
        {requiresAuth && currentUser && !canAccessRoute && <AccessDenied language={language} currentUser={currentUser} route={currentRoute} selectedTool={selectedTool} />}
        {canAccessRoute && currentRoute === 'apps' && currentUser && <WebApps apps={accessibleApps} {...context} />}
        {canAccessRoute && currentRoute === 'games' && currentUser && <Games games={accessibleGames} {...context} />}
        {canAccessRoute && currentRoute === 'tools' && currentUser && <SpecialTools tools={accessibleTools} {...context} />}
        {canAccessRoute && currentRoute === 'department' && currentUser && <DepartmentWorkspace {...context} />}
        {currentRoute === 'resources' && <Resources items={RESOURCE_ITEMS} {...context} />}
        {canAccessRoute && currentRoute === 'library' && currentUser && <Library {...context} />}
        {canAccessRoute && currentRoute === 'practice' && currentUser && <StudentPractice {...context} />}
        {canAccessRoute && currentRoute === 'qa' && currentUser && <QAHealthCheck {...context} />}
        {currentRoute === 'contact' && <Contact {...context} />}
        {canAccessRoute && currentRoute === 'settings' && currentUser && <Settings {...context} />}
        {currentRoute === 'login' && <AuthPage mode="login" onLogin={(u) => { setCurrentUser(u); window.location.hash = `#/${getFirstAllowedRoute(u)}`; }} {...context} />}
        {currentRoute === 'register' && <AuthPage mode="register" onLogin={(u) => { if (u) { setCurrentUser(u); window.location.hash = `#/${getFirstAllowedRoute(u)}`; } }} {...context} />}
        {canAccessRoute && currentRoute === 'admin' && currentUser && <AdminPage {...context} />}
        {currentRoute === 'setup' && <SupabaseSetup {...context} />}
        {canAccessRoute && currentRoute === 'tool' && currentUser && <ToolPage tool={selectedTool} {...context} />}
      </main>
      <GlobalMusicPlayer language={language} currentUser={currentUser} />
      <Footer language={language} currentUser={currentUser} />
    </div>
  );
}

function AccessDenied({ language, currentUser, route, selectedTool }) {
  const fallback = getFirstAllowedRoute(currentUser);
  const permissionId = route === 'tool' && selectedTool?.slug ? `tool:${selectedTool.slug}` : getRoutePermissionId(route);
  const requestItem = selectedTool || getPermissionItem(permissionId);
  return (
    <div className="page narrow">
      <section className="metro-panel empty-state">
        <h1>{language === 'vi' ? 'Chưa được cấp quyền' : 'Permission required'}</h1>
        <p>{language === 'vi' ? 'Tài khoản của bạn chưa được admin cấp quyền truy cập mục này.' : 'Your account has not been granted access to this area by an admin.'}</p>
        <div className="access-denied-actions">
          {permissionId ? (
            <PermissionRequestButton
              currentUser={currentUser}
              permissionId={permissionId}
              item={requestItem}
              language={language}
              className="secondary request-access-btn"
            />
          ) : null}
          <button className="primary" onClick={() => (window.location.hash = `#/${fallback}`)}>
            {language === 'vi' ? 'Về mục được cấp quyền' : 'Go to allowed area'}
          </button>
        </div>
      </section>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
