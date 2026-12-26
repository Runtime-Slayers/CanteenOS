/**
 * CanteenOS Interactive Guide Bot ("KernelBot")
 * Floating context-aware assistant that guides users seamlessly through the app,
 * explains OS concepts, and triggers one-click navigation & lab actions.
 */

const KNOWLEDGE = [
  {
    keys: ['atelier', 'culinosavour', 'culinosavor', 'sonic', 'sound', 'flavordb', 'eu-14', 'allergen', 'green star', 'michelin'],
    reply: `Open the **Atelier** tab to unlock a Reserved Chair (\`CHAIR-A1\`, \`CHAIR-A2\`, \`CHAIR-A3\`), compose bespoke dishes with **culinosavour**, inspect FlavorDB2 Jaccard overlap, enforce **EU-14 Ring-0 Bio-Safety**, and audition live **Crossmodal Sonic Seasoning**! Check **Green Star** for the persistent \`node:sqlite\` WAL audit ledger.`,
    actions: [
      { label: 'Open Atelier', tab: 'atelier' },
      { label: 'Open Green Star', tab: 'green' },
    ],
  },
  {
    keys: ['tour', 'start', 'help', 'guide', 'how', 'overview'],
    reply: `Welcome to **CanteenOS v5.0 (Atelier Edition)**! Here is the fastest way to explore:\n1. **Atelier** — unlock a Reserved Chair & compose with \`culinosavour\` + Sonic Seasoning.\n2. **ChronoPass** — inspect exact slice-level multi-core Gantt & thermal parity.\n3. **Benchmarks** — run 30-trial Monte Carlo sweeps & export LaTeX/CSV.\n4. **Bio-Safety** — test Banker's safety, EU-14 Ring-0 rules & deadlock cycles.\n5. **Memory** — see Belady's anomaly live.\n6. **Robotics** — plan safe A* delivery paths with ISO/TS 15066 & E-STOP.\n7. **Green Star** — inspect the persistent \`node:sqlite\` WAL ledger.`,
    actions: [
      { label: 'Open Atelier', tab: 'atelier' },
      { label: 'ChronoPass', tab: 'sim' },
      { label: 'Green Star', tab: 'green' },
    ],
  },
  {
    keys: ['ca-a-srtf', 'novel', 'algorithm', 'aging', 'hysteresis', 'auto'],
    reply: `**CA-A-SRTF+ Auto** is our closed-loop scheduling algorithm. It combines nonlinear SLA-normalized aging (preventing starvation), warm-station thermal affinity (saving kJ energy), VIP SLA offset (4.0× faster VIP wait vs SRTF), and a hysteresis guard δ·c_s that blocks micro-preemption thrashing.`,
    actions: [
      { label: 'Compare in Benchmark Lab', tab: 'bench' },
      { label: 'View Formal Equations', tab: 'theory' },
    ],
  },
  {
    keys: ['banker', 'deadlock', 'wfg', 'semaphore', 'mutex', 'sync'],
    reply: `In **Sync & Banker's**, kitchen ovens, burners, prep stations, and plating passes are modeled as finite counting semaphores. Banker's Algorithm rejects requests that would leave an unsafe state, and Wait-For Graph DFS highlights circular waits in red.`,
    actions: [{ label: 'Open Sync & Banker\'s', tab: 'sync' }],
  },
  {
    keys: ['belady', 'memory', 'cache', 'lru', 'fifo', 'page'],
    reply: `In **Memory Cache**, ingredients share finite RAM staging frames. Click **Load Belady Sequence** to watch **FIFO** suffer more page faults when adding frames (3→4), while **LRU** and **Optimal** stay strictly monotonic!`,
    actions: [{ label: 'Open Memory Cache', tab: 'mem' }],
  },
  {
    keys: ['robot', 'hri', 'a*', 'astar', 'rover', 'estop', 'safety'],
    reply: `The **Robotics & HRI** arena runs 4-connected A* pathfinding from the Expedite Pass to customer tables while enforcing a 1.2 m/s safety cap, proximity slowdown around humans, and an instant **EMERGENCY STOP** button.`,
    actions: [{ label: 'Open Robotics Arena', tab: 'robot' }],
  },
  {
    keys: ['auth', 'login', 'sign', 'clerk', 'role', 'password'],
    reply: `Click **Sign In** in the top bar for Clerk-ready role-based authentication (Student / Researcher / Kitchen Admin). You can create a salted SHA-256 local account or use one-click demo roles.`,
    actions: [{ label: 'Open Sign In Modal', act: 'auth' }],
  },
  {
    keys: ['security', 'scan', 'virustotal', 'safe', 'hash', 'sha'],
    reply: `On the **Home** page, our VirusTotal-inspired **Payload Security Scanner** computes SHA-256 digests and checks uploaded JSON/URLs for XSS, prototype pollution, and accidental secret exposure before running them.`,
    actions: [{ label: 'Go to Scanner on Home', tab: 'home' }],
  },
  {
    keys: ['paper', 'latex', 'export', 'postman', 'api', 'huggingface', 'dataset'],
    reply: `Everything is publication-ready: export **LaTeX Booktabs / CSV / JSON** from Benchmark Lab, inspect our **OpenAPI 3.1 + Postman collection**, and run \`node server.mjs\` to serve live \`/api/v1/*\` endpoints.`,
    actions: [{ label: 'Theory & Artifacts', tab: 'theory' }],
  },
];

