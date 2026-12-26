/**
 * KernelPuff v5.1 — Full-Body Animated Companion Creature & Smart Guide Bot
 * Research-grounded design:
 *   - Full-body rigged inline SVG (shadow, slate-denim trousers & loafers, botanical
 *     resort camp-collar shirt, articulating arms w/ wrist cord & wave, halo & orb)
 *   - Disney 12-Principles motion (squash & stretch breathing, anticipation, follow-through)
 *   - 6-State FSM: idle | curious | thinking | talk | celebrate | sleep
 *   - Spring-damped cursor gaze tracking (eyes + subtle head tilt)
 *   - Drag-to-roam physics with viewport bounds clamping
 *   - Real DOM Spotlight Guided Tour (gliding focus ring + Escape dismiss)
 *   - Global Cmd+K / Ctrl+K & Slash-Command Palette (/tour, /atelier, /voice, /badges...)
 *   - Optional Web Speech TTS narration + subtle Web Audio chime (respects user toggle)
 *   - Explorer Achievement Progress (localStorage) + prefers-reduced-motion + aria-live
 */

const STORAGE_PROGRESS = 'kernelpuff_explorer_v2';

const SLASH_COMMANDS = [
  { cmd: '/tour', desc: 'Launch live Spotlight Guided Tour across real UI tabs', act: 'tour' },
  { cmd: '/atelier', desc: 'Open Reserved-Chair Bespoke Atelier (culinosavour)', tab: 'atelier' },
  { cmd: '/chronopass', desc: 'Open 7-Stage ChronoPass v5 Multi-Core Scheduler', tab: 'sim' },
  { cmd: '/bench', desc: 'Open Q1 Benchmarks & 5×5 Sensitivity Heatmap', tab: 'bench' },
  { cmd: '/biosafety', desc: 'Open EU-14 Ring-0 Bio-Safety & Banker\'s Deadlock', tab: 'sync' },
  { cmd: '/memory', desc: 'Open Prep-Cache Memory & Belady Anomaly Detector', tab: 'mem' },
  { cmd: '/robotics', desc: 'Open A* Robotics & ISO/TS 15066 Safety Arena', tab: 'robot' },
  { cmd: '/greenstar', desc: 'Open Persistent node:sqlite WAL Green Star Ledger', tab: 'green' },
  { cmd: '/paper', desc: 'Open Formal Equations, Q1 Draft & API Links', tab: 'theory' },
  { cmd: '/auth', desc: 'Open Clerk-Ready RBAC Sign In Modal', act: 'auth' },
  { cmd: '/voice', desc: 'Toggle Web Speech TTS voice narration', act: 'voice' },
  { cmd: '/badges', desc: 'Show your Explorer progress & unlocked badges', act: 'badges' },
  { cmd: '/celebrate', desc: 'Trigger KernelPuff happy jump & sparkle burst', act: 'celebrate' },
  { cmd: '/sleep', desc: 'Let KernelPuff take a quick power nap', act: 'sleep' },
];

const TAB_TIPS = {
  home: 'Welcome back! Try /tour or tap the SHA-256 scanner below ✨',
  atelier: 'Unlock CHAIR-A1 to compose with culinosavour & hear sonic seasoning ♪',
  sim: '7 Escoffier stages loaded! Compare ChronoPass v5 vs SRTF on the Gantt.',
  bench: 'Hit "Compute 5×5 Heatmap" to see λ × δ hysteresis tradeoffs!',
  sync: 'Test a risky request or toggle the glowing WFG Deadlock Cycle!',
  mem: 'Click "Load Belady Sequence" to watch FIFO violate monotonicity!',
  robot: 'Slide humans closer to see ISO/TS 15066 throttle cobot speed!',
  green: 'Log a 38°C reading to trigger a real HACCP danger-zone alert in SQLite.',
  theory: 'All verified math, OpenAPI 3.1, Postman & HF dataset links live here!',
};

const TOUR_STEPS = [
  {
    selector: '.nav-tab[data-tab="atelier"]',
    tab: 'atelier',
    title: '1/6 · Reserved-Chair Bespoke Atelier',
    text: 'Token-gated culinary studio powered by Agensi culinosavour, FlavorDB2 Jaccard pairing, EU-14 Ring-0 Bio-Safety & Web Audio sonic seasoning.',
  },
  {
    selector: '.nav-tab[data-tab="sim"]',
    tab: 'sim',
    title: '2/6 · 7-Stage ChronoPass v5 Scheduler',
    text: 'Real-time multi-core scheduling across 7 Escoffier stages with Newton thermal-decay urgency & an exact slice-level Gantt chart.',
  },
  {
    selector: '.nav-tab[data-tab="bench"]',
    tab: 'bench',
    title: '3/6 · Reproducible Q1 Benchmark Lab',
    text: 'Deterministic Mulberry32 Monte Carlo sweeps (n=30, baseSeed=2026) with 95% CI, CDF curves, Radar chart, 5×5 heatmap & LaTeX export.',
  },
  {
    selector: '.nav-tab[data-tab="sync"]',
    tab: 'sync',
    title: '4/6 · Bio-Safety Ring-0 & Deadlock Lab',
    text: 'EU-14 allergen hard blocks, Banker\'s safe-state verification, and a glowing Wait-For Graph DFS cycle detector.',
  },
  {
    selector: '.nav-tab[data-tab="robot"]',
    tab: 'robot',
    title: '5/6 · A* Robotics & ISO/TS 15066 SSM',
    text: 'Autonomous delivery cobot routing with dynamic protective separation S_p and instant hardware E-STOP override.',
  },
  {
    selector: '#nav-auth-btn',
    tab: 'home',
    title: '6/6 · RBAC Auth & Security Scanner',
    text: 'Sign in with Clerk-ready demo roles (Student, Researcher, Admin) and try Cmd+K (Ctrl+K) anytime to command KernelPuff!',
  },
];

