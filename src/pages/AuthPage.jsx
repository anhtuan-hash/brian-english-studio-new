import React, { useEffect, useMemo, useState } from 'react';
import { isAuthConfigured, loginUser, registerTeacher, requestPasswordReset, updatePassword } from '../utils/auth.js';

export default function AuthPage({ mode = 'login', language, onLogin, setGlobalLoading }) {
  const isRegister = mode === 'register';
  const configured = isAuthConfigured();
  const [form, setForm] = useState({ name: '', school: '', email: '', password: '', confirm: '' });
  const [msg, setMsg] = useState('');
  const [okMsg, setOkMsg] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(() => window.location.href.includes('recovery=1') || window.location.href.includes('type=recovery'));

  useEffect(() => {
    const detectRecovery = () => {
      const href = window.location.href || '';
      setRecoveryMode(href.includes('recovery=1') || href.includes('type=recovery'));
    };
    detectRecovery();
    window.addEventListener('hashchange', detectRecovery);
    return () => window.removeEventListener('hashchange', detectRecovery);
  }, []);

  const title = useMemo(() => {
    if (recoveryMode) return language === 'vi' ? 'Đặt lại mật khẩu' : 'Reset password';
    if (isRegister) return language === 'vi' ? 'Đăng kí tài khoản giáo viên' : 'Register a teacher account';
    return language === 'vi' ? 'Đăng nhập giáo viên' : 'Teacher sign in';
  }, [isRegister, language, recoveryMode]);

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    setOkMsg('');

    if (!configured) {
      setMsg(language === 'vi'
        ? 'Chưa cấu hình Supabase. Vui lòng thêm VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY trong Vercel.'
        : 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel.');
      return;
    }

    if (recoveryMode) {
      if (!form.password || !form.confirm) {
        setMsg(language === 'vi' ? 'Vui lòng nhập và xác nhận mật khẩu mới.' : 'Please enter and confirm your new password.');
        return;
      }
      if (form.password.length < 8) {
        setMsg(language === 'vi' ? 'Mật khẩu nên có ít nhất 8 kí tự.' : 'Password should contain at least 8 characters.');
        return;
      }
      if (form.password !== form.confirm) {
        setMsg(language === 'vi' ? 'Mật khẩu xác nhận không khớp.' : 'Passwords do not match.');
        return;
      }
      setGlobalLoading?.(true, language === 'vi' ? 'Đang cập nhật mật khẩu...' : 'Updating password...');
      const res = await updatePassword(form.password);
      setGlobalLoading?.(false);
      if (!res.ok) {
        setMsg(language === 'vi' ? translateLoginError(res.message) : res.message);
        return;
      }
      setOkMsg(language === 'vi' ? 'Đã cập nhật mật khẩu. Thầy/cô có thể đăng nhập lại.' : 'Password updated. You can sign in again.');
      setRecoveryMode(false);
      setForm((prev) => ({ ...prev, password: '', confirm: '' }));
      window.location.hash = '#/login';
      return;
    }

    if (isRegister) {
      if (!form.name || !form.school || !form.email || !form.password) {
        setMsg(language === 'vi' ? 'Vui lòng điền đầy đủ thông tin.' : 'Please complete all fields.');
        return;
      }
      if (form.password.length < 8) {
        setMsg(language === 'vi' ? 'Mật khẩu nên có ít nhất 8 kí tự.' : 'Password should contain at least 8 characters.');
        return;
      }
      if (form.password !== form.confirm) {
        setMsg(language === 'vi' ? 'Mật khẩu xác nhận không khớp.' : 'Passwords do not match.');
        return;
      }
      setGlobalLoading?.(true, language === 'vi' ? 'Đang tạo tài khoản...' : 'Creating account...');
      const res = await registerTeacher(form);
      setGlobalLoading?.(false);
      if (!res.ok) {
        setMsg(res.message || (language === 'vi' ? 'Không thể tạo tài khoản.' : 'Could not create account.'));
        return;
      }
      if (res.needsEmailConfirmation) {
        setOkMsg(language === 'vi'
          ? 'Tài khoản đã được tạo. Vui lòng kiểm tra email để xác nhận. Sau đó admin cần duyệt tài khoản trước khi sử dụng.'
          : 'Account created. Please check your email to confirm. An admin must approve the account before first use.');
        return;
      }
      if (res.pendingApproval) {
        setOkMsg(language === 'vi'
          ? 'Tài khoản đã được tạo và đang chờ admin duyệt. Sau khi được duyệt, thầy/cô đăng nhập lại để dùng app.'
          : 'Account created and waiting for admin approval. After approval, sign in again to use the app.');
        return;
      }
      if (res.user) onLogin?.(res.user);
      return;
    }

    if (!form.email || !form.password) {
      setMsg(language === 'vi' ? 'Vui lòng nhập email và mật khẩu.' : 'Please enter your email and password.');
      return;
    }

    setGlobalLoading?.(true, language === 'vi' ? 'Đang đăng nhập...' : 'Signing in...');
    const res = await loginUser(form);
    setGlobalLoading?.(false);
    if (!res.ok) {
      setMsg(language === 'vi' ? translateLoginError(res.message) : res.message);
      return;
    }
    onLogin?.(res.user);
  };

  const resetPassword = async () => {
    setMsg('');
    setOkMsg('');
    if (!form.email) {
      setMsg(language === 'vi' ? 'Nhập email trước khi yêu cầu đặt lại mật khẩu.' : 'Enter your email before requesting a password reset.');
      return;
    }
    setGlobalLoading?.(true, language === 'vi' ? 'Đang gửi email đặt lại mật khẩu...' : 'Sending password reset email...');
    const res = await requestPasswordReset(form.email);
    setGlobalLoading?.(false);
    if (!res.ok) {
      setMsg(res.message || (language === 'vi' ? 'Không thể gửi email đặt lại mật khẩu.' : 'Could not send reset email.'));
      return;
    }
    setOkMsg(language === 'vi' ? 'Đã gửi email đặt lại mật khẩu nếu tài khoản tồn tại.' : 'Password reset email sent if the account exists.');
  };

  return (
    <div className="page auth-page">
      <section className="auth-shell metro-panel">
        <div className="auth-hero-tile auth-hero-blue">
          <span className="eyebrow">Brian English Studio V1.0</span>
          <h1>{title}</h1>
          <p>
            {recoveryMode
              ? (language === 'vi' ? 'Nhập mật khẩu mới sau khi mở link đặt lại mật khẩu từ email Supabase.' : 'Enter a new password after opening the Supabase password reset link.')
              : isRegister
                ? (language === 'vi' ? 'Tạo tài khoản giáo viên bằng Supabase Auth thật. Tài khoản mới cần admin duyệt trước khi sử dụng.' : 'Create a real Supabase Auth teacher account. New accounts require admin approval before use.')
                : (language === 'vi' ? 'Đăng nhập bằng tài khoản thật. Không còn tài khoản admin mẫu hoặc mật khẩu lưu trong localStorage.' : 'Sign in with a real account. No demo admin account or localStorage passwords are used.')}
          </p>
          <div className="metro-mini-tiles">
            <div className="mini-tile cyan">Auth</div>
            <div className="mini-tile blue">Apps</div>
            <div className="mini-tile navy">Games</div>
            <div className="mini-tile teal">Vault</div>
          </div>
        </div>

        <form className="auth-form metro-panel" onSubmit={submit}>
          {!configured && (
            <div className="auth-message warning-message">
              <strong>{language === 'vi' ? 'Cần cấu hình trước khi phát hành' : 'Configuration required before launch'}</strong>
              <span>{language === 'vi' ? 'Thêm VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY vào biến môi trường Vercel.' : 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your Vercel environment variables.'}</span>
            </div>
          )}

          {!recoveryMode && isRegister && (
            <>
              <label>{language === 'vi' ? 'Họ tên' : 'Full name'}</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
              <label>{language === 'vi' ? 'Trường / Trung tâm' : 'School / Center'}</label>
              <input value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} autoComplete="organization" />
            </>
          )}
          {!recoveryMode && (
            <>
              <label>Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
            </>
          )}
          <label>{recoveryMode ? (language === 'vi' ? 'Mật khẩu mới' : 'New password') : (language === 'vi' ? 'Mật khẩu' : 'Password')}</label>
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete={isRegister || recoveryMode ? 'new-password' : 'current-password'} />
          {(isRegister || recoveryMode) && (
            <>
              <label>{language === 'vi' ? 'Xác nhận mật khẩu' : 'Confirm password'}</label>
              <input type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} autoComplete="new-password" />
            </>
          )}

          {msg ? <div className="auth-message">{msg}</div> : null}
          {okMsg ? <div className="auth-message success-message">{okMsg}</div> : null}

          <button className="metro-action-button" type="submit" disabled={!configured}>
            {recoveryMode ? (language === 'vi' ? 'Cập nhật mật khẩu' : 'Update password') : isRegister ? (language === 'vi' ? 'Đăng kí' : 'Register') : (language === 'vi' ? 'Đăng nhập' : 'Sign in')}
          </button>

          {!isRegister && !recoveryMode && (
            <button type="button" className="metro-link-button" onClick={resetPassword} disabled={!configured}>
              {language === 'vi' ? 'Quên mật khẩu?' : 'Forgot password?'}
            </button>
          )}

          <div className="auth-links-row">
            <button type="button" className="metro-link-button" onClick={() => { setRecoveryMode(false); window.location.hash = isRegister || recoveryMode ? '#/login' : '#/register'; }}>
              {recoveryMode
                ? (language === 'vi' ? 'Quay lại đăng nhập' : 'Back to sign in')
                : isRegister
                  ? (language === 'vi' ? 'Đã có tài khoản? Đăng nhập' : 'Already have an account? Sign in')
                  : (language === 'vi' ? 'Chưa có tài khoản? Đăng kí' : 'No account yet? Register')}
            </button>
          </div>

          <div className="demo-admin-box launch-auth-box">
            <strong>{language === 'vi' ? 'Bảo mật bản chính thức' : 'Official launch security'}</strong>
            <span>{language === 'vi' ? 'Xác thực qua Supabase Auth, session thật, không lưu mật khẩu trong trình duyệt.' : 'Supabase Auth, real sessions, and no browser-stored passwords.'}</span>
            <span>{language === 'vi' ? 'Quyền admin lấy từ bảng profiles hoặc VITE_ADMIN_EMAILS.' : 'Admin role comes from the profiles table or VITE_ADMIN_EMAILS.'}</span>
          </div>
        </form>
      </section>
    </div>
  );
}

function translateLoginError(message = '') {
  const text = String(message || '').toLowerCase();
  if (text.includes('invalid login')) return 'Sai email hoặc mật khẩu.';
  if (text.includes('email not confirmed')) return 'Email chưa được xác nhận. Vui lòng kiểm tra hộp thư.';
  if (text.includes('waiting for approval') || text.includes('disabled')) return 'Tài khoản đang chờ duyệt hoặc đã bị khóa.';
  if (text.includes('recovery session')) return 'Không tìm thấy phiên đặt lại mật khẩu. Vui lòng mở lại link mới nhất trong email.';
  return message || 'Không thể đăng nhập.';
}
