/**
 * CanteenOS v4.2 SPA Bootstrap, Accessible Tab Router, Auth & KernelBot Guide
 */

import { getSession, ROLES } from '../core/auth.js';
import { mountHomeView } from './homeView.js';
import { mountAtelierView } from './atelierView.js';
import { mountGreenStarView } from './greenStarView.js';
import { mountOrderSimView } from './orderSimView.js';
import { mountBenchmarkView } from './benchmarkView.js';
import { mountSyncDeadlockView } from './syncDeadlockView.js';
import { mountMemoryCacheView } from './memoryCacheView.js';
import { mountRoboticsView } from './roboticsView.js';
import { mountTheoryPaperView } from './theoryPaperView.js';
import { mountGuideBot } from './guideBot.js';
import { mountAuthModal } from './authModal.js';

let toastTimer;
export function showToast(msg, color = '#22c55e') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.style.background = color;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

const mounted = new Set();
let homeApi = null;
let authModal = null;
let guideBot = null;

function updateAuthButton() {
  const btn = document.getElementById('nav-auth-btn');
  if (!btn) return;
  const session = getSession();
  if (session) {
    const role = ROLES[session.user.role.toUpperCase()] || ROLES.STUDENT;
    btn.textContent = `${session.user.name.split(' ')[0]} · ${role.label}`;
    btn.className = 'btn btn-green';
  } else {
    btn.textContent = 'Sign In';
    btn.className = 'btn btn-secondary';
  }
  homeApi?.refresh();
}

function activateTab(tabId) {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabId}`);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (!mounted.has(tabId)) {
    mounted.add(tabId);
    const root = document.getElementById(`tab-${tabId}`);
    if (tabId === 'home') {
      homeApi = mountHomeView(root, {
        navigateTo: activateTab,
        openAuth: () => authModal.open(),
        openBot: (q) => guideBot.open(q),
      });
    } else if (tabId === 'atelier') mountAtelierView(root);
    else if (tabId === 'green') mountGreenStarView(root);
    else if (tabId === 'sim') mountOrderSimView(root);
    else if (tabId === 'bench') mountBenchmarkView(root);
    else if (tabId === 'sync') mountSyncDeadlockView(root);
    else if (tabId === 'mem') mountMemoryCacheView(root);
    else if (tabId === 'robot') mountRoboticsView(root);
    else if (tabId === 'theory') mountTheoryPaperView(root);
  }
}

authModal = mountAuthModal({ onSessionChange: updateAuthButton });
guideBot = mountGuideBot({
  navigateTo: activateTab,
  openAuth: () => authModal.open(),
});

document.getElementById('nav-auth-btn')?.addEventListener('click', () => authModal.open());
document.querySelectorAll('.nav-tab').forEach((btn) => {
  btn.addEventListener('click', () => activateTab(btn.dataset.tab));
});

updateAuthButton();
activateTab('home');
