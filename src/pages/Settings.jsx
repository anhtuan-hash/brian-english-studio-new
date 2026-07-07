import React, { useEffect, useMemo, useState } from 'react';
import SectionHeader from '../components/SectionHeader.jsx';
import { callAI } from '../utils/gemini.js';
import {
  PROVIDERS,
  getAiConfigs,
  getAiProvider,
  getAiSettingsScope,
  getFallbackEnabled,
  getProviderInfo,
  saveAiConfigs,
  setAiProvider,
  setFallbackEnabled,
} from '../utils/aiProviders.js';

function getEmptyLocal() {
  return {
    provider: getAiProvider(),
    configs: getAiConfigs(),
    fallbackEnabled: getFallbackEnabled(),
  };
}

export default function Settings({
  language,
  setLanguage,
  theme,
  setTheme,
  setApiKey,
  setAiModel,
  aiProvider,
  setAiProviderState,
  providerConfigs,
  setProviderConfigs,
  currentUser,
}) {
  const initial = getEmptyLocal();
  const [selectedProvider, setSelectedProvider] = useState(aiProvider || initial.provider);
  const [configs, setConfigs] = useState(providerConfigs || initial.configs);
  const [fallback, setFallback] = useState(initial.fallbackEnabled);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState('');
  const currentProvider = useMemo(() => getProviderInfo(selectedProvider), [selectedProvider]);
  const currentConfig = configs[selectedProvider] || {};
  const accountScope = getAiSettingsScope();

  useEffect(() => {
    const onUpdate = () => {
      setSelectedProvider(getAiProvider());
      setConfigs(getAiConfigs());
      setFallback(getFallbackEnabled());
    };
    window.addEventListener('bes-ai-settings-updated', onUpdate);
    return () => window.removeEventListener('bes-ai-settings-updated', onUpdate);
  }, []);

  const updateConfig = (patch) => {
    setConfigs((prev) => ({
      ...prev,
      [selectedProvider]: {
        ...(prev[selectedProvider] || {}),
        ...patch,
      },
    }));
  };

  const saveSettings = () => {
    const normalized = saveAiConfigs(configs);
    setAiProvider(selectedProvider);
    setFallbackEnabled(fallback);
    setProviderConfigs?.(normalized);
    setAiProviderState?.(selectedProvider);
    const active = normalized[selectedProvider] || {};
    setApiKey?.(active.apiKey || '');
    setAiModel?.(active.model || currentProvider.defaultModel);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const testProvider = async (providerId = selectedProvider) => {
    const providerInfo = getProviderInfo(providerId);
    const config = configs[providerId] || {};
    setTestResult('');
    setTesting(true);
    try {
      const text = await callAI({
        provider: providerId,
        apiKey: config.apiKey,
        model: config.model || providerInfo.defaultModel,
        baseUrl: config.baseUrl || providerInfo.baseUrl,
        prompt: 'Reply with exactly: Brian English Studio API OK',
        temperature: 0,
        fallback: false,
      });
      setTestResult(`✅ ${providerInfo.label}: ${text}`);
    } catch (err) {
      setTestResult(`⚠️ ${providerInfo.label}: ${err.message || String(err)}`);
    } finally {
      setTesting(false);
    }
  };

  const testWithFallback = async () => {
    setTestResult('');
    setTesting(true);
    try {
      const active = configs[selectedProvider] || {};
      const text = await callAI({
        provider: selectedProvider,
        apiKey: active.apiKey,
        model: active.model || currentProvider.defaultModel,
        baseUrl: active.baseUrl || currentProvider.baseUrl,
        prompt: 'Reply with exactly: Brian English Studio API OK',
        temperature: 0,
        fallback: true,
      });
      setTestResult(`✅ ${language === 'vi' ? 'Provider/fallback hoạt động' : 'Provider/fallback works'}: ${text}`);
    } catch (err) {
      setTestResult(`⚠️ ${err.message || String(err)}`);
    } finally {
      setTesting(false);
    }
  };


  return (
    <div className="page narrow settings-page-v14">
      <SectionHeader
        eyebrow="Settings"
        title={language === 'vi' ? 'Cài đặt AI' : 'AI settings'}
        text={language === 'vi'
          ? 'Chọn nhà cung cấp AI, lưu key và bật fallback khi cần.'
          : 'Choose an AI provider, save keys, and enable fallback when needed.'}
      />

      <section className="settings-grid">
        <article className="panel setting-card wide-setting elevated-setting ai-provider-hub">
          <div className="setting-title-row">
            <div>
              <h2>⚡ AI Provider Hub</h2>
              <p>
                {language === 'vi'
                  ? 'Chọn provider mặc định cho tài khoản đang đăng nhập. Có thể tự thử provider khác nếu bật fallback.'
                  : 'Choose the default provider for the signed-in account. Fallback can try another configured provider when needed.'}
              </p>
              <div className="account-key-note">
                <strong>{language === 'vi' ? 'Lưu theo tài khoản:' : 'Saved per account:'}</strong>{' '}
                <span>{currentUser?.email || accountScope}</span>
              </div>
            </div>
            <div className="model-current-tile">
              <span>{language === 'vi' ? 'Đang dùng' : 'Active'}</span>
              <strong>{currentProvider.label}</strong>
              <small>{currentConfig.model || currentProvider.defaultModel}</small>
            </div>
          </div>

          <label>{language === 'vi' ? 'Nhà cung cấp' : 'Provider'}</label>
          <div className="provider-tile-grid">
            {PROVIDERS.map((provider) => {
              const config = configs[provider.id] || {};
              const active = selectedProvider === provider.id;
              const ready = Boolean(String(config.apiKey || '').trim());
              return (
                <button
                  key={provider.id}
                  type="button"
                  className={`provider-tile ${active ? 'active' : ''} ${ready ? 'ready' : ''}`}
                  onClick={() => setSelectedProvider(provider.id)}
                >
                  <span className="provider-dot">{ready ? '●' : '○'}</span>
                  <strong>{provider.label}</strong>
                  <small>{config.model || provider.defaultModel}</small>
                  <em>{provider.kind === 'openai' ? 'OpenAI-compatible' : provider.kind}</em>
                </button>
              );
            })}
          </div>

          <div className="provider-editor metro-panel">
            <div className="provider-editor-head">
              <div>
                <span className="eyebrow">{currentProvider.kind}</span>
                <h3>{currentProvider.label}</h3>
              </div>
              <span className={String(currentConfig.apiKey || '').trim() ? 'status-badge' : 'status-badge warning'}>
                {String(currentConfig.apiKey || '').trim() ? 'KEY READY' : 'NO KEY'}
              </span>
            </div>

            <label>{currentProvider.label} API Key</label>
            <div className="field-row high-contrast-field">
              <input
                type="password"
                value={currentConfig.apiKey || ''}
                onChange={(e) => updateConfig({ apiKey: e.target.value })}
                placeholder={`API key của ${currentProvider.label}...`}
              />
              <button className="primary" onClick={saveSettings}>{language === 'vi' ? 'Lưu' : 'Save'}</button>
            </div>

            <div className="two-fields">
              <div>
                <label>Model</label>
                <select value={currentConfig.model || currentProvider.defaultModel} onChange={(e) => updateConfig({ model: e.target.value })}>
                  {[...(currentProvider.models || []), currentConfig.model || ''].filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i).map((model) => (
                    <option key={model} value={model}>{model}</option>
                  ))}
                </select>
              </div>
              <div>
                <label>{language === 'vi' ? 'Custom model' : 'Custom model'}</label>
                <input
                  value={currentConfig.customModel || ''}
                  onChange={(e) => updateConfig({ customModel: e.target.value, model: e.target.value || currentProvider.defaultModel })}
                  placeholder={language === 'vi' ? 'Tên model khác...' : 'Another model name...'}
                />
              </div>
            </div>

            <label>Base URL</label>
            <input
              value={currentConfig.baseUrl || currentProvider.baseUrl}
              onChange={(e) => updateConfig({ baseUrl: e.target.value })}
              placeholder={currentProvider.baseUrl}
            />

            <div className="fallback-row metro-panel">
              <div>
                <strong>{language === 'vi' ? 'Tự chuyển provider' : 'Automatic fallback'}</strong>
                <p>{language === 'vi' ? 'Nếu provider chính lỗi hoặc quá tải, hệ thống sẽ thử provider khác đã có key.' : 'If the main provider fails or is overloaded, the system tries another configured provider.'}</p>
              </div>
              <button className={fallback ? 'primary' : 'secondary'} onClick={() => setFallback(!fallback)}>
                {fallback ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="preview-actions wrap-actions provider-actions">
              <button className="primary" onClick={() => testProvider()} disabled={testing}>{testing ? (language === 'vi' ? 'Đang kiểm tra...' : 'Testing...') : (language === 'vi' ? 'Kiểm tra' : 'Test')}</button>
              <button className="secondary" onClick={testWithFallback} disabled={testing}>{language === 'vi' ? 'Thử fallback' : 'Test fallback'}</button>
              <button className="ghost danger" onClick={() => updateConfig({ apiKey: '' })}>{language === 'vi' ? 'Xoá key' : 'Clear key'}</button>
            </div>

            {saved && <div className="success-note">✅ {language === 'vi' ? 'Đã lưu cài đặt AI.' : 'AI settings saved.'}</div>}
            {testResult && <div className={testResult.startsWith('✅') ? 'test-result ok-note' : 'test-result'}>{testResult}</div>}
          </div>

          <div className="security-note">
            <strong>{language === 'vi' ? 'Lưu ý bảo mật:' : 'Security note:'}</strong>{' '}
            {language === 'vi'
              ? 'Bản V1 dùng mô hình BYOK: key AI được lưu trong trình duyệt của người dùng và tách riêng theo từng tài khoản đăng nhập. Khi triển khai cho nhiều giáo viên, nên nâng cấp backend proxy để bảo vệ key tốt hơn.'
              : 'V1 uses a BYOK model: AI keys are stored in the user browser and separated by signed-in account. For multi-teacher deployment, upgrade to a backend proxy for stronger key protection.'}
          </div>
        </article>

        <article className="panel setting-card elevated-setting">
          <h2>🎨 {language === 'vi' ? 'Giao diện' : 'Appearance'}</h2>
          <div className="segmented vertical">
            <button className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')}>🌙 Dark</button>
            <button className={theme === 'light' ? 'active' : ''} onClick={() => setTheme('light')}>☀️ Light</button>
          </div>
        </article>

        <article className="panel setting-card elevated-setting">
          <h2>🌐 {language === 'vi' ? 'Ngôn ngữ' : 'Language'}</h2>
          <div className="segmented vertical">
            <button className={language === 'vi' ? 'active' : ''} onClick={() => setLanguage('vi')}>🇻🇳 Tiếng Việt</button>
            <button className={language === 'en' ? 'active' : ''} onClick={() => setLanguage('en')}>🇬🇧 English</button>
          </div>
        </article>
      </section>
    </div>
  );
}
