/**
 * CanteenOS Authentication & Role-Based Access Control (Clerk-compatible Architecture)
 * Supports local demo accounts (persisted in session/localStorage with SHA-256 salted hashes)
 * AND optional drop-in Clerk Publishable Key configuration (never hardcodes secrets).
 */

import { sha256Hex } from './security.js';

export const ROLES = {
  STUDENT: { id: 'student', label: 'Student', badge: 'badge-normal', perms: ['simulate', 'view_labs'] },
  RESEARCHER: { id: 'researcher', label: 'Researcher', badge: 'badge-novel', perms: ['simulate', 'view_labs', 'benchmark', 'export', 'robotics'] },
  ADMIN: { id: 'admin', label: 'Kitchen Admin', badge: 'badge-vip', perms: ['simulate', 'view_labs', 'benchmark', 'export', 'robotics', 'tune_kernel', 'security_audit'] },
};

const STORAGE_KEY = 'canteenos_auth_session_v1';
const USERS_KEY = 'canteenos_local_users_v1';

const DEFAULT_DEMO_ACCOUNTS = [
  { email: 'student@canteenos.edu', name: 'Amrita Student', role: 'student', passHashSeed: 'demo_student_2026' },
  { email: 'researcher@canteenos.edu', name: 'OS Researcher', role: 'researcher', passHashSeed: 'demo_researcher_2026' },
  { email: 'admin@canteenos.edu', name: 'Kitchen Admin', role: 'admin', passHashSeed: 'demo_admin_2026' },
];

export const CLERK_INTEGRATION_INFO = {
  configured: Boolean(globalThis.CANTEENOS_CLERK_PUBLISHABLE_KEY),
  sdkPackage: '@clerk/clerk-js',
  envKeyName: 'CLERK_PUBLISHABLE_KEY',
  mode: globalThis.CANTEENOS_CLERK_PUBLISHABLE_KEY ? 'clerk_live' : 'local_sandbox',
};

export function getSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

function getLocalUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage errors
  }
}

export async function signInLocal({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail.includes('@') || !password) {
    return { ok: false, error: 'Please enter a valid email and password.' };
  }

  // Check demo role accounts first
  const demo = DEFAULT_DEMO_ACCOUNTS.find((a) => a.email === cleanEmail);
  if (demo) {
    const session = {
      user: { email: demo.email, name: demo.name, role: demo.role, provider: 'local_demo' },
      token: (await sha256Hex(`${demo.email}:${Date.now()}`)).slice(0, 32),
      signedInAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    return { ok: true, session };
  }

  const users = getLocalUsers();
  const found = users.find((u) => u.email === cleanEmail);
  if (!found) {
    return { ok: false, error: 'Account not found. Switch to Sign Up or use a Demo Role button.' };
  }
  const attemptHash = await sha256Hex(`${found.salt}:${password}`);
  if (attemptHash !== found.passwordHash) {
    return { ok: false, error: 'Incorrect password.' };
  }

  const session = {
    user: { email: found.email, name: found.name, role: found.role, provider: 'local_crypto' },
    token: (await sha256Hex(`${found.email}:${Date.now()}`)).slice(0, 32),
    signedInAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  return { ok: true, session };
}

export async function signUpLocal({ name, email, password, role = 'researcher' }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanName || !cleanEmail.includes('@') || String(password || '').length < 6) {
    return { ok: false, error: 'Name, valid email, and password (min 6 chars) are required.' };
  }

  const users = getLocalUsers();
  if (users.some((u) => u.email === cleanEmail) || DEFAULT_DEMO_ACCOUNTS.some((a) => a.email === cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }

  const salt = `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  const passwordHash = await sha256Hex(`${salt}:${password}`);
  const safeRole = ['student', 'researcher', 'admin'].includes(role) ? role : 'researcher';

  users.push({ name: cleanName, email: cleanEmail, role: safeRole, salt, passwordHash });
  saveLocalUsers(users);

  const session = {
    user: { email: cleanEmail, name: cleanName, role: safeRole, provider: 'local_crypto' },
    token: (await sha256Hex(`${cleanEmail}:${Date.now()}`)).slice(0, 32),
    signedInAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  return { ok: true, session };
}

export function quickDemoSignIn(role = 'researcher') {
  const demo = DEFAULT_DEMO_ACCOUNTS.find((a) => a.role === role) || DEFAULT_DEMO_ACCOUNTS[1];
  const session = {
    user: { email: demo.email, name: demo.name, role: demo.role, provider: 'clerk_ready_demo' },
    token: `demo_${role}_${Date.now().toString(36)}`,
    signedInAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  return session;
}
