import { isSupabaseConfigured, supabase } from './supabase.js';
import { createAllAccessPermissions, normalizePermissions } from './permissions.js';

export const AUTH_EVENT = 'bes-auth-session-updated';
export const USERS_EVENT = 'bes-auth-users-updated';
export const PROFILE_TABLE = 'profiles';

function dispatchAuth(user = null) {
  window.dispatchEvent(new CustomEvent(AUTH_EVENT, { detail: { user } }));
}

function dispatchUsers() {
  window.dispatchEvent(new CustomEvent(USERS_EVENT));
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function getAdminEmails() {
  return String(import.meta.env.VITE_ADMIN_EMAILS || '')
    .split(',')
    .map((email) => normalizeEmail(email))
    .filter(Boolean);
}

function isConfiguredAdmin(email) {
  return getAdminEmails().includes(normalizeEmail(email));
}

async function claimConfiguredAdminInDatabase() {
  if (!isSupabaseConfigured) return { ok: false, message: 'Supabase is not configured.' };
  const allowedEmails = getAdminEmails();
  if (!allowedEmails.length) return { ok: false, message: 'VITE_ADMIN_EMAILS is empty.' };
  const { data, error } = await supabase.rpc('bes_admin_claim_configured_admin', {
    allowed_emails: allowedEmails,
  });
  if (error) return { ok: false, message: error.message };
  return { ok: data === true };
}

async function promoteConfiguredAdminIfNeeded(user, existingProfile = null) {
  if (!user?.id || !isConfiguredAdmin(user.email)) return existingProfile;
  if (existingProfile?.role === 'admin' && existingProfile?.approved === true) return existingProfile;

  // First try the V5.7 security-definer RPC. This breaks the circular RLS problem:
  // the UI knows the email is configured as admin, but RLS will not let that user
  // update/list profiles until the database profile is also role=admin.
  const claim = await claimConfiguredAdminInDatabase();
  if (claim.ok) {
    const reread = await readProfile(user.id);
    return reread.profile || existingProfile;
  }

  // Fallback for projects with permissive/self-update policies.
  const { data } = await supabase
    .from(PROFILE_TABLE)
    .update({ role: 'admin', approved: true, updated_at: new Date().toISOString() })
    .eq('id', user.id)
    .select('id,email,full_name,school,role,approved,permissions,created_at,updated_at')
    .maybeSingle();
  return data || existingProfile;
}

export async function repairCurrentAdminDatabaseRole() {
  const { data: sessionData } = await supabase.auth.getSession();
  const user = sessionData?.session?.user;
  if (!user?.id) return { ok: false, message: 'No active Supabase session.' };
  if (!isConfiguredAdmin(user.email)) {
    return { ok: false, message: 'This email is not listed in VITE_ADMIN_EMAILS.' };
  }
  const claim = await claimConfiguredAdminInDatabase();
  dispatchUsers();
  if (!claim.ok) {
    return {
      ok: false,
      message: claim.message || 'Could not promote this account in public.profiles. Run the V5.7 Supabase SQL upgrade first.',
    };
  }
  dispatchAuth(await ensureProfile(user));
  return { ok: true };
}

function mapProfile(user, profile = null) {
  if (!user) return null;
  const meta = user.user_metadata || {};
  const email = normalizeEmail(user.email || profile?.email);
  const role = isConfiguredAdmin(email) ? 'admin' : (profile?.role || meta.role || 'teacher');
  const approved = role === 'admin' ? true : profile?.approved === true;
  return {
    id: user.id,
    authId: user.id,
    role,
    name: profile?.full_name || meta.full_name || meta.name || email.split('@')[0] || 'Teacher',
    school: profile?.school || meta.school || '',
    email,
    approved,
    createdAt: profile?.created_at || user.created_at || '',
    updatedAt: profile?.updated_at || '',
    permissions: normalizePermissions(profile?.permissions),
    provider: 'supabase',
  };
}

function cleanProfilePayload(user, defaults = {}) {
  const email = normalizeEmail(user?.email || defaults.email);
  const role = isConfiguredAdmin(email) ? 'admin' : (defaults.role || 'teacher');
  return {
    id: user.id,
    email,
    full_name: String(defaults.name || defaults.full_name || user.user_metadata?.full_name || email.split('@')[0] || 'Teacher').trim(),
    school: String(defaults.school || user.user_metadata?.school || '').trim(),
    role,
    approved: role === 'admin' ? true : defaults.approved === true,
    permissions: defaults.permissions || createAllAccessPermissions(),
    updated_at: new Date().toISOString(),
  };
}

async function readProfile(userId) {
  if (!isSupabaseConfigured || !userId) return { profile: null, error: null };
  const { data, error } = await supabase
    .from(PROFILE_TABLE)
    .select('id,email,full_name,school,role,approved,permissions,created_at,updated_at')
    .eq('id', userId)
    .maybeSingle();
  return { profile: data || null, error };
}

async function ensureProfile(user, defaults = {}) {
  if (!isSupabaseConfigured || !user?.id) return mapProfile(user, null);
  const existing = await readProfile(user.id);
  if (existing.profile) {
    const adminSyncedProfile = await promoteConfiguredAdminIfNeeded(user, existing.profile);
    return mapProfile(user, adminSyncedProfile || existing.profile);
  }

  const payload = cleanProfilePayload(user, defaults);
  const { data, error } = await supabase
    .from(PROFILE_TABLE)
    .upsert(payload, { onConflict: 'id' })
    .select('id,email,full_name,school,role,approved,permissions,created_at,updated_at')
    .maybeSingle();

  if (error) {
    console.warn('Profile table is not ready or RLS blocked profile upsert:', error.message);
    const claimed = await promoteConfiguredAdminIfNeeded(user, null);
    return mapProfile(user, claimed);
  }
  const adminSyncedProfile = await promoteConfiguredAdminIfNeeded(user, data || payload);
  return mapProfile(user, adminSyncedProfile || data || payload);
}

export function isAuthConfigured() {
  return isSupabaseConfigured;
}

export async function initializeAuthSession() {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error || !data?.session?.user) return null;
  const user = await ensureProfile(data.session.user);
  return user?.approved === false ? null : user;
}