function matchReply(query) {
  const q = query.toLowerCase();
  for (const entry of KNOWLEDGE) {
    if (entry.keys.some((k) => q.includes(k))) return entry;
  }
  return {
    reply: `I can help you navigate **CanteenOS**! Try asking about **CA-A-SRTF+**, **Belady's anomaly**, **Banker's deadlock**, **Robotics A***, **Sign In / Clerk**, **Security Scan**, or **LaTeX / API export**.`,
    actions: [
      { label: 'Start Guided Tour', query: 'Start tour' },
      { label: 'Benchmark Lab', tab: 'bench' },
      { label: 'Robotics Arena', tab: 'robot' },
    ],
  };
}

function creatureSVG(size = 64, idPrefix = 'kp') {
  return `
    <svg class="creature-svg" width="${size}" height="${size}" viewBox="0 0 96 96" aria-hidden="true">
      <defs>
        <radialGradient id="${idPrefix}-body" cx="38%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#f7dfb0"/>
          <stop offset="55%" stop-color="#e5c17a"/>
          <stop offset="100%" stop-color="#b88d3f"/>
        </radialGradient>
        <radialGradient id="${idPrefix}-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#5ed6a5" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#5ed6a5" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <!-- Antenna -->
      <line x1="48" y1="22" x2="48" y2="10" stroke="#e5c17a" stroke-width="3" stroke-linecap="round"/>
      <circle class="creature-orb" cx="48" cy="9" r="5.5" fill="#5ed6a5"/>
      <circle cx="48" cy="9" r="10" fill="url(#${idPrefix}-glow)" opacity="0.5"/>
      <!-- Tiny Chef Toque -->
      <g class="creature-hat">
        <path d="M35 28 C33 19 42 15 48 18 C54 15 63 19 61 28 Z" fill="#f4efe6" stroke="#c99e4e" stroke-width="1.2"/>
        <rect x="35" y="25" width="26" height="5" rx="2" fill="#e6dccb" stroke="#c99e4e" stroke-width="1"/>
      </g>
      <!-- Little Floating Paws -->
      <ellipse class="creature-paw-l" cx="17" cy="59" rx="6" ry="8" fill="#e5c17a" stroke="#141215" stroke-width="2"/>
      <ellipse class="creature-paw-r" cx="79" cy="59" rx="6" ry="8" fill="#e5c17a" stroke="#141215" stroke-width="2"/>
      <!-- Round Plump Body -->
      <rect x="20" y="27" width="56" height="52" rx="26" fill="url(#${idPrefix}-body)" stroke="#2c2629" stroke-width="2.5"/>
      <!-- Visor Face Screen -->
      <rect x="27" y="38" width="42" height="27" rx="13" fill="#09090b" stroke="#3a3028" stroke-width="1.5"/>
      <!-- Rosy Cheeks -->
      <ellipse cx="34" cy="56" rx="4" ry="2.2" fill="#f87171" opacity="0.45"/>
      <ellipse cx="62" cy="56" rx="4" ry="2.2" fill="#f87171" opacity="0.45"/>
      <!-- Blinking Eye Group -->
      <g class="creature-eyes">
        <circle cx="40" cy="50" r="5" fill="#5ed6a5"/>
        <circle cx="56" cy="50" r="5" fill="#5ed6a5"/>
        <circle class="creature-pupil" cx="40" cy="50" r="2.2" fill="#09090b"/>
        <circle class="creature-pupil" cx="56" cy="50" r="2.2" fill="#09090b"/>
        <circle cx="41.4" cy="48.4" r="1.1" fill="#ffffff"/>
        <circle cx="57.4" cy="48.4" r="1.1" fill="#ffffff"/>
      </g>
      <!-- Happy Smile -->
      <path class="creature-mouth" d="M43 58 Q48 62.5 53 58" fill="none" stroke="#e5c17a" stroke-width="2" stroke-linecap="round"/>
      <!-- Little Feet -->
      <ellipse cx="36" cy="79" rx="7" ry="4" fill="#c99e4e" stroke="#141215" stroke-width="1.5"/>
      <ellipse cx="60" cy="79" rx="7" ry="4" fill="#c99e4e" stroke="#141215" stroke-width="1.5"/>
    </svg>
  `;
}

