import React, { useEffect, useMemo, useState } from 'react';
import { getUsers, isAuthConfigured, repairCurrentAdminDatabaseRole, syncMissingProfilesFromAuth, updateUserApproval, updateUserPermissions, updateUserRole } from '../utils/auth.js';
import { getPermissionRequests, PERMISSION_REQUESTS_EVENT, updatePermissionRequestStatus } from '../utils/permissionRequests.js';
import {
  ALL_PERMISSION_IDS,
  PERMISSION_GROUPS,
  PERMISSION_ITEMS,
  createAllAccessPermissions,
  createCustomPermissions,
  getAllowedIdsFromPermissions,
  normalizePermissions,
  summarizePermissions,
} from '../utils/permissions.js';

const ADMIN_HERO_SPOTLIGHTS = [
  {
    id: 'requests',
    icon: '📬',
    titleVi: 'Yêu cầu quyền',
    title: 'Access requests',
    descVi: 'Duyệt yêu cầu giáo viên ngay trong một màn hình.',
    desc: 'Review teacher access requests in one screen.',
    tone: 'coral',
  },
  {
    id: 'granular',
    icon: '🛡️',
    titleVi: 'Phân quyền chi tiết',
    title: 'Granular access',
    descVi: 'Cấp quyền tới từng app, game và module chuyên môn.',
    desc: 'Grant access for each app, game and module.',
    tone: 'peach',
  },
];

const ADMIN_HERO_QUICK_ITEMS = [
  {
    id: 'requests',
    icon: '📬',
    titleVi: 'Yêu cầu quyền',
    title: 'Access requests',
    descVi: 'Duyệt nhanh các yêu cầu truy cập của giáo viên.',
    desc: 'Quickly review teacher access requests.',
    tone: 'coral',
  },
  {
    id: 'sync',
    icon: '🔄',
    titleVi: 'Đồng bộ quyền',
    title: 'Permission sync',
    descVi: 'Nhắc người dùng đăng nhập lại để nhận quyền mới.',
    desc: 'Prompt users to sign in again for latest permissions.',
    tone: 'sky',
  },
  {
    id: 'users',
    icon: '👥',
    titleVi: 'Tài khoản hệ thống',
    title: 'User accounts',
    descVi: 'Quản lý vai trò admin, teacher và trạng thái duyệt.',
    desc: 'Manage admin/teacher roles and approval status.',
    tone: 'mint',
  },
];

function AdminHeroIllustration({ language }) {
  return (
    <div className="admin-hero-illustration" aria-hidden="true">
      <span className="admin-hero-orbit one" />
      <span className="admin-hero-orbit two" />
      <span className="admin-hero-cube cube-a" />
      <span className="admin-hero-cube cube-b" />
      <span className="admin-hero-cube cube-c" />
      <span className="admin-hero-cube cube-d" />

      <div className="admin-iso-center">
        <div className="admin-device-head">
          <span /><span /><span />
        </div>
        <div className="admin-device-body">
          <div className="admin-left-rail">
            <i /><i /><i /><i />
          </div>
          <div className="admin-main-pane">
            <div className="admin-pane-top">
              <strong>{language === 'vi' ? 'Admin Center' : 'Admin Center'}</strong>
              <b>🛡️</b>
            </div>
            <div className="admin-chart-row"><em /><em /><em /></div>
            <div className="admin-list-row"><u /><u /><u /></div>
            <div className="admin-list-row short"><u /><u /><u /></div>
          </div>
        </div>
      </div>

      <div className="admin-float-card request-card">
        <span className="soft-badge coral">📬</span>
        <strong>{language === 'vi' ? 'Yêu cầu quyền' : 'Access requests'}</strong>
      </div>
      <div className="admin-float-card access-card">
        <span className="soft-badge peach">🛡️</span>
        <strong>{language === 'vi' ? 'Phân quyền' : 'Granular access'}</strong>
      </div>
      <div className="admin-float-card sync-card">
        <span className="soft-badge sky">🔄</span>
        <strong>{language === 'vi' ? 'Đồng bộ quyền' : 'Permission sync'}</strong>
      </div>
      <div className="admin-float-card users-card">
        <span className="soft-badge mint">👥</span>
        <strong>{language === 'vi' ? 'Tài khoản' : 'User accounts'}</strong>
      </div>
      <div className="admin-float-card roles-card">
        <span className="soft-badge violet">🏷️</span>
        <strong>{language === 'vi' ? 'Vai trò' : 'Roles'}</strong>
      </div>
      <div className="admin-float-card safety-card">
        <span className="soft-badge gold">🔐</span>
        <strong>{language === 'vi' ? 'Bảo mật' : 'Security'}</strong>
      </div>
    </div>
  );
}