export function subscribeToAuthChanges(callback) {
  if (!isSupabaseConfigured) return () => {};
  const { data } = supabase.auth.onAuthStateChange(async (_event, session) => {
    const user = session?.user ? await ensureProfile(session.user) : null;
    const activeUser = user?.approved === false ? null : user;
    dispatchAuth(activeUser);
    callback?.(activeUser);
  });
  return () => data?.subscription?.unsubscribe?.();
}

export async function getCurrentUser() {
  return initializeAuthSession();
}

export async function registerTeacher({ name, school, email, password }) {
  if (!isSupabaseConfigured) {
    return { ok: false, message: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
  }

  const normalizedEmail = normalizeEmail(email);
  const { data, error } = await supabase.auth.signUp({
    email: normalizedEmail,
    password: String(password || ''),
    options: {
      data: {
        full_name: String(name || '').trim(),
        school: String(school || '').trim(),
      },
    },
  });

  if (error) return { ok: false, message: error.message };
  if (!data?.user) return { ok: false, message: 'Could not create account.' };

  const user = await ensureProfile(data.user, { name, school, email: normalizedEmail, approved: false });
  dispatchUsers();

  if (!data.session) {
    return {
      ok: true,
      user: null,
      needsEmailConfirmation: true,
      message: 'Account created. Please confirm your email before signing in. An admin must approve the account before first use.',
    };
  }

  if (user?.approved === false) {
    await logoutUser();
    return {
      ok: true,
      user: null,
      pendingApproval: true,
      message: 'Account created. Please wait for an admin to approve it before signing in.',
    };
  }

  dispatchAuth(user);
  return { ok: true, user };
}

export async function loginUser({ email, password }) {
  if (!isSupabaseConfigured) {
    return { ok: false, message: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizeEmail(email),
    password: String(password || ''),
  });

  if (error) return { ok: false, message: error.message };
  const user = await ensureProfile(data.user);
  if (user?.approved === false) {
    await logoutUser();
    return { ok: false, message: 'Your account is waiting for approval or has been disabled.' };
  }

  dispatchAuth(user);
  return { ok: true, user };
}

export async function logoutUser() {
  if (isSupabaseConfigured) await supabase.auth.signOut();
  dispatchAuth(null);
}

export async function requestPasswordReset(email) {
  if (!isSupabaseConfigured) {
    return { ok: false, message: 'Supabase is not configured.' };
  }
  const redirectTo = `${window.location.origin}${window.location.pathname}#/login?recovery=1`;
  const { error } = await supabase.auth.resetPasswordForEmail(normalizeEmail(email), { redirectTo });
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

export async function updatePassword(password) {
  if (!isSupabaseConfigured) {
    return { ok: false, message: 'Supabase is not configured.' };
  }
  const cleanPassword = String(password || '');
  if (cleanPassword.length < 8) {
    return { ok: false, message: 'Password should contain at least 8 characters.' };
  }
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData?.session) {
    return { ok: false, message: 'Password recovery session was not found. Open the latest reset link from your email and try again.' };
  }
  const { error } = await supabase.auth.updateUser({ password: cleanPassword });
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}


function mapDbProfile(profile) {
  const email = normalizeEmail(profile?.email);
  return {
    id: profile.id,
    authId: profile.id,
    role: profile.role || 'teacher',
    name: profile.full_name || email?.split('@')[0] || 'Teacher',
    school: profile.school || '',
    email,
    approved: profile.approved === true,
    createdAt: profile.created_at || '',
    updatedAt: profile.updated_at || '',
    permissions: normalizePermissions(profile.permissions),
    provider: 'supabase',
  };
}

export async function getUsers() {
  if (!isSupabaseConfigured) return [];

  // Repair configured-admin database role before listing. Without this, the UI can
  // show the account as admin via VITE_ADMIN_EMAILS while Supabase RLS still treats
  // the same profile as teacher and only returns one row.
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const sessionUser = sessionData?.session?.user;
    if (sessionUser?.id && isConfiguredAdmin(sessionUser.email)) {
      await promoteConfiguredAdminIfNeeded(sessionUser, null);
    }
  } catch (error) {
    console.warn('Could not auto-repair configured admin profile:', error?.message || error);
  }

  // Prefer the security-definer RPC when the project has been upgraded.
  // It prevents the Admin page from being limited by old/partial RLS policies.
  const rpc = await supabase.rpc('bes_admin_list_profiles');
  if (!rpc.error && Array.isArray(rpc.data)) {
    return rpc.data.map(mapDbProfile);
  }

  // Fallback for older databases that have not run the V5.6 SQL yet.
  const { data, error } = await supabase
    .from(PROFILE_TABLE)
    .select('id,email,full_name,school,role,approved,permissions,created_at,updated_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(mapDbProfile);
}

export async function syncMissingProfilesFromAuth() {
  if (!isSupabaseConfigured) return { ok: false, message: 'Supabase is not configured.' };
  const { data, error } = await supabase.rpc('bes_admin_sync_missing_profiles');
  if (error) {
    return {
      ok: false,
      message: error.message || 'Could not sync auth users. Run the V5.6 Supabase SQL upgrade first.',
    };
  }
  dispatchUsers();
  return { ok: true, created: Number(data || 0) };
}

async function updateProfile(id, updates) {
  if (!isSupabaseConfigured) return { ok: false, message: 'Supabase is not configured.' };
  const cleanUpdates = { ...updates, updated_at: new Date().toISOString() };

  const rpc = await supabase.rpc('bes_admin_update_profile', {
    target_id: id,
    patch: cleanUpdates,
  });
  if (!rpc.error) {
    dispatchUsers();
    return { ok: true };
  }

  const { error } = await supabase
    .from(PROFILE_TABLE)
    .update(cleanUpdates)
    .eq('id', id);
  if (error) return { ok: false, message: error.message };
  dispatchUsers();
  return { ok: true };
}

export function saveUsers() {
  console.warn('saveUsers is disabled in Supabase Auth mode. Use profile updates instead.');
}

export async function updateUserRole(id, role) {
  return updateProfile(id, { role: role === 'admin' ? 'admin' : 'teacher' });
}

export async function updateUserApproval(id, approved) {
  return updateProfile(id, { approved: Boolean(approved) });
}

export async function updateUserPermissions(id, permissions) {
  return updateProfile(id, { permissions: normalizePermissions(permissions) });
}

export async function deleteUser(id) {
  return updateProfile(id, { approved: false });
}
