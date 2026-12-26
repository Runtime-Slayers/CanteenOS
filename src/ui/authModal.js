/**
 * CanteenOS Authentication Modal (Clerk-compatible RBAC + Local SHA-256 Auth)
 */

import { CLERK_INTEGRATION_INFO, clearSession, getSession, quickDemoSignIn, ROLES, signInLocal, signUpLocal } from '../core/auth.js';
import { showToast } from './app.js';

export function mountAuthModal({ onSessionChange }) {
  const modal = document.createElement('div');
  modal.id = 'auth-modal';
  modal.className = 'auth-backdrop';
  modal.hidden = true;
  document.body.appendChild(modal);

  let mode = 'signin';
  let errorMsg = '';

  function render() {
    const session = getSession();
    if (session) {
      const role = ROLES[session.user.role.toUpperCase()] || ROLES.STUDENT;
      modal.innerHTML = `
        <div class="auth-box">
          <div class="card-title"><span>Active Session</span><button class="bot-close" data-act="close">×</button></div>
          <div style="padding:12px;border-radius:10px;background:var(--card-2);border:1px solid var(--border);margin-bottom:14px;">
            <div style="font-weight:800;font-size:1rem;">${session.user.name}</div>
            <div style="font-size:0.8rem;color:#94a3b8;">${session.user.email}</div>
            <div style="margin-top:8px;"><span class="badge ${role.badge}">${role.label}</span> <span class="badge badge-muted">${session.user.provider}</span></div>
            <div style="font-size:0.72rem;color:#64748b;margin-top:8px;">Permissions: ${role.perms.join(', ')}</div>
          </div>
          <div class="btn-row" style="justify-content:space-between;">
            <button class="btn btn-red" data-act="signout">Sign Out</button>
            <button class="btn btn-primary" data-act="close">Continue</button>
          </div>
        </div>
      `;
    } else {
      modal.innerHTML = `
        <div class="auth-box">
          <div class="card-title">
            <span>${mode === 'signin' ? 'Sign In to CanteenOS' : 'Create CanteenOS Account'}</span>
            <button class="bot-close" data-act="close">×</button>
          </div>
          <div class="btn-row" style="margin-bottom:12px;">
            <button class="btn ${mode === 'signin' ? 'btn-primary' : 'btn-secondary'}" data-mode="signin">Sign In</button>
            <button class="btn ${mode === 'signup' ? 'btn-primary' : 'btn-secondary'}" data-mode="signup">Sign Up</button>
          </div>
          <form id="auth-form">
            ${mode === 'signup' ? `<div style="margin-bottom:10px;"><label class="field-label">Full Name</label><input type="text" id="auth-name" required placeholder="Alex Researcher"/></div>` : ''}
            <div style="margin-bottom:10px;"><label class="field-label">Email</label><input type="text" id="auth-email" required placeholder="researcher@canteenos.edu"/></div>
            <div style="margin-bottom:10px;"><label class="field-label">Password</label><input type="password" id="auth-pass" required placeholder="••••••••"/></div>
            ${mode === 'signup' ? `<div style="margin-bottom:12px;"><label class="field-label">Role</label><select id="auth-role"><option value="student">Student</option><option value="researcher" selected>Researcher</option><option value="admin">Kitchen Admin</option></select></div>` : ''}
            ${errorMsg ? `<div style="color:#ef4444;font-size:0.78rem;margin-bottom:10px;">${errorMsg}</div>` : ''}
            <button type="submit" class="btn btn-primary" style="width:100%;">${mode === 'signin' ? 'Sign In' : 'Create Account'}</button>
          </form>
          <div style="margin:14px 0 8px;font-size:0.73rem;color:#94a3b8;text-align:center;">Quick Demo Role Access (Zero Password)</div>
          <div class="btn-row" style="justify-content:center;">
            <button class="btn btn-blue" data-demo="student">Student</button>
            <button class="btn btn-green" data-demo="researcher">Researcher</button>
            <button class="btn btn-secondary" data-demo="admin">Admin</button>
          </div>
          <div style="margin-top:12px;font-size:0.7rem;color:#64748b;text-align:center;">
            Auth mode: <code>${CLERK_INTEGRATION_INFO.mode}</code> · Clerk SDK ready (<code>${CLERK_INTEGRATION_INFO.envKeyName}</code>)
          </div>
        </div>
      `;
    }

    modal.querySelectorAll('[data-act="close"]').forEach((b) => b.addEventListener('click', () => { modal.hidden = true; }));
    modal.querySelector('[data-act="signout"]')?.addEventListener('click', () => {
      clearSession();
      showToast('Signed out.');
      onSessionChange();
      render();
    });
    modal.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
      mode = b.dataset.mode;
      errorMsg = '';
      render();
    }));
    modal.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => {
      quickDemoSignIn(b.dataset.demo);
      showToast(`Signed in as ${b.dataset.demo.toUpperCase()}!`);
      onSessionChange();
      modal.hidden = true;
    }));
    modal.querySelector('#auth-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorMsg = '';
      const email = modal.querySelector('#auth-email').value;
      const password = modal.querySelector('#auth-pass').value;
      const res = mode === 'signin'
        ? await signInLocal({ email, password })
        : await signUpLocal({
            name: modal.querySelector('#auth-name').value,
            email,
            password,
            role: modal.querySelector('#auth-role').value,
          });
      if (!res.ok) {
        errorMsg = res.error;
        render();
        return;
      }
      showToast(`Welcome, ${res.session.user.name}!`);
      onSessionChange();
      modal.hidden = true;
    });
  }

  return {
    open() {
      modal.hidden = false;
      render();
    },
  };
}