function AdminSpotlightCard({ item, language, onOpen }) {
  return (
    <button type="button" className={`admin-spotlight-card tone-${item.tone}`} onClick={() => onOpen(item.id)}>
      <span className="admin-soft-icon">{item.icon}</span>
      <strong>{language === 'vi' ? item.titleVi : item.title}</strong>
      <small>{language === 'vi' ? item.descVi : item.desc}</small>
      <em>{language === 'vi' ? 'Xem ngay' : 'View now'}</em>
    </button>
  );
}

function AdminQuickRow({ item, language, onOpen }) {
  return (
    <button type="button" className={`admin-quick-row tone-${item.tone}`} onClick={() => onOpen(item.id)}>
      <span className="admin-soft-icon">{item.icon}</span>
      <span>
        <strong>{language === 'vi' ? item.titleVi : item.title}</strong>
        <small>{language === 'vi' ? item.descVi : item.desc}</small>
      </span>
      <b>›</b>
    </button>
  );
}

function AdminShowcaseHero({ language, userCount, pendingCount, permissionCount, onRefresh, onHome, onOpen }) {
  return (
    <section className="admin-showcase-hero" aria-label={language === 'vi' ? 'Hero quản trị' : 'Admin hero'}>
      <div className="admin-hero-main-card">
        <div className="admin-hero-copy-v62">
          <div className="admin-mini-brand"><span>{language === 'vi' ? 'Admin center' : 'Admin center'}</span></div>
          <h1>{language === 'vi' ? 'Quản trị tài khoản và phân quyền' : 'Account and permission administration'}</h1>
          <p>
            {language === 'vi'
              ? 'Duyệt tài khoản, cấp quyền truy cập, phân vai trò và giám sát các yêu cầu quyền trong toàn hệ thống Brian English Studio.'
              : 'Approve accounts, assign roles, grant access rights and monitor permission requests across Brian English Studio.'}
          </p>
          <div className="admin-hero-buttons">
            <button type="button" className="primary" onClick={onRefresh}>{language === 'vi' ? 'Làm mới dữ liệu' : 'Refresh data'}</button>
            <button type="button" className="secondary" onClick={onHome}>{language === 'vi' ? 'Về trang chủ' : 'Go home'}</button>
          </div>
          <div className="admin-hero-stats-v62">
            <span><b>{userCount}</b><small>{language === 'vi' ? 'Tài khoản' : 'Users'}</small></span>
            <span><b>{pendingCount}</b><small>{language === 'vi' ? 'Yêu cầu chờ duyệt' : 'Pending requests'}</small></span>
            <span><b>{permissionCount}</b><small>{language === 'vi' ? 'Quyền hệ thống' : 'Permission IDs'}</small></span>
          </div>
        </div>
        <AdminHeroIllustration language={language} />
      </div>

      <aside className="admin-hero-side-panel">
        <div className="admin-spotlight-grid">
          {ADMIN_HERO_SPOTLIGHTS.map((item) => (
            <AdminSpotlightCard key={item.id} item={item} language={language} onOpen={onOpen} />
          ))}
        </div>
        <div className="admin-quick-panel">
          <h2>{language === 'vi' ? 'Quản trị truy cập' : 'Access administration'}</h2>
          {ADMIN_HERO_QUICK_ITEMS.map((item) => (
            <AdminQuickRow key={item.id} item={item} language={language} onOpen={onOpen} />
          ))}
        </div>
      </aside>
    </section>
  );
}