const KNOWLEDGE = [
  {
    keys: ['atelier', 'culinosavour', 'culinosavor', 'sonic', 'sound', 'flavordb', 'eu-14', 'allergen', 'green star', 'michelin'],
    reply: `Open **Atelier** to unlock \`CHAIR-A1 / A2 / A3\`, compose bespoke dishes with **culinosavour**, inspect FlavorDB2 Jaccard overlap, enforce **EU-14 Ring-0 Bio-Safety**, and audition live **Crossmodal Sonic Seasoning**! Check **Green Star** for the persistent \`node:sqlite\` WAL audit ledger.`,
    actions: [
      { label: 'Open Atelier', tab: 'atelier' },
      { label: 'Open Green Star', tab: 'green' },
    ],
  },
  {
    keys: ['tour', 'start', 'help', 'guide', 'how', 'overview'],
    reply: `I'm **KernelPuff v5.1** — your full-body CanteenOS companion! I can run a **Spotlight Tour**, jump via **Cmd+K / slash commands** (\`/atelier\`, \`/bench\`, \`/robotics\`), speak replies aloud (\`/voice\`), and track your **Explorer Badges** (\`/badges\`).`,
    actions: [
      { label: 'Launch Spotlight Tour', act: 'tour' },
      { label: 'Command Palette', act: 'palette' },
      { label: 'My Badges', act: 'badges' },
    ],
  },
  {
    keys: ['ca-a-srtf', 'chronopass', 'novel', 'algorithm', 'aging', 'hysteresis', 'auto'],
    reply: `**ChronoPass v5** achieves **67.77 ± 6.13s** mean wait (**−33.1% vs FCFS**) & **Jain's J = 0.7705**, while **CA-A-SRTF+ Auto** hits **30.14s VIP wait** (**−69.7%**) with nonlinear aging, thermal station affinity, and anti-thrashing hysteresis \`δ·c_s\`.`,
    actions: [
      { label: 'Open ChronoPass', tab: 'sim' },
      { label: 'Compare Benchmarks', tab: 'bench' },
    ],
  },
  {
    keys: ['banker', 'deadlock', 'wfg', 'semaphore', 'mutex', 'sync'],
    reply: `In **Bio-Safety & Banker's**, ovens, burners, prep stations & passes act as finite counting semaphores. Banker's blocks unsafe states, and Wait-For Graph DFS highlights circular waits in crimson.`,
    actions: [{ label: 'Open Bio-Safety', tab: 'sync' }],
  },
  {
    keys: ['belady', 'memory', 'cache', 'lru', 'fifo', 'page'],
    reply: `In **Memory Cache**, ingredients share finite RAM frames. Hit **Load Belady Sequence** to watch **FIFO** incur *more* page faults as frames increase (3 → 4), while **LRU** and **Optimal** stay monotonic!`,
    actions: [{ label: 'Open Memory Lab', tab: 'mem' }],
  },
  {
    keys: ['robot', 'hri', 'a*', 'astar', 'rover', 'estop', 'safety', '15066'],
    reply: `**Robotics** combines 4-connected A* pathfinding with **ISO/TS 15066 Speed and Separation Monitoring** ($S_p$), dynamically throttling cobot speed near humans plus an instant **E-STOP** button.`,
    actions: [{ label: 'Open Robotics Arena', tab: 'robot' }],
  },
  {
    keys: ['auth', 'login', 'sign', 'clerk', 'role', 'password'],
    reply: `Click **Sign In** for Clerk-ready RBAC auth (Student / Researcher / Kitchen Admin) with salted SHA-256 local accounts and one-click demo roles.`,
    actions: [{ label: 'Open Sign In', act: 'auth' }],
  },
  {
    keys: ['paper', 'latex', 'export', 'postman', 'api', 'huggingface', 'dataset'],
    reply: `Everything is publication-ready: export **LaTeX Booktabs / CSV / JSON** from Benchmarks, inspect **OpenAPI 3.1 (16 routes)** & **Postman v2.1**, and check the **Hugging Face Dataset Card**.`,
    actions: [{ label: 'Theory & Artifacts', tab: 'theory' }],
  },
];

function matchReply(query) {
  const q = query.toLowerCase();
  for (const entry of KNOWLEDGE) {
    if (entry.keys.some((k) => q.includes(k))) return entry;
  }
  return {
    reply: `Try asking about **ChronoPass v5**, **culinosavour**, **EU-14**, **Belady**, **Banker's**, **ISO/TS 15066**, or type **\`/\`** (or press **\`Cmd+K\`**) for quick commands!`,
    actions: [
      { label: 'Launch Spotlight Tour', act: 'tour' },
      { label: 'Open Command Palette', act: 'palette' },
    ],
  };
}

/**
 * KernelPuff v5.1 — Clean Botanical Resort Couture
 *
 * Pure, uncluttered fashion inspired directly by the user's botanical camp-collar
 * shirt with scattered crimson brush-dashes, styled with the Agensi Synaesthetic
 * Color Palette & WCAG Auditor palette:
 *   - Sunlit Palm Ochre (#EFCF8B · 13.19:1 AAA on #0B090C)
 *   - Terracotta Coral Leaf (#E39E72 · 8.88:1 AAA)
 *   - Crimson Brush-Dash (#FF4F6F · 6.23:1 AA)
 *   - Botanical Sage-Celadon (#7CE4C4 · 12.99:1 AAA)
 *   - Espresso Night Canvas (#0B090C) & Washed Slate Denim (#436574)
 */