export function mountGuideBot({ navigateTo, openAuth }) {
  const wrap = document.createElement('div');
  wrap.className = 'bot-shell';
  wrap.innerHTML = `
    <div class="bot-drawer" id="bot-drawer" hidden>
      <div class="bot-header">
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="bot-mini-avatar">${creatureSVG(34, 'kpm')}</div>
          <div><strong>KernelPuff Guide</strong><span>Your CanteenOS Atelier companion</span></div>
        </div>
        <button class="bot-close" id="bot-close" aria-label="Close guide bot">×</button>
      </div>
      <div class="bot-messages" id="bot-messages"></div>
      <div class="bot-chips">
        <button class="bot-chip" data-q="Start tour">Tour</button>
        <button class="bot-chip" data-q="Atelier culinosavour">Atelier</button>
        <button class="bot-chip" data-q="Explain CA-A-SRTF+">CA-A-SRTF+</button>
        <button class="bot-chip" data-q="Belady anomaly">Belady</button>
        <button class="bot-chip" data-q="Robotics A*">Robotics</button>
      </div>
      <form class="bot-form" id="bot-form">
        <input type="text" id="bot-input" placeholder="Chat with KernelPuff..." autocomplete="off" />
        <button type="submit" class="btn btn-primary" style="padding:7px 12px;">Send</button>
      </form>
    </div>
    <div class="creature-dock">
      <div class="creature-bubble" id="creature-bubble">Psst! Tap me for a tour ✨</div>
      <button class="creature-btn" id="bot-fab" aria-label="Open KernelPuff interactive creature guide">
        ${creatureSVG(68, 'kpf')}
      </button>
    </div>
  `;
  document.body.appendChild(wrap);

  const drawer = wrap.querySelector('#bot-drawer');
  const msgs = wrap.querySelector('#bot-messages');
  const input = wrap.querySelector('#bot-input');
  const fab = wrap.querySelector('#bot-fab');
  const bubble = wrap.querySelector('#creature-bubble');

  // Eye-tracking pupils follow the user's cursor playfully
  document.addEventListener('mousemove', (e) => {
    const rect = fab.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const maxShift = 2.0;
    const ox = (dx / dist) * Math.min(maxShift, dist / 90);
    const oy = (dy / dist) * Math.min(maxShift, dist / 90);
    fab.querySelectorAll('.creature-pupil').forEach((p) => {
      p.style.transform = `translate(${ox.toFixed(2)}px, ${oy.toFixed(2)}px)`;
    });
  });

  function setMood(mood) {
    fab.classList.remove('mood-happy', 'mood-talk');
    if (mood) fab.classList.add(`mood-${mood}`);
  }

  function formatMD(text) {
    return text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/\n/g, '<br/>');
  }

  function addBotMsg(entry) {
    setMood('talk');
    setTimeout(() => setMood(null), 900);
    const div = document.createElement('div');
    div.className = 'bot-msg bot-msg-ai';
    const actionsHtml = (entry.actions || [])
      .map((a, i) => `<button class="bot-act-btn" data-ai="${i}">${a.label}</button>`)
      .join('');
    div.innerHTML = `<div>${formatMD(entry.reply)}</div>${actionsHtml ? `<div class="bot-actions">${actionsHtml}</div>` : ''}`;
    div.querySelectorAll('.bot-act-btn').forEach((btn) => {
      const a = entry.actions[Number(btn.dataset.ai)];
      btn.addEventListener('click', () => {
        if (a.tab) navigateTo(a.tab);
        else if (a.act === 'auth') openAuth();
        else if (a.query) send(a.query);
      });
    });
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function addUserMsg(text) {
    const div = document.createElement('div');
    div.className = 'bot-msg bot-msg-user';
    div.textContent = text;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function send(text) {
    const q = text.trim();
    if (!q) return;
    addUserMsg(q);
    addBotMsg(matchReply(q));
  }

  function open(initialQuery = null) {
    drawer.hidden = false;
    bubble.hidden = true;
    setMood('happy');
    if (!msgs.children.length) {
      addBotMsg(matchReply('tour'));
    }
    if (initialQuery) send(initialQuery);
  }

  fab.addEventListener('click', () => {
    if (drawer.hidden) open();
    else {
      drawer.hidden = true;
      bubble.hidden = false;
      setMood(null);
    }
  });
  wrap.querySelector('#bot-close').addEventListener('click', () => {
    drawer.hidden = true;
    bubble.hidden = false;
    setMood(null);
  });
  wrap.querySelectorAll('.bot-chip').forEach((c) => {
    c.addEventListener('click', () => send(c.dataset.q));
  });
  wrap.querySelector('#bot-form').addEventListener('submit', (e) => {
    e.preventDefault();
    send(input.value);
    input.value = '';
  });

  // Gentle contextual bubble whisper when idle
  const tips = [
    'Psst! Tap me for a tour ✨',
    'Try Atelier · CHAIR-A1!',
    'Hear sonic seasoning ♪',
    'Ask me about ChronoPass!',
  ];
  let tipIdx = 0;
  setInterval(() => {
    if (!drawer.hidden) return;
    tipIdx = (tipIdx + 1) % tips.length;
    bubble.textContent = tips[tipIdx];
  }, 6500);

  return { open };
}