export default function AdminPage({ language, currentUser }) {
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const refresh = async (clearMessage = true) => {
    if (!isAuthConfigured()) return;
    setLoading(true);
    if (clearMessage) setMsg('');
    try {
      const [nextUsers, nextRequests] = await Promise.all([getUsers(), getPermissionRequests()]);
      setUsers(nextUsers);
      setRequests(nextRequests);
    } catch (error) {
      setMsg(error?.message || 'Could not load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    const fn = () => refresh();
    window.addEventListener('bes-auth-users-updated', fn);
    window.addEventListener(PERMISSION_REQUESTS_EVENT, fn);
    return () => {
      window.removeEventListener('bes-auth-users-updated', fn);
      window.removeEventListener(PERMISSION_REQUESTS_EVENT, fn);
    };
  }, []);

  const runAction = async (action, successText = '') => {
    setMsg('');
    setLoading(true);
    const res = await action();
    await refresh(false);
    if (!res?.ok) setMsg(res?.message || (language === 'vi' ? 'Không thể cập nhật tài khoản.' : 'Could not update account.'));
    else if (successText) setMsg(successText);
    setLoading(false);
  };


  const syncAuthProfiles = async () => {
    setMsg('');
    setLoading(true);
    const res = await syncMissingProfilesFromAuth();
    await refresh(false);
    if (!res?.ok) {
      setMsg(res?.message || (language === 'vi' ? 'Không thể đồng bộ tài khoản Auth.' : 'Could not sync Auth accounts.'));
    } else {
      setMsg(language === 'vi'
        ? `Đã đồng bộ tài khoản Auth. Tạo thêm ${res.created || 0} hồ sơ thiếu.`
        : `Auth accounts synced. Created ${res.created || 0} missing profiles.`);
    }
    setLoading(false);
  };

  const repairDatabaseAdmin = async () => {
    setMsg('');
    setLoading(true);
    const res = await repairCurrentAdminDatabaseRole();
    await refresh(false);
    if (!res?.ok) {
      setMsg(res?.message || (language === 'vi' ? 'Không thể sửa quyền admin trong database.' : 'Could not repair database admin role.'));
    } else {
      setMsg(language === 'vi'
        ? 'Đã đồng bộ quyền admin vào public.profiles. Bấm Đồng bộ Auth → Profiles nếu vẫn thiếu giáo viên.'
        : 'Admin role synced into public.profiles. Click Sync Auth → Profiles if teacher accounts are still missing.');
    }
    setLoading(false);
  };

  const approveRequest = async (request) => {
    const target = users.find((user) => user.id === request.requester_id);
    if (!target) return { ok: false, message: language === 'vi' ? 'Không tìm thấy tài khoản gửi yêu cầu.' : 'Requesting account was not found.' };

    const permissions = normalizePermissions(target.permissions);
    if (target.role !== 'admin' && permissions.mode === 'custom') {
      const nextAllowed = [...new Set([...getAllowedIdsFromPermissions(permissions), request.permission_id])];
      const grant = await updateUserPermissions(target.id, createCustomPermissions(nextAllowed));
      if (!grant?.ok) return grant;
    }

    return updatePermissionRequestStatus(request.id, 'approved');
  };

  const rejectRequest = async (request) => updatePermissionRequestStatus(request.id, 'rejected');

  const pendingRequests = useMemo(() => requests.filter((request) => request.status === 'pending'), [requests]);
  const teacherUsers = useMemo(() => users.filter((user) => user.role !== 'admin'), [users]);
  const databaseAdminNotSynced = useMemo(() => {
    if (!currentUser || currentUser.role !== 'admin') return false;
    if (!isAuthConfigured()) return false;
    const currentEmail = String(currentUser.email || '').toLowerCase();
    const selfProfile = users.find((user) => user.id === currentUser.id || String(user.email || '').toLowerCase() === currentEmail);
    if (!selfProfile) return true;
    return selfProfile.role !== 'admin' || selfProfile.approved !== true;
  }, [currentUser, users]);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="page">
        <section className="metro-panel empty-state">
          <h1>{language === 'vi' ? 'Không có quyền truy cập' : 'Access denied'}</h1>
          <p>{language === 'vi' ? 'Chỉ tài khoản quản trị mới có thể vào khu vực này.' : 'Only an admin account can access this area.'}</p>
        </section>
      </div>
    );
  }

  return (
    <div className="page admin-page admin-page-v62">
      <AdminShowcaseHero
        language={language}
        userCount={users.length}
        pendingCount={pendingRequests.length}
        permissionCount={ALL_PERMISSION_IDS.length}
        onRefresh={() => refresh()}
        onHome={() => (window.location.hash = '#/home')}
        onOpen={(target) => {
          if (target === 'requests') {
            document.querySelector('.permission-request-admin-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
          }
          if (target === 'users' || target === 'granular' || target === 'sync') {
            document.querySelector('.permission-admin-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
      />
      <section className="metro-admin-header metro-panel">
        <div className="admin-note">
          {language === 'vi'
            ? 'Lưu ý: quyền truy cập được lưu trong Supabase profiles.permissions. Sau khi admin đổi quyền, giáo viên nên đăng xuất rồi đăng nhập lại để nhận quyền mới ngay.'
            : 'Note: access rules are stored in Supabase profiles.permissions. After an admin changes access, teachers should sign out and sign in again to receive the latest permissions immediately.'}
        </div>
      </section>

      {!isAuthConfigured() && (
        <section className="metro-panel empty-state">
          <h2>{language === 'vi' ? 'Chưa cấu hình Supabase' : 'Supabase is not configured'}</h2>
          <p>{language === 'vi' ? 'Thêm biến môi trường VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY trước khi dùng trang quản trị.' : 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY before using admin management.'}</p>
        </section>
      )}

      <section className="metro-admin-header metro-panel admin-sync-panel">
        <div className="admin-note">
          {language === 'vi'
            ? 'Nếu giáo viên đã xác thực email nhưng chưa hiện trong danh sách, hãy bấm Đồng bộ Auth → Profiles. Tính năng này dùng hàm bảo mật trong Supabase để tạo bù profile và đọc danh sách đầy đủ.'
            : 'If a teacher confirmed email but is missing here, click Sync Auth → Profiles. This uses a secure Supabase function to create missing profiles and load the full list.'}
        </div>
        <button className="metro-small-btn active" disabled={loading} onClick={syncAuthProfiles}>
          {language === 'vi' ? 'Đồng bộ Auth → Profiles' : 'Sync Auth → Profiles'}
        </button>
      </section>

      {msg ? <div className="auth-message">{msg}</div> : null}
      {loading ? <div className="auth-message success-message">{language === 'vi' ? 'Đang tải dữ liệu...' : 'Loading...'}</div> : null}

      <AdminProfilesDiagnostic
        language={language}
        currentUser={currentUser}
        users={users}
        teacherUsers={teacherUsers}
        databaseAdminNotSynced={databaseAdminNotSynced}
        onRefresh={() => refresh()}
        onRepairAdmin={repairDatabaseAdmin}
      />

      <PermissionRequestsPanel
        language={language}
        loading={loading}
        pendingRequests={pendingRequests}
        allRequests={requests}
        onApprove={(request) => runAction(() => approveRequest(request), language === 'vi' ? 'Đã cấp quyền theo yêu cầu.' : 'Requested access granted.')}
        onReject={(request) => runAction(() => rejectRequest(request), language === 'vi' ? 'Đã từ chối yêu cầu.' : 'Request rejected.')}
      />

      <section className="admin-grid permission-admin-grid">
        {users.map((user) => (
          <article key={user.id} className={`admin-user-card metro-tile ${user.role === 'admin' ? 'admin-tile' : 'teacher-tile'}`}>
            <div className="admin-user-top">
              <div>
                <h3>{user.name}</h3>
                <p>{user.school || '—'}</p>
              </div>
              <span className="status-badge">{user.role}</span>
            </div>
            <div className="admin-user-meta">
              <span>{user.email}</span>
              <span>{user.approved ? (language === 'vi' ? 'Đã kích hoạt' : 'Approved') : (language === 'vi' ? 'Đã khóa / chờ duyệt' : 'Disabled / pending')}</span>
              <span>{summarizePermissions(user, language)}</span>
              {user.createdAt ? <span>{formatDate(user.createdAt)}</span> : null}
            </div>
            <div className="admin-user-actions">
              <button className="metro-small-btn" disabled={loading || user.id === currentUser.id} onClick={() => runAction(() => updateUserRole(user.id, user.role === 'admin' ? 'teacher' : 'admin'))}>
                {user.role === 'admin' ? (language === 'vi' ? 'Hạ quyền' : 'Make teacher') : (language === 'vi' ? 'Đặt quản trị' : 'Make admin')}
              </button>
              <button className="metro-small-btn" disabled={loading || user.id === currentUser.id} onClick={() => runAction(() => updateUserApproval(user.id, !user.approved))}>
                {user.approved ? (language === 'vi' ? 'Khóa' : 'Disable') : (language === 'vi' ? 'Mở khóa' : 'Enable')}
              </button>
            </div>
            <PermissionEditor
              user={user}
              currentUser={currentUser}
              language={language}
              loading={loading}
              onChange={(permissions) => runAction(
                () => updateUserPermissions(user.id, permissions),
                language === 'vi' ? 'Đã cập nhật quyền truy cập.' : 'Permissions updated.'
              )}
            />
          </article>
        ))}
      </section>
    </div>
  );
}


function buildAdminRepairSql(currentUser) {
  const adminEmail = String(currentUser?.email || 'your-admin-email@example.com').replace(/'/g, "''");
  return `-- Brian English Studio: sửa lỗi admin không thấy tài khoản giáo viên
-- Chạy trong Supabase Dashboard → SQL Editor.
-- Bước 1: bảo đảm tài khoản admin thật sự là admin trong public.profiles.
update public.profiles
set role = 'admin', approved = true, updated_at = now()
where lower(email) = lower('${adminEmail}');

-- Bước 2: tạo bù hồ sơ cho các tài khoản đã có trong Authentication nhưng chưa có trong public.profiles.
insert into public.profiles (id, email, full_name, school, role, approved, permissions)
select
  u.id,
  lower(coalesce(u.email, '')),
  coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', split_part(coalesce(u.email, ''), '@', 1), 'Teacher'),
  coalesce(u.raw_user_meta_data->>'school', ''),
  case when lower(coalesce(u.email, '')) = lower('${adminEmail}') then 'admin' else 'teacher' end,
  case when lower(coalesce(u.email, '')) = lower('${adminEmail}') then true else false end,
  '{"mode":"all","allowed":[]}'::jsonb
from auth.users u
where not exists (
  select 1 from public.profiles p where p.id = u.id
);

-- Bước 3: kiểm tra kết quả.
select id, email, full_name, role, approved, created_at
from public.profiles
order by created_at desc;`;
}

function AdminProfilesDiagnostic({ language, currentUser, users, teacherUsers, databaseAdminNotSynced, onRefresh, onRepairAdmin }) {
  const [copied, setCopied] = useState(false);
  const shouldShow = users.length === 0 || teacherUsers.length === 0 || databaseAdminNotSynced;
  if (!shouldShow) return null;

  const sql = buildAdminRepairSql(currentUser);
  const copySql = async () => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="metro-panel admin-diagnostic-panel">
      <div className="admin-diagnostic-head">
        <span className="eyebrow">{language === 'vi' ? 'Kiểm tra tài khoản giáo viên' : 'Teacher account check'}</span>
        <h2>{language === 'vi' ? 'Chưa thấy tài khoản giáo viên trong Quản trị' : 'Teacher accounts are not visible in Admin'}</h2>
        <p>{language === 'vi'
          ? 'Hệ thống đang đọc danh sách từ bảng public.profiles. Nếu giáo viên đã đăng kí trong Supabase Authentication nhưng chưa có dòng tương ứng trong profiles, hoặc tài khoản admin chưa được nâng quyền trong database, trang Quản trị sẽ không thấy giáo viên.'
          : 'The Admin page reads accounts from public.profiles. If teachers exist in Supabase Authentication but have no matching profile row, or the admin profile is not promoted in the database, they will not appear here.'}</p>
      </div>

      <div className="admin-diagnostic-grid">
        <div className="diagnostic-tile">
          <strong>{users.length}</strong>
          <span>{language === 'vi' ? 'hồ sơ đọc được' : 'readable profiles'}</span>
        </div>
        <div className="diagnostic-tile">
          <strong>{teacherUsers.length}</strong>
          <span>{language === 'vi' ? 'tài khoản giáo viên' : 'teacher accounts'}</span>
        </div>
        <div className={`diagnostic-tile ${databaseAdminNotSynced ? 'warn' : 'ok'}`}>
          <strong>{databaseAdminNotSynced ? '!' : '✓'}</strong>
          <span>{language === 'vi' ? 'quyền admin database' : 'database admin role'}</span>
        </div>
      </div>

      <div className="admin-diagnostic-cause">
        <strong>{language === 'vi' ? 'Nguyên nhân thường gặp' : 'Likely cause'}</strong>
        <p>{language === 'vi'
          ? 'Tài khoản của thầy đang được nhận là admin ở giao diện nhờ VITE_ADMIN_EMAILS, nhưng trong public.profiles dòng tài khoản đó vẫn có thể đang là teacher hoặc approved = false. Khi đó Supabase RLS chỉ trả về hồ sơ của chính thầy, nên giáo viên khác dù đã có trong Supabase vẫn không hiện ở Quản trị. Bấm Sửa quyền admin DB trước, sau đó bấm Đồng bộ Auth → Profiles.'
          : 'The UI can treat your email as admin via VITE_ADMIN_EMAILS, but Supabase RLS only allows reading all profiles when your row in public.profiles has role = admin and approved = true. That can let you open Admin while still only seeing your own profile.'}</p>
      </div>

      <details className="admin-diagnostic-sql">
        <summary>{language === 'vi' ? 'SQL sửa nhanh trong Supabase' : 'Quick Supabase repair SQL'}</summary>
        <textarea readOnly value={sql} />
        <div className="admin-diagnostic-actions">
          <button className="metro-small-btn active" type="button" onClick={onRepairAdmin}>{language === 'vi' ? 'Sửa quyền admin DB' : 'Repair DB admin'}</button>
          <button className="metro-small-btn" type="button" onClick={copySql}>{copied ? (language === 'vi' ? 'Đã copy' : 'Copied') : (language === 'vi' ? 'Copy SQL' : 'Copy SQL')}</button>
          <button className="metro-small-btn" type="button" onClick={onRefresh}>{language === 'vi' ? 'Kiểm tra lại' : 'Refresh check'}</button>
        </div>
      </details>
    </section>
  );
}


function PermissionRequestsPanel({ language, loading, pendingRequests, allRequests, onApprove, onReject }) {
  const recentHandled = allRequests.filter((request) => request.status !== 'pending').slice(0, 6);

  return (
    <section className="metro-panel permission-request-admin-panel">
      <div className="permission-request-admin-head">
        <div>
          <span className="eyebrow">{language === 'vi' ? 'Yêu cầu quyền' : 'Access requests'}</span>
          <h2>{language === 'vi' ? 'Giáo viên xin quyền truy cập' : 'Teacher access requests'}</h2>
          <p>{language === 'vi'
            ? 'Khi giáo viên bấm Xin quyền trên app bị khóa, yêu cầu sẽ xuất hiện tại đây để admin duyệt nhanh.'
            : 'When teachers click Request access on a locked app, the request appears here for quick approval.'}</p>
        </div>
        <strong className="request-count-pill">{pendingRequests.length}</strong>
      </div>

      {pendingRequests.length === 0 ? (
        <div className="permission-all-note">
          {language === 'vi' ? 'Chưa có yêu cầu mới.' : 'No pending requests.'}
        </div>
      ) : (
        <div className="permission-request-list">
          {pendingRequests.map((request) => (
            <article key={request.id} className="permission-request-card pending">
              <div>
                <strong>{request.item_title || request.permission_id}</strong>
                <span>{request.requester_name || 'Teacher'} · {request.requester_email}</span>
                <small>{request.permission_id} · {formatDate(request.created_at)}</small>
              </div>
              <div className="permission-request-actions">
                <button className="metro-small-btn active" disabled={loading} onClick={() => onApprove(request)}>
                  {language === 'vi' ? 'Cấp quyền' : 'Approve'}
                </button>
                <button className="metro-small-btn danger" disabled={loading} onClick={() => onReject(request)}>
                  {language === 'vi' ? 'Từ chối' : 'Reject'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {recentHandled.length ? (
        <details className="permission-request-history">
          <summary>{language === 'vi' ? 'Lịch sử gần đây' : 'Recent history'}</summary>
          <div className="permission-request-list compact-list">
            {recentHandled.map((request) => (
              <article key={request.id} className={`permission-request-card ${request.status}`}>
                <div>
                  <strong>{request.item_title || request.permission_id}</strong>
                  <span>{request.requester_name || 'Teacher'} · {request.requester_email}</span>
                  <small>{request.status} · {formatDate(request.updated_at || request.created_at)}</small>
                </div>
              </article>
            ))}
          </div>
        </details>
      ) : null}
    </section>
  );
}

function PermissionEditor({ user, currentUser, language, loading, onChange }) {
  const permissions = normalizePermissions(user.permissions);
  const allowedIds = useMemo(() => getAllowedIdsFromPermissions(permissions), [permissions]);
  const isAdminAccount = user.role === 'admin';
  const disabled = loading || isAdminAccount || user.id === currentUser.id;
  const byId = useMemo(() => new Map(PERMISSION_ITEMS.map((item) => [item.id, item])), []);

  const setFull = () => onChange(createAllAccessPermissions());
  const setCustom = () => onChange(createCustomPermissions(allowedIds));
  const selectAll = () => onChange(createCustomPermissions(ALL_PERMISSION_IDS));
  const clearAll = () => onChange(createCustomPermissions([]));
  const setGroup = (ids, checked) => {
    const next = new Set(allowedIds);
    ids.forEach((id) => (checked ? next.add(id) : next.delete(id)));
    onChange(createCustomPermissions([...next]));
  };
  const toggleId = (id) => {
    const next = new Set(allowedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(createCustomPermissions([...next]));
  };

  return (
    <div className="permission-box">
      <div className="permission-headline">
        <div>
          <strong>{language === 'vi' ? 'Quyền truy cập' : 'Access permissions'}</strong>
          <span>{isAdminAccount ? (language === 'vi' ? 'Admin luôn có toàn quyền.' : 'Admins always have full access.') : summarizePermissions(user, language)}</span>
        </div>
      </div>

      {!isAdminAccount && (
        <>
          <div className="permission-mode-row">
            <button className={permissions.mode === 'all' ? 'metro-small-btn active' : 'metro-small-btn'} disabled={disabled} onClick={setFull}>
              {language === 'vi' ? 'Toàn quyền' : 'Full access'}
            </button>
            <button className={permissions.mode === 'custom' ? 'metro-small-btn active' : 'metro-small-btn'} disabled={disabled} onClick={setCustom}>
              {language === 'vi' ? 'Tùy chỉnh' : 'Custom'}
            </button>
            <button className="metro-small-btn" disabled={disabled || permissions.mode !== 'custom'} onClick={selectAll}>
              {language === 'vi' ? 'Chọn tất cả' : 'Select all'}
            </button>
            <button className="metro-small-btn danger" disabled={disabled || permissions.mode !== 'custom'} onClick={clearAll}>
              {language === 'vi' ? 'Bỏ tất cả' : 'Clear all'}
            </button>
          </div>

          {permissions.mode === 'all' ? (
            <div className="permission-all-note">
              {language === 'vi' ? 'Tài khoản này được dùng toàn bộ hoạt động, trò chơi, công cụ và nội dung giáo viên.' : 'This account can use all teacher activities, games, tools and content modules.'}
            </div>
          ) : (
            <div className="permission-groups">
              {PERMISSION_GROUPS.map((group) => {
                const checkedCount = group.ids.filter((id) => allowedIds.includes(id)).length;
                const allChecked = checkedCount === group.ids.length;
                return (
                  <div key={group.key} className="permission-group">
                    <div className="permission-group-title">
                      <label>
                        <input type="checkbox" checked={allChecked} disabled={disabled} onChange={(e) => setGroup(group.ids, e.target.checked)} />
                        <span>{language === 'vi' ? group.titleVi : group.title}</span>
                      </label>
                      <small>{checkedCount}/{group.ids.length}</small>
                    </div>
                    <div className="permission-chip-grid">
                      {group.ids.map((id) => {
                        const item = byId.get(id);
                        const checked = allowedIds.includes(id);
                        return (
                          <label key={id} className={checked ? 'permission-chip checked' : 'permission-chip'}>
                            <input type="checkbox" checked={checked} disabled={disabled} onChange={() => toggleId(id)} />
                            <span>
                              <b>{language === 'vi' ? item?.titleVi || item?.title : item?.title}</b>
                              <small>{language === 'vi' ? item?.descVi || item?.desc : item?.desc}</small>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function formatDate(value) {
  try {
    return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  } catch {
    return value;
  }
}