function fullBodySVG(size = 112, idPrefix = 'kp5') {
  return `
    <svg class="kp-svg" width="${size}" height="${Math.round(size * 1.32)}" viewBox="0 0 156 206" aria-hidden="true">
      <defs>
        <!-- Seamless Botanical Tapestry Print inspired by user's resort camp shirt -->
        <pattern id="${idPrefix}-botanical" patternUnits="userSpaceOnUse" width="32" height="32">
          <rect width="32" height="32" fill="#E4D1AC"/>
          <line x1="0" y1="7" x2="32" y2="7" stroke="#D3BD93" stroke-width="0.45" opacity="0.5"/>
          <line x1="0" y1="21" x2="32" y2="21" stroke="#D3BD93" stroke-width="0.45" opacity="0.5"/>
          <line x1="11" y1="0" x2="11" y2="32" stroke="#D3BD93" stroke-width="0.35" opacity="0.45"/>

          <path d="M2 15 Q5 7 12 9 Q9 15 2 15 Z" fill="#3D4E45"/>
          <path d="M21 29 Q24 20 31 22 Q27 28 21 29 Z" fill="#4E6053"/>
          <path d="M18 4 Q24 2 27 8 Q21 10 18 4 Z" fill="#3D4E45"/>

          <g transform="translate(8, 22)">
            <path d="M0 0 L-7 -9 L-3 -10 L0 -2 L1 -11 L5 -9 L2 -2 L8 -7 L9 -4 Z" fill="#F2CF83"/>
            <path d="M0 0 L-5 -8 M0 0 L1 -10 M0 0 L6 -6" stroke="#9D7838" stroke-width="0.55"/>
          </g>
          <g transform="translate(26, 13)">
            <path d="M0 0 L-5 -7 L-2 -8 L0 -1 L2 -8 L5 -6 L1 0 Z" fill="#EBC475"/>
          </g>

          <g transform="translate(18, 17) rotate(14)">
            <path d="M0 -8 C4 -6 5 -2 4 3 C3 6 1 8 0 8 C-2 8 -4 5 -4 1 C-4 -3 -2 -7 0 -8 Z" fill="#DE9064"/>
            <path d="M0 -7 L0 7 M0 -3 L3 -4 M0 0 L-3 -1 M0 3 L3 2" stroke="#9E5634" stroke-width="0.5" fill="none"/>
          </g>

          <path d="M6 12 A6 6 0 0 1 18 12 Z" fill="#6F4B2A"/>
          <circle cx="9" cy="10" r="0.7" fill="#F2D492"/>
          <circle cx="12" cy="8.5" r="0.75" fill="#F2D492"/>
          <circle cx="15" cy="10" r="0.7" fill="#F2D492"/>
          <circle cx="11" cy="11" r="0.6" fill="#E4D1AC"/>
          <circle cx="13.5" cy="10.8" r="0.6" fill="#E4D1AC"/>

          <path d="M0 30 A5 5 0 0 1 9 30 Z" fill="#5D3E22"/>
          <circle cx="3" cy="28" r="0.6" fill="#F2D492"/>
          <circle cx="6" cy="28.3" r="0.6" fill="#F2D492"/>

          <path d="M23 19 Q27 16 30 20" stroke="#6E7E63" stroke-width="1.2" fill="none" stroke-linecap="round"/>
          <path d="M2 5 Q6 1 10 4" stroke="#6E7E63" stroke-width="1.1" fill="none" stroke-linecap="round"/>
          <circle cx="15" cy="27" r="0.7" fill="#6F4B2A" opacity="0.7"/>
          <circle cx="18" cy="25" r="0.6" fill="#4E6053" opacity="0.75"/>
          <circle cx="29" cy="4" r="0.65" fill="#B6714A" opacity="0.7"/>
          <circle cx="14" cy="2" r="0.6" fill="#4E6053" opacity="0.65"/>
        </pattern>

        <linearGradient id="${idPrefix}-cloth-shade" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#2A1D12" stop-opacity="0.34"/>
          <stop offset="18%" stop-color="#FFFFFF" stop-opacity="0.06"/>
          <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.03"/>
          <stop offset="82%" stop-color="#2A1D12" stop-opacity="0.08"/>
          <stop offset="100%" stop-color="#1E140C" stop-opacity="0.36"/>
        </linearGradient>

        <linearGradient id="${idPrefix}-espresso" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stop-color="#2D2324"/>
          <stop offset="52%" stop-color="#181416"/>
          <stop offset="100%" stop-color="#0B090C"/>
        </linearGradient>
        <linearGradient id="${idPrefix}-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF0C9"/>
          <stop offset="48%" stop-color="#EFCF8B"/>
          <stop offset="100%" stop-color="#B18548"/>
        </linearGradient>
        <linearGradient id="${idPrefix}-denim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#608697"/>
          <stop offset="55%" stop-color="#436574"/>
          <stop offset="100%" stop-color="#263B45"/>
        </linearGradient>
        <radialGradient id="${idPrefix}-porcelain" cx="35%" cy="24%" r="76%">
          <stop offset="0%" stop-color="#FFFBF6"/>
          <stop offset="58%" stop-color="#EFE4D7"/>
          <stop offset="100%" stop-color="#C8B4A7"/>
        </radialGradient>
        <radialGradient id="${idPrefix}-celadon-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#A6FFDF" stop-opacity="0.95"/>
          <stop offset="55%" stop-color="#7CE4C4" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="#7CE4C4" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${idPrefix}-visor" cx="50%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#2A2022"/>
          <stop offset="68%" stop-color="#0E0B0E"/>
          <stop offset="100%" stop-color="#050406"/>
        </radialGradient>
        <linearGradient id="${idPrefix}-gloss" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFEAC2" stop-opacity="0.32"/>
          <stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
        </linearGradient>
        <radialGradient id="${idPrefix}-blush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FF6B85" stop-opacity="0.58"/>
          <stop offset="100%" stop-color="#FF6B85" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${idPrefix}-floor" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#EFCF8B" stop-opacity="0.28"/>
          <stop offset="54%" stop-color="#000000" stop-opacity="0.52"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
        <filter id="${idPrefix}-softglow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.7" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <clipPath id="${idPrefix}-visor-clip">
          <rect x="41" y="64" width="74" height="46" rx="22"/>
        </clipPath>
        <clipPath id="${idPrefix}-shirt-clip">
          <path d="M46 113 C52 108 104 108 110 113 L113 161 Q78 166 43 161 Z"/>
        </clipPath>
      </defs>

      <ellipse class="kp-shadow" cx="78" cy="190" rx="38" ry="8.5" fill="url(#${idPrefix}-floor)"/>

      <g class="kp-rig">
        <!-- Washed Slate-Denim Tailored Trousers + Espresso-Gold Loafers -->
        <g class="kp-legs">
          <g class="kp-leg-l">
            <path d="M51 159 L75 159 L73 180 L53 180 Z" fill="url(#${idPrefix}-denim)" stroke="#233740" stroke-width="0.6"/>
            <line x1="63" y1="163" x2="63" y2="178" stroke="#7AA1B2" stroke-width="0.65" opacity="0.55"/>
            <path d="M48 182 C48 176 55 173 63 173 C69 173 73 176.5 73 182 C73 186.5 68 188.5 58.5 188.5 C51.5 188.5 48 185.5 48 182 Z" fill="url(#${idPrefix}-espresso)"/>
            <path d="M50 181.5 C52 178 57 177 62 178 C60 182 55 185 50.5 183.5 Z" fill="url(#${idPrefix}-gold)"/>
            <rect x="51" y="186.5" width="20" height="2.2" rx="1.1" fill="#7CE4C4"/>
          </g>
          <g class="kp-leg-r">
            <path d="M81 159 L105 159 L103 180 L83 180 Z" fill="url(#${idPrefix}-denim)" stroke="#233740" stroke-width="0.6"/>
            <line x1="93" y1="163" x2="93" y2="178" stroke="#7AA1B2" stroke-width="0.65" opacity="0.55"/>
            <path d="M83 182 C83 176.5 87 173 93 173 C101 173 108 176 108 182 C108 185.5 104.5 188.5 97.5 188.5 C88 188.5 83 186.5 83 182 Z" fill="url(#${idPrefix}-espresso)"/>
            <path d="M106 181.5 C104 178 99 177 94 178 C96 182 101 185 105.5 183.5 Z" fill="url(#${idPrefix}-gold)"/>
            <rect x="85" y="186.5" width="20" height="2.2" rx="1.1" fill="#7CE4C4"/>
          </g>
        </g>

        <!-- Clean Tailored Botanical Camp-Collar Short-Sleeve Shirt -->
        <g class="kp-torso">
          <!-- Left Short Sleeve -->
          <g>
            <path d="M47 113 L30 120 L33 139 L47 135 Z" fill="url(#${idPrefix}-botanical)" stroke="#6F4B2A" stroke-width="0.8"/>
            <path d="M47 113 L30 120 L33 139 L47 135 Z" fill="url(#${idPrefix}-cloth-shade)"/>
            <line x1="30.5" y1="137.5" x2="46.5" y2="133.5" stroke="#5A3D22" stroke-width="0.9" opacity="0.7"/>
            <rect x="34" y="129.5" width="9" height="2.3" rx="0.8" fill="#EE3558" transform="rotate(-10 38.5 130.6)"/>
            <rect x="35" y="129.8" width="4.5" height="0.7" rx="0.35" fill="#FF8AA0" opacity="0.75" transform="rotate(-10 38.5 130.6)"/>
          </g>
          <!-- Right Short Sleeve -->
          <g>
            <path d="M109 113 L126 120 L123 139 L109 135 Z" fill="url(#${idPrefix}-botanical)" stroke="#6F4B2A" stroke-width="0.8"/>
            <path d="M109 113 L126 120 L123 139 L109 135 Z" fill="url(#${idPrefix}-cloth-shade)"/>
            <line x1="125.5" y1="137.5" x2="109.5" y2="133.5" stroke="#5A3D22" stroke-width="0.9" opacity="0.7"/>
            <rect x="113" y="127" width="8.5" height="2.2" rx="0.8" fill="#EE3558" transform="rotate(8 117.2 128)"/>
            <rect x="114" y="127.3" width="4" height="0.7" rx="0.35" fill="#FF8AA0" opacity="0.75" transform="rotate(8 117.2 128)"/>
          </g>

          <!-- Main Boxy Camp Shirt Body with Clean Stitched Hem -->
          <path d="M46 113 C52 108 104 108 110 113 L113 161 Q78 166 43 161 Z" fill="url(#${idPrefix}-botanical)" stroke="#6F4B2A" stroke-width="0.9"/>
          <path d="M46 113 C52 108 104 108 110 113 L113 161 Q78 166 43 161 Z" fill="url(#${idPrefix}-cloth-shade)"/>
          <path d="M44 158.8 Q78 163.8 112 158.8" fill="none" stroke="#5A3D22" stroke-width="0.75" stroke-dasharray="2.2 1.4" opacity="0.65"/>

          <!-- Scattered Signature Crimson Brush-Dashes (clean balanced composition) -->
          <g clip-path="url(#${idPrefix}-shirt-clip)">
            <rect x="49" y="127" width="9.5" height="2.3" rx="0.7" fill="#EE3558" transform="rotate(-3 53.7 128.1)"/>
            <rect x="50" y="127.3" width="4.5" height="0.65" rx="0.3" fill="#FF92A6" opacity="0.8" transform="rotate(-3 53.7 128.1)"/>
            <rect x="88" y="131" width="10" height="2.3" rx="0.7" fill="#F23B5C" transform="rotate(2 93 132.1)"/>
            <rect x="89" y="131.3" width="4.8" height="0.65" rx="0.3" fill="#FF92A6" opacity="0.8" transform="rotate(2 93 132.1)"/>
            <rect x="56" y="149.5" width="9.5" height="2.3" rx="0.7" fill="#EE3558" transform="rotate(-2 60.7 150.6)"/>
            <rect x="57" y="149.8" width="4.4" height="0.65" rx="0.3" fill="#FF92A6" opacity="0.8" transform="rotate(-2 60.7 150.6)"/>
            <rect x="94" y="148" width="8.5" height="2.2" rx="0.7" fill="#F23B5C" transform="rotate(3 98.2 149.1)"/>
            <rect x="99" y="119.5" width="7.2" height="2" rx="0.6" fill="#EE3558" transform="rotate(4 102.6 120.5)"/>
          </g>

          <!-- Center Button Placket + 3 Champagne-Gold Buttons -->
          <rect x="75" y="125" width="6" height="37" fill="#E6D2AB" fill-opacity="0.72" stroke="#9D7838" stroke-width="0.55"/>
          <circle cx="78" cy="133.5" r="1.45" fill="url(#${idPrefix}-gold)" stroke="#6F4B2A" stroke-width="0.45"/>
          <circle cx="78" cy="144" r="1.45" fill="url(#${idPrefix}-gold)" stroke="#6F4B2A" stroke-width="0.45"/>
          <circle cx="78" cy="154.5" r="1.45" fill="url(#${idPrefix}-gold)" stroke="#6F4B2A" stroke-width="0.45"/>

          <!-- Open V-Neckline + Fine Gold Chain & Blank Brushed-Gold Pendant -->
          <path d="M64 111 L78 128.5 L92 111 Z" fill="#C9A286" stroke="#8A6145" stroke-width="0.55"/>
          <path d="M67 111.5 L78 123.5 L89 111.5" fill="none" stroke="url(#${idPrefix}-gold)" stroke-width="1.25" stroke-linecap="round"/>
          <rect x="75.7" y="122.4" width="4.6" height="6.1" rx="0.9" fill="url(#${idPrefix}-gold)" stroke="#6F4B2A" stroke-width="0.45"/>
          <line x1="76.9" y1="123.8" x2="76.9" y2="127" stroke="#FFF8DE" stroke-width="0.6" opacity="0.75"/>

          <!-- Folded Notched Camp / Cuban Collar Lapels -->
          <path d="M64 111 L52 117 L59 125 L69 120 L74 126 Z" fill="url(#${idPrefix}-botanical)" stroke="#6F4B2A" stroke-width="0.8"/>
          <path d="M92 111 L104 117 L97 125 L87 120 L82 126 Z" fill="url(#${idPrefix}-botanical)" stroke="#6F4B2A" stroke-width="0.8"/>
          <rect x="57" y="116" width="5.5" height="1.6" rx="0.5" fill="#EE3558" transform="rotate(-14 59.7 116.8)"/>
        </g>

        <!-- Clean Left Floating Mitten w/ Woven Gold Wrist Cord Bracelet -->
        <g class="kp-arm-l">
          <ellipse cx="30" cy="144" rx="9.5" ry="11" fill="url(#${idPrefix}-porcelain)" transform="rotate(-14 30 144)"/>
          <path d="M23.5 137.5 Q31 135.5 37.5 137.5" fill="none" stroke="url(#${idPrefix}-gold)" stroke-width="2.1" stroke-linecap="round" transform="rotate(-14 30.5 137.5)"/>
          <circle cx="31" cy="136.8" r="1.15" fill="#FF4F6F"/>
        </g>

        <!-- Clean Right Floating Mitten w/ Minimal Gold Cuff -->
        <g class="kp-arm-r">
          <ellipse cx="126" cy="126" rx="9.5" ry="11" fill="url(#${idPrefix}-porcelain)" transform="rotate(24 126 126)"/>
          <ellipse cx="123.2" cy="131.5" rx="7.8" ry="2.2" fill="url(#${idPrefix}-gold)" transform="rotate(24 123.2 131.5)"/>
        </g>

        <!-- Head & Clean Minimal Golden Halo -->
        <g class="kp-head">
          <g class="kp-hat">
            <ellipse cx="78" cy="40" rx="28" ry="6.2" fill="none" stroke="url(#${idPrefix}-gold)" stroke-width="2.2" opacity="0.92" transform="rotate(-5 78 40)"/>
            <circle class="kp-orb-glow" cx="78" cy="31" r="9" fill="url(#${idPrefix}-celadon-glow)" opacity="0.65"/>
            <circle class="kp-orb" cx="78" cy="31" r="3.2" fill="#7CE4C4"/>
          </g>

          <rect x="27" y="75" width="11" height="24" rx="5.5" fill="url(#${idPrefix}-gold)"/>
          <rect x="118" y="75" width="11" height="24" rx="5.5" fill="url(#${idPrefix}-gold)"/>
          <circle cx="32.5" cy="87" r="2.3" fill="#7CE4C4"/>
          <circle cx="123.5" cy="87" r="2.3" fill="#7CE4C4"/>

          <rect x="33" y="51" width="90" height="65" rx="32" fill="url(#${idPrefix}-porcelain)"/>
          <rect x="39" y="62" width="78" height="50" rx="24" fill="url(#${idPrefix}-gold)" opacity="0.88"/>
          <rect x="41" y="64" width="74" height="46" rx="22" fill="url(#${idPrefix}-visor)"/>

          <g clip-path="url(#${idPrefix}-visor-clip)">
            <path d="M34 62 L82 54 L62 114 L30 114 Z" fill="url(#${idPrefix}-gloss)"/>
            <ellipse cx="100" cy="70" rx="14" ry="5" fill="#FFFFFF" opacity="0.12" transform="rotate(18 100 70)"/>
            <path d="M49 72 L49 69 L52 69 M107 72 L107 69 L104 69" fill="none" stroke="#E39E72" stroke-width="0.9" opacity="0.55"/>
            <ellipse cx="54" cy="96" rx="10" ry="6" fill="url(#${idPrefix}-blush)"/>
            <ellipse cx="102" cy="96" rx="10" ry="6" fill="url(#${idPrefix}-blush)"/>

            <g class="kp-eyes-open" filter="url(#${idPrefix}-softglow)">
              <rect class="kp-pupil" x="56" y="76" width="13" height="17" rx="6.5" fill="#7CE4C4"/>
              <rect class="kp-pupil" x="87" y="76" width="13" height="17" rx="6.5" fill="#7CE4C4"/>
              <circle class="kp-shine" cx="60.5" cy="80.5" r="2.7" fill="#FFFFFF"/>
              <circle class="kp-shine" cx="91.5" cy="80.5" r="2.7" fill="#FFFFFF"/>
              <circle class="kp-shine" cx="64.5" cy="87.5" r="1.2" fill="#FFFFFF" opacity="0.85"/>
              <circle class="kp-shine" cx="95.5" cy="87.5" r="1.2" fill="#FFFFFF" opacity="0.85"/>
            </g>
            <g class="kp-eyes-happy" filter="url(#${idPrefix}-softglow)">
              <path d="M54 87 Q62.5 74 71 87" fill="none" stroke="#7CE4C4" stroke-width="4.4" stroke-linecap="round"/>
              <path d="M85 87 Q93.5 74 102 87" fill="none" stroke="#7CE4C4" stroke-width="4.4" stroke-linecap="round"/>
            </g>
            <g class="kp-eyes-sleep">
              <path d="M55 85 Q62.5 90 70 85" fill="none" stroke="#E39E72" stroke-width="3.2" stroke-linecap="round"/>
              <path d="M86 85 Q93.5 90 101 85" fill="none" stroke="#E39E72" stroke-width="3.2" stroke-linecap="round"/>
            </g>
            <path class="kp-mouth" d="M72 97 Q78 102.5 84 97" fill="none" stroke="#EFCF8B" stroke-width="2.6" stroke-linecap="round"/>
          </g>
        </g>

        <g class="kp-sparkles">
          <text x="16" y="54" font-size="16" fill="#EFCF8B">✦</text>
          <text x="128" y="48" font-size="17" fill="#7CE4C4">✦</text>
          <text x="126" y="150" font-size="13" fill="#FF4F6F">✧</text>
        </g>
        <g class="kp-zzz">
          <text x="114" y="42" font-size="13" font-weight="800" fill="#E39E72">z</text>
          <text x="125" y="28" font-size="17" font-weight="800" fill="#EFCF8B">Z</text>
        </g>
      </g>
    </svg>
  `;
}

function playChime(type = 'pop') {
  try {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = 'sine';
    const freqs = type === 'celebrate' ? [523, 659, 784] : [440, 587];
    osc.frequency.setValueAtTime(freqs[0], now);
    if (freqs[1]) osc.frequency.exponentialRampToValueAtTime(freqs[1], now + 0.08);
    if (freqs[2]) osc.frequency.exponentialRampToValueAtTime(freqs[2], now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
    setTimeout(() => ctx.close?.(), 400);
  } catch {
    // ignore audio block
  }
}

export function mountGuideBot({ navigateTo, openAuth }) {
  const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let voiceEnabled = false;
  let idleTimer = null;
  let tourIdx = -1;
  let minimized = false;

  // Persistent Explorer Progress
  let progress = { visited: ['home'], chatted: false, toured: false };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_PROGRESS) || 'null');
    if (saved && Array.isArray(saved.visited)) progress = saved;
  } catch {
    // ignore storage errors
  }
  function saveProgress() {
    try { localStorage.setItem(STORAGE_PROGRESS, JSON.stringify(progress)); } catch { /* ignore */ }
  }

  // Build root DOM (bot shell + spotlight overlay + Cmd+K command palette)
  const wrap = document.createElement('div');
  wrap.className = 'bot-shell';
  wrap.innerHTML = `
    <div class="bot-drawer" id="bot-drawer" role="dialog" aria-label="KernelPuff Guide" hidden>
      <div class="bot-header">
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="bot-mini-avatar">${fullBodySVG(36, 'kpm2')}</div>
          <div>
            <strong>KernelPuff v5.1</strong>
            <span id="kp-status-line">Interactive Companion · <span id="kp-badge-ct">${progress.visited.length}/9</span> labs</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:4px;">
          <button class="kp-icon-btn" id="kp-palette-btn" title="Command Palette (Cmd+K)" aria-label="Open Command Palette">⌘K</button>
          <button class="kp-icon-btn" id="kp-voice-btn" title="Toggle Voice TTS" aria-label="Toggle voice narration">🔇</button>
          <button class="kp-icon-btn" id="kp-min-btn" title="Minimize mascot" aria-label="Minimize mascot">–</button>
          <button class="bot-close" id="bot-close" aria-label="Close guide bot">×</button>
        </div>
      </div>
      <div class="bot-messages" id="bot-messages" aria-live="polite"></div>
      <div class="bot-chips">
        <button class="bot-chip" data-act="tour">✨ Spotlight Tour</button>
        <button class="bot-chip" data-q="Atelier culinosavour">Atelier</button>
        <button class="bot-chip" data-q="ChronoPass">ChronoPass</button>
        <button class="bot-chip" data-q="Belady">Belady</button>
        <button class="bot-chip" data-act="badges">🏆 Badges</button>
      </div>
      <form class="bot-form" id="bot-form">
        <input type="text" id="bot-input" placeholder="Ask or type /command..." autocomplete="off" />
        <button type="submit" class="btn btn-primary" style="padding:7px 12px;">Send</button>
      </form>
    </div>

    <div class="creature-dock" id="creature-dock">
      <div class="creature-bubble" id="creature-bubble" aria-live="polite">Psst! Tap me or hit ⌘K ✨</div>
      <button class="creature-btn kp-state-idle" id="bot-fab" aria-label="Open KernelPuff interactive full-body guide">
        ${fullBodySVG(104, 'kpf2')}
      </button>
      <button class="kp-restore-fab" id="kp-restore-fab" hidden aria-label="Restore KernelPuff mascot">✨ KernelPuff</button>
    </div>
  `;
  document.body.appendChild(wrap);

  // Spotlight Tour Overlay
  const spotlight = document.createElement('div');
  spotlight.className = 'kp-spotlight';
  spotlight.hidden = true;
  spotlight.innerHTML = `
    <div class="kp-spot-ring" id="kp-spot-ring"></div>
    <div class="kp-spot-card" id="kp-spot-card" role="dialog" aria-label="Guided tour step">
      <div style="font-size:0.72rem;font-weight:800;color:var(--accent);text-transform:uppercase;letter-spacing:0.08em;" id="kp-spot-title"></div>
      <p style="font-size:0.83rem;color:var(--text);margin:6px 0 12px;line-height:1.5;" id="kp-spot-text"></p>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <button class="btn btn-secondary" style="padding:5px 10px;font-size:0.74rem;" id="kp-spot-skip">Skip (Esc)</button>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-secondary" style="padding:5px 10px;font-size:0.74rem;" id="kp-spot-prev">← Back</button>
          <button class="btn btn-primary" style="padding:5px 12px;font-size:0.74rem;" id="kp-spot-next">Next →</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(spotlight);

  // Command Palette Modal (Cmd+K / Ctrl+K)
  const palette = document.createElement('div');
  palette.className = 'auth-backdrop';
  palette.id = 'kp-palette-modal';
  palette.hidden = true;
  palette.innerHTML = `
    <div class="kp-palette-box" role="dialog" aria-label="KernelPuff Command Palette">
      <input type="text" id="kp-palette-input" placeholder="Type a command (/tour, /atelier, /robotics, /voice)..." autocomplete="off" />
      <div class="kp-palette-list" id="kp-palette-list"></div>
    </div>
  `;
  document.body.appendChild(palette);

  const drawer = wrap.querySelector('#bot-drawer');
  const msgs = wrap.querySelector('#bot-messages');
  const input = wrap.querySelector('#bot-input');
  const fab = wrap.querySelector('#bot-fab');
  const bubble = wrap.querySelector('#creature-bubble');
  const voiceBtn = wrap.querySelector('#kp-voice-btn');
  const badgeCt = wrap.querySelector('#kp-badge-ct');
  const restoreBtn = wrap.querySelector('#kp-restore-fab');

  // ── Finite State Machine (idle | curious | thinking | talk | celebrate | sleep)
  let currentMood = 'idle';
  let moodRevert = null;

  function setMood(mood, durationMs = 0) {
    currentMood = mood;
    fab.classList.remove('kp-state-idle', 'kp-state-curious', 'kp-state-thinking', 'kp-state-talk', 'kp-state-celebrate', 'kp-state-sleep');
    fab.classList.add(`kp-state-${mood}`);
    clearTimeout(moodRevert);
    if (durationMs > 0) {
      moodRevert = setTimeout(() => setMood('idle'), durationMs);
    }
  }

  function resetSleepTimer() {
    if (currentMood === 'sleep') setMood('idle');
    clearTimeout(idleTimer);
    if (!reducedMotion) {
      idleTimer = setTimeout(() => {
        if (drawer.hidden && spotlight.hidden) {
          setMood('sleep');
          whisper('Zzz… nudge me anytime!');
        }
      }, 28000);
    }
  }

  function whisper(text) {
    if (minimized || !drawer.hidden) return;
    bubble.textContent = text;
    bubble.hidden = false;
  }

  function speakText(text) {
    if (!voiceEnabled || !globalThis.speechSynthesis) return;
    try {
      globalThis.speechSynthesis.cancel();
      const clean = text.replace(/\*\*|`/g, '').replace(/\n/g, '. ');
      const u = new SpeechSynthesisUtterance(clean);
      u.rate = 1.04;
      u.pitch = 1.1;
      globalThis.speechSynthesis.speak(u);
    } catch {
      // ignore TTS errors
    }
  }

  // ── Spring-Damped Cursor Gaze Tracking (Eyes + Subtle Head Tilt)
  if (!reducedMotion) {
    document.addEventListener('mousemove', (e) => {
      resetSleepTimer();
      const rect = fab.getBoundingClientRect();
      if (!rect.width) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.38;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const shift = Math.min(2.3, dist / 95);
      const ox = (dx / dist) * shift;
      const oy = (dy / dist) * shift;
      fab.querySelectorAll('.kp-pupil').forEach((p) => {
        p.style.transform = `translate(${ox.toFixed(2)}px, ${oy.toFixed(2)}px)`;
      });
      const head = fab.querySelector('.kp-head');
      if (head) {
        const tilt = Math.max(-5, Math.min(5, dx / 130));
        head.style.transform = `rotate(${tilt.toFixed(2)}deg)`;
      }
    });
  }

  // ── Hover Curious State
  fab.addEventListener('mouseenter', () => {
    resetSleepTimer();
    if (currentMood === 'idle') setMood('curious');
  });
  fab.addEventListener('mouseleave', () => {
    if (currentMood === 'curious') setMood('idle');
  });

  // ── Drag-to-Roam Physics (keeps mascot inside viewport)
  let dragging = false;
  let moved = false;
  let startX = 0, startY = 0, offsetX = 0, offsetY = 0;
  fab.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX - offsetX;
    startY = e.clientY - offsetY;
  });
  document.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const nx = e.clientX - startX;
    const ny = e.clientY - startY;
    if (Math.hypot(nx - offsetX, ny - offsetY) > 6) moved = true;
    offsetX = Math.max(-window.innerWidth + 140, Math.min(20, nx));
    offsetY = Math.max(-window.innerHeight + 180, Math.min(10, ny));
    wrap.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
  });
  document.addEventListener('pointerup', () => {
    dragging = false;
  });

  // ── Messaging
  function formatMD(text) {
    return text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/\n/g, '<br/>');
  }

  function addBotMsg(entry) {
    setMood('talk', 1100);
    if (voiceEnabled) speakText(entry.reply);
    const div = document.createElement('div');
    div.className = 'bot-msg bot-msg-ai';
    const actionsHtml = (entry.actions || [])
      .map((a, i) => `<button class="bot-act-btn" data-ai="${i}">${a.label}</button>`)
      .join('');
    div.innerHTML = `<div>${formatMD(entry.reply)}</div>${actionsHtml ? `<div class="bot-actions">${actionsHtml}</div>` : ''}`;
    div.querySelectorAll('.bot-act-btn').forEach((btn) => {
      const a = entry.actions[Number(btn.dataset.ai)];
      btn.addEventListener('click', () => handleAction(a));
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

  function showBadges() {
    const earned = [];
    if (progress.visited.length >= 3) earned.push('Curious Explorer (3+ labs)');
    if (progress.visited.length >= 6) earned.push('Systems Architect (6+ labs)');
    if (progress.visited.length >= 9) earned.push('Grand Master of Atelier (All 9 labs!)');
    if (progress.toured) earned.push('Spotlight Tour Finisher');
    if (progress.chatted) earned.push('KernelPuff Conversationalist');
    setMood('celebrate', 1600);
    playChime('celebrate');
    addBotMsg({
      reply: `**Explorer Progress:** \`${progress.visited.length}/9\` labs visited!\n${earned.length ? earned.map((b) => `🏆 ${b}`).join('\n') : 'Visit more tabs or run `/tour` to unlock badges!'}` ,
      actions: [{ label: 'Launch Tour', act: 'tour' }],
    });
  }

  function handleAction(a) {
    if (a.tab) {
      navigateTo(a.tab);
      trackTab(a.tab);
    } else if (a.act === 'auth') openAuth();
    else if (a.act === 'tour') startTour(0);
    else if (a.act === 'palette') openPalette();
    else if (a.act === 'badges') showBadges();
    else if (a.act === 'voice') {
      voiceEnabled = !voiceEnabled;
      voiceBtn.textContent = voiceEnabled ? '🔊' : '🔇';
      addBotMsg({ reply: voiceEnabled ? 'Voice narration **enabled**! I will read replies aloud.' : 'Voice narration **muted**.' });
    } else if (a.act === 'celebrate') {
      setMood('celebrate', 1800);
      playChime('celebrate');
      whisper('Yay!! Keep building ✨');
    } else if (a.act === 'sleep') {
      drawer.hidden = true;
      setMood('sleep');
      whisper('Zzz… quick nap!');
    } else if (a.query) send(a.query);
  }

  function send(text) {
    const q = text.trim();
    if (!q) return;
    resetSleepTimer();
    progress.chatted = true;
    saveProgress();
    addUserMsg(q);

    // Handle slash commands directly
    if (q.startsWith('/')) {
      const hit = SLASH_COMMANDS.find((c) => c.cmd === q.toLowerCase().split(' ')[0]);
      if (hit) {
        addBotMsg({ reply: `Running **\`${hit.cmd}\`** — ${hit.desc}` });
        handleAction(hit);
        return;
      }
      addBotMsg({
        reply: `Unknown command \`${q}\`. Open the **Command Palette (Cmd+K)** to browse all slash commands!`,
        actions: [{ label: 'Open Command Palette', act: 'palette' }],
      });
      return;
    }

    setMood('thinking', 420);
    setTimeout(() => addBotMsg(matchReply(q)), 280);
  }

  // ── Spotlight Guided Tour
  function renderTourStep(i) {
    tourIdx = i;
    const step = TOUR_STEPS[i];
    if (!step) return endTour(true);
    drawer.hidden = true;
    spotlight.hidden = false;
    navigateTo(step.tab);
    trackTab(step.tab);
    playChime('pop');

    setTimeout(() => {
      const target = document.querySelector(step.selector);
      const ring = spotlight.querySelector('#kp-spot-ring');
      const card = spotlight.querySelector('#kp-spot-card');
      spotlight.querySelector('#kp-spot-title').textContent = step.title;
      spotlight.querySelector('#kp-spot-text').textContent = step.text;
      spotlight.querySelector('#kp-spot-prev').disabled = i === 0;
      spotlight.querySelector('#kp-spot-next').textContent = i === TOUR_STEPS.length - 1 ? 'Finish ✨' : 'Next →';

      if (target) {
        const r = target.getBoundingClientRect();
        ring.style.top = `${r.top - 6}px`;
        ring.style.left = `${r.left - 6}px`;
        ring.style.width = `${r.width + 12}px`;
        ring.style.height = `${r.height + 12}px`;
        card.style.top = `${Math.min(window.innerHeight - 180, r.bottom + 18)}px`;
        card.style.left = `${Math.max(16, Math.min(window.innerWidth - 340, r.left))}px`;
      }
      setMood('curious');
    }, 120);
  }

  function startTour(i = 0) {
    renderTourStep(i);
  }

  function endTour(completed = false) {
    spotlight.hidden = true;
    tourIdx = -1;
    if (completed) {
      progress.toured = true;
      saveProgress();
      setMood('celebrate', 2000);
      playChime('celebrate');
      whisper('Tour complete! Badge unlocked 🏆');
    } else {
      setMood('idle');
    }
  }

  spotlight.querySelector('#kp-spot-skip').addEventListener('click', () => endTour(false));
  spotlight.querySelector('#kp-spot-prev').addEventListener('click', () => renderTourStep(Math.max(0, tourIdx - 1)));
  spotlight.querySelector('#kp-spot-next').addEventListener('click', () => {
    if (tourIdx >= TOUR_STEPS.length - 1) endTour(true);
    else renderTourStep(tourIdx + 1);
  });

  // ── Command Palette (Cmd+K / Ctrl+K)
  function renderPalette(filter = '') {
    const list = palette.querySelector('#kp-palette-list');
    const q = filter.toLowerCase();
    const matches = SLASH_COMMANDS.filter((c) => c.cmd.includes(q) || c.desc.toLowerCase().includes(q));
    list.innerHTML = matches
      .map((c, idx) => `<button class="kp-pal-item" data-idx="${idx}"><code>${c.cmd}</code><span>${c.desc}</span></button>`)
      .join('') || '<div style="padding:12px;color:var(--sub);font-size:0.8rem;">No matching commands.</div>';
    list.querySelectorAll('.kp-pal-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        palette.hidden = true;
        handleAction(matches[Number(btn.dataset.idx)]);
      });
    });
  }

  function openPalette() {
    palette.hidden = false;
    const pi = palette.querySelector('#kp-palette-input');
    pi.value = '';
    renderPalette('');
    pi.focus();
  }

  palette.addEventListener('click', (e) => { if (e.target === palette) palette.hidden = true; });
  palette.querySelector('#kp-palette-input').addEventListener('input', (e) => renderPalette(e.target.value));

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (palette.hidden) openPalette();
      else palette.hidden = true;
    } else if (e.key === 'Escape') {
      palette.hidden = true;
      if (!spotlight.hidden) endTour(false);
    }
  });

  // ── Tab Awareness
  function trackTab(tabId) {
    if (!progress.visited.includes(tabId)) {
      progress.visited.push(tabId);
      saveProgress();
      badgeCt.textContent = `${progress.visited.length}/9`;
      if (progress.visited.length === 9) {
        setMood('celebrate', 2200);
        playChime('celebrate');
      }
    }
    if (TAB_TIPS[tabId]) whisper(TAB_TIPS[tabId]);
  }

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => trackTab(btn.dataset.tab));
  });

  function open(initialQuery = null) {
    minimized = false;
    fab.hidden = false;
    restoreBtn.hidden = true;
    drawer.hidden = false;
    bubble.hidden = true;
    setMood('celebrate', 900);
    playChime('pop');
    if (!msgs.children.length) addBotMsg(matchReply('tour'));
    if (initialQuery) send(initialQuery);
  }

  fab.addEventListener('click', () => {
    if (moved) { moved = false; return; }
    if (drawer.hidden) open();
    else { drawer.hidden = true; setMood('idle'); }
  });
  wrap.querySelector('#bot-close').addEventListener('click', () => { drawer.hidden = true; setMood('idle'); });
  wrap.querySelector('#kp-palette-btn').addEventListener('click', openPalette);
  wrap.querySelector('#kp-voice-btn').addEventListener('click', () => handleAction({ act: 'voice' }));
  wrap.querySelector('#kp-min-btn').addEventListener('click', () => {
    minimized = true;
    drawer.hidden = true;
    bubble.hidden = true;
    fab.hidden = true;
    restoreBtn.hidden = false;
  });
  restoreBtn.addEventListener('click', () => {
    minimized = false;
    fab.hidden = false;
    restoreBtn.hidden = true;
    setMood('curious', 800);
  });
  wrap.querySelectorAll('.bot-chip').forEach((c) => {
    c.addEventListener('click', () => {
      if (c.dataset.act) handleAction({ act: c.dataset.act });
      else send(c.dataset.q);
    });
  });
  wrap.querySelector('#bot-form').addEventListener('submit', (e) => {
    e.preventDefault();
    send(input.value);
    input.value = '';
  });

  resetSleepTimer();
  return { open, startTour, openPalette };
}
