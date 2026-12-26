<div align="center">

# CanteenOS v5.0 (Atelier Edition)

**Cyber-Physical Multi-Core Gastronomy OS for Michelin-Star & 5-Star Hospitality**

[Architecture](#-system-architecture) • [Why OS?](#-how-operating-systems-came-into-fine-dining-gastronomy) • [AI Skills](#-ai-skills-integration) • [7-Stage Benchmarks](#-verified-7-stage-benchmark-results) • [Live API](#-live-rest-api-16-endpoints) • [Quick Start](#-quick-start) • [Q1 Paper](docs/paper_draft.md)

<br/>

<!-- Row 1: Build, Quality & Engagement -->
[![CI Status](https://github.com/Runtime-Slayers/CanteenOS/actions/workflows/ci.yml/badge.svg)](https://github.com/Runtime-Slayers/CanteenOS/actions/workflows/ci.yml)
![Tests](https://img.shields.io/badge/Tests-17%2F17%20Passed-5ED6A5?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-E5C17A?style=for-the-badge)
![Stars](https://img.shields.io/github/stars/Runtime-Slayers/CanteenOS?style=for-the-badge&color=E5C17A)
![Forks](https://img.shields.io/github/forks/Runtime-Slayers/CanteenOS?style=for-the-badge&color=C7B299)
![Last Commit](https://img.shields.io/github/last-commit/Runtime-Slayers/CanteenOS?style=for-the-badge&color=5ED6A5)

<!-- Row 2: Core Engineering, OS & Standards -->
![Runtime](https://img.shields.io/badge/Node.js-22%2B%20%7C%20Zero--Dep%20ESM-339933?style=flat-square&logo=node.js&logoColor=white)
![Persistence](https://img.shields.io/badge/SQLite-node%3Asqlite%20WAL-003B57?style=flat-square&logo=sqlite&logoColor=white)
![API Spec](https://img.shields.io/badge/OpenAPI-3.1%20(16%20Endpoints)-6BA539?style=flat-square&logo=openapiinitiative&logoColor=white)
![Accessibility](https://img.shields.io/badge/WCAG%202.1-AAA%20Verified-E5C17A?style=flat-square)
![Bio-Safety](https://img.shields.io/badge/Bio--Safety-EU--14%20Ring--0%20%2B%20HACCP-F87171?style=flat-square)
![Robotics](https://img.shields.io/badge/Robotics-ISO%2FTS%2015066%20SSM-38BDF8?style=flat-square)

<!-- Row 3: AI Skills, Research & Reproducibility -->
![Agensi Skill](https://img.shields.io/badge/Agensi%20Skill-culinosavour%20Dual--Mode-E5C17A?style=flat-square)
![Design Auditor](https://img.shields.io/badge/Design%20Skill-Synaesthetic%20WCAG%20Auditor-5ED6A5?style=flat-square)
![PRNG Reproducibility](https://img.shields.io/badge/Reproducible-Mulberry32%20Seed%202026-8B5CF6?style=flat-square)
![Dataset](https://img.shields.io/badge/Dataset-HuggingFace%20Card%20%2B%20JSONL-FFD21E?style=flat-square&logo=huggingface&logoColor=black)
![Paper](https://img.shields.io/badge/Manuscript-Q1%20Paper%20Draft-0F172A?style=flat-square)

</div>

---

## How Operating Systems Came Into Fine-Dining Gastronomy

What began as a classical university Operating Systems CPU scheduling simulator evolved into a full **Cyber-Physical Gastronomy Kernel** once we recognized a fundamental isomorphism: a 3-Michelin-Star Escoffier *brigade de cuisine* and a 5-Star hotel kitchen obey the exact mathematical laws of a **real-time heterogeneous multi-core operating system**.

When a *poissonnier*'s seared turbot finishes 90 seconds ahead of a *rôtisseur*'s lamb, emulsions split and core temperature drops. When an anonymous Michelin inspector books under an assumed name, accelerating flagged VIP tickets starves ordinary covers and violates consistency standards. **CanteenOS v5.0** solves both by lifting every classical OS primitive directly into luxury hospitality execution:

| OS Kernel Primitive | CanteenOS Module | Fine-Dining / 5-Star Hospitality Counterpart |
| :--- | :--- | :--- |
| **Heterogeneous Multi-Core Scheduling** | `src/core/scheduler.js` | 4 Escoffier Brigade Station Cores executing the **7-Stage Tasting Pipeline** with `ChronoPass v5` course-barrier gang sync & Newtonian thermal-decay urgency |
| **Deadlock Avoidance & WFG DFS** | `src/core/bankers.js` | Banker's Algorithm governing shared kitchen critical sections (ovens, fryers, plating tools) with live circular-wait cycle detection |
| **Protection Rings (Ring-0 / Ring-1)** | `src/core/allergenHaccp.js` | **EU-14 Allergen Firewall** (Ring-0 anaphylactic hard block + sanitization flush vs. Ring-1 guided intolerance substitution) & **HACCP `5°C–60°C`** watchdog |
| **Virtual Memory & Page Replacement** | `src/core/memory.js` | Mise-en-Place Prep-Cache (`FIFO`, `LRU`, `LFU`, `Clock`, `Optimal`) with live **Belady's Anomaly Detector (`F=1..7`)** |
| **Real-Time Actuation & Interrupts** | `src/core/robotics.js` | 4-connected A* delivery cobot routing, HRI slowdown, **ISO/TS 15066 SSM** dynamic separation dome $S_p$, and instant **E-STOP** |
| **ACID Logging & Telemetry** | `src/core/db.mjs`, `metrics.js` | Built-in `node:sqlite` (`DatabaseSync`, WAL mode, hot `backup()`) + seeded Mulberry32 Monte Carlo benchmarking (`baseSeed = 2026`) |
| **Userspace Sandbox & RBAC** | `src/core/security.js`, `auth.js` | SHA-256 digest, XSS / prototype-pollution / secret scanner, and Clerk-ready RBAC (`Student` / `Researcher` / `Kitchen Admin`) |

---

## System Architecture

### Diagram A — Complete Multi-Layer Architecture

```mermaid
flowchart TB
    subgraph UI["Presentation and UX Layer"]
        TABS["9-Tab SPA: Home, Atelier, ChronoPass, Benchmarks, Bio-Safety, Memory, Robotics, Green Star, Paper"]
        THEME["Nocturne Obsidian and Champagne Gold WCAG AAA Tokens"]
        BOT["KernelPuff Interactive Eye-Tracking Creature Mascot"]
        VIZ["Slice-Level Multi-Core Gantt and 6 Zero-Dep SVG Charts"]
    end

    subgraph GW["API and Security Gateway"]
        SRV["Zero-Dependency Node.js server.mjs (16 API Routes)"]
        SEC["SHA-256 Digest and Heuristic Security Scanner"]
        AUTH["Clerk-Ready RBAC Auth (Student, Researcher, Admin)"]
    end

    subgraph AI["AI Skills and Atelier Intelligence Layer"]
        CUL["culinosavour Dual-Mode Bridge (Live MCP or Local SKILL.md)"]
        PAL["Synaesthetic Color Palette and WCAG Auditor"]
        FLV["FlavorDB2 Volatile Graph and Jaccard Bridge"]
        SON["Crossmodal Web Audio Sonic Engine (30-95 dB)"]
    end

    subgraph KERNEL["Real-Time OS Kernel Layer"]
        SCH["9-Algorithm Scheduler (ChronoPass v5 + 8 Baselines)"]
        BNK["Banker's Algorithm and WFG DFS Cycle Detector"]
        BIO["EU-14 Ring-0 Firewall and HACCP 5-60C Watchdog"]
        MEM["Prep-Cache Page Replacement and Belady Detector"]
        BMK["Mulberry32 PRNG and Monte Carlo Statistics"]
    end

    subgraph PHY["Cyber-Physical Robotics and Persistence Layer"]
        ROB["A* Cobot Planner, ISO/TS 15066 SSM and E-STOP"]
        SQL["node:sqlite WAL Audit Ledger and Hot Backup"]
        HOT["Hotel Mesh: OPERA OHIP, Simphony POS, SevenRooms"]
    end

    UI --> GW
    GW --> AI
    GW --> KERNEL
    AI --> KERNEL
    KERNEL --> PHY
    AI --> SQL
```

### Diagram B — 7-Stage Escoffier Tasting Pipeline & ChronoPass v5 Loop

```mermaid
flowchart LR
    S1["1. Amuse-Bouche (12C)"] --> S2["2. Cold Crudo (4C)"]
    S2 --> S3["3. Hot Consomme (78C)"]
    S3 --> S4["4. Poisson (68C)"]
    S4 --> S5["5. Rotisserie (72C)"]
    S5 --> S6["6. Intermezzo (10C)"]
    S6 --> S7["7. Patisserie (18C)"]
    S7 --> Q["Global Ready Queue"]
    Q --> C["4 Escoffier Brigade Cores"]
    C --> N["Newton Cooling Urgency + Barrier Sync"]
    N --> P["Preemption Guard (c_s = 2s)"]
    P --> G["Exact Slice-Level Gantt + PCB Snapshot"]
    P --> Q
```

### Diagram C — Reserved-Chair Bespoke Atelier & Dual-Mode `culinosavour` Flow

```mermaid
sequenceDiagram
    participant Guest as Reserved Guest
    participant Gate as Atelier Gate
    participant Bridge as culinosavourBridge
    participant Skill as Agensi MCP / Local SKILL.md
    participant Audit as FlavorDB2 and EU-14 Ring-0
    participant Sonic as Sonic Engine
    participant Chef as Chef-de-Cuisine
    participant Kernel as SQLite and ChronoPass v5

    Guest->>Gate: Present chair token (CHAIR-A1/A2/A3)
    Gate->>Kernel: Verify active seat in node:sqlite
    Guest->>Bridge: Ingredients, style, polarity, EU-14 allergens
    Bridge->>Skill: Invoke agensi-mcp-live (or local SKILL.md fallback)
    Skill-->>Bridge: Structured recipe, macros, timed steps
    Bridge->>Audit: Compute Jaccard overlap, bridge, Ring-0 check
    Audit-->>Bridge: Safety certificate and flush rules
    Bridge->>Sonic: Build taste-mapped soundscape (30-95 dB)
    Sonic-->>Guest: Live Web Audio course audition
    Chef->>Kernel: Approve and persist bespoke order to WAL DB
    Kernel-->>Guest: Scheduled on ChronoPass v5 with parity guarantee
```

### Diagram D — Bio-Safety Ring-0 Firewall, HACCP Watchdog & ISO/TS 15066 Safety Loop

```mermaid
flowchart LR
    IN["Incoming Dish + Guest Allergen Profile"] --> CHK{"Anaphylactic EU-14 Match?"}
    CHK -- "Yes" --> R0["Ring-0 Hard Block + Sanitization Flush"]
    CHK -- "No" --> INT{"Intolerance Match?"}
    INT -- "Yes" --> R1["Ring-1 Food-Science Substitution"]
    INT -- "No" --> TEMP{"HACCP Temp Gate"}
    TEMP -- "5C to 60C" --> DZ["Danger Zone Alert -> SQLite Log"]
    TEMP -- "<=5C or >=60C" --> OK["Safe Dispatch to Cobot"]
    OK --> SSM["ISO/TS 15066 SSM Separation S_p"]
    SSM -- "Human Close" --> THR["Dynamic Velocity Throttle"]
    SSM -- "E-STOP Pressed" --> HALT["Immediate Hardware Halt (0 m/s)"]
```

---

## AI Skills Integration

CanteenOS v5.0 integrates two published Agensi skills directly into its runtime and design system:

### 1. `culinosavour` — Pantry-to-Recipe Chef & Macro Nutritionist
- **Reserved-Chair Exclusive Gate**: Unlocked only by verified Atelier tokens (`CHAIR-A1`, `CHAIR-A2`, `CHAIR-A3`).
- **Dual-Mode Bridge (`src/core/culinosavourBridge.mjs`)**: Runs `agensi-mcp-live` when `AGENSI_MCP_URL` and `AGENSI_OAUTH_TOKEN` are configured; otherwise seamlessly falls back to `.agents/skills/culinosavour/SKILL.md` (`culinosavour-local-fallback`) for guaranteed zero-downtime hospitality demos.
- **Safety-First Verification**: Every generated dish is verified through `flavorGraph.js` (Jaccard volatile overlap & bridge ingredient), `allergenHaccp.js` (EU-14 Ring-0 zero-trace audit), and `db.mjs` (`atelier_bespoke_orders`) before Chef-de-Cuisine approval.

### 2. `Synaesthetic Color Palette & WCAG Auditor`
Synthesized and mathematically verified the ***Nocturne Obsidian & Champagne Gold*** palette exported to [styles/palette-tokens.css](styles/palette-tokens.css):

| Role | Name | HEX | Luminance ($L$) | Contrast on `#09090B` | WCAG 2.1 Grade |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **`primary`** | Champagne Gold Leaf | `#E5C17A` | `0.5620` | `11.60:1` | **AAA** |
| **`secondary`** | Warm Truffle Taupe | `#C7B299` | `0.4628` | `9.72:1` | **AAA** |
| **`accent`** | Sage Microherb | `#5ED6A5` | `0.5319` | `11.03:1` | **AAA** |
| **`background`** | Obsidian Hearth | `#09090B` | `0.0028` | — | Base Canvas |
| **`surface`** | Velvet Charcoal | `#141215` | `0.0064` | Bordered | Card Surface |
| **`danger`** | Ring-0 Crimson | `#F87171` | `0.3296` | `7.19:1` | **AAA** |

---

## Complete Feature Breakdown (All 9 Tabs)

1. **Home & Mascot (`homeView.js`, `guideBot.js`)** — Verified KPI hero, 6 interactive layer cards, comparison matrix, live SHA-256 payload security scanner, and **KernelPuff**, an animated floating chef creature SVG mascot with mouse eye-tracking, blinking, waving paw, and contextual whispers.
2. **Reserved-Chair Atelier (`atelierView.js`, `culinosavourBridge.mjs`, `flavorGraph.js`, `sonicEngine.js`)** — Seat-token gate, FlavorDB2 molecular pairing & polarity dial, EU-14 Ring-0/Ring-1 toggles, Web Audio crossmodal sonic seasoning synthesizer (`30–95 dB` ambient noise compensation), and Chef approval.
3. **ChronoPass v5 Scheduler (`orderSimView.js`, `scheduler.js`, `gantt.js`)** — All 9 algorithms across 7 Escoffier stages, Newton cooling decay ($T_0, k$), course-barrier sync, PCB inspector table, exact slice-level multi-core Gantt chart, and kernel event trace.
4. **Benchmarks Lab (`benchmarkView.js`, `benchmarks.js`, `metrics.js`, `charts.js`)** — Seeded Mulberry32 Monte Carlo runner (`n=30`, `baseSeed=2026`), 4 workload profiles, 5×5 `λ×δ` sensitivity heatmap, Bar+CI, Pareto Scatter, Latency CDF, Radar, Line SVGs, Cohen's *d*, paired p-values, Energy (kJ), EDP, Thermal Reuse, and CSV/JSON/LaTeX Booktabs export.
5. **Bio-Safety & Banker's (`syncDeadlockView.js`, `bankers.js`, `allergenHaccp.js`)** — Banker's matrices, dynamic resource request evaluator, glowing WFG DFS cycle SVG, EU-14 Ring-0/Ring-1 cross-contact taint & sanitization flushes, and HACCP `5°C–60°C` watchdog.
6. **Memory Cache (`memoryCacheView.js`, `memory.js`)** — Frame-by-frame `FIFO`, `LRU`, `LFU`, `Clock`, `Optimal` visualizer plus live **Belady's Anomaly detector (`F=1..7`)**.
7. **Robotics & HRI (`roboticsView.js`, `robotics.js`)** — Live SVG 4-connected A* pathfinding arena, obstacle grid, HRI proximity slowdown, **ISO/TS 15066 SSM** dynamic separation $S_p$ & max-safe-velocity solver, and instant **E-STOP**.
8. **Green Star Ledger (`greenStarView.js`, `db.mjs`, `hospitalityAdapters.mjs`)** — Built-in `node:sqlite` WAL audit ledger + Oracle OHIP / OPERA Cloud, Simphony POS, and SevenRooms webhook simulators.
9. **Theory, Paper & Security (`theoryPaperView.js`, `security.js`, `auth.js`, `authModal.js`)** — Formal math model, Q1 manuscript ([docs/paper_draft.md](docs/paper_draft.md)), OpenAPI 3.1 ([api/openapi.yaml](api/openapi.yaml)), Postman v2.1 ([api/postman_collection.json](api/postman_collection.json)), Hugging Face Dataset Card ([dataset/README.md](dataset/README.md)), Clerk-ready RBAC modal, and payload security scanner.

---

## Verified 7-Stage Benchmark Results

Heavy-Tail Mix (`n = 30` trials × `26` jobs × `2` cores, `c_s = 2s`, Mulberry32 `baseSeed = 2026`):

| Algorithm | Mean Wait ± 95% CI | p95 Wait | Jain's J | SLA Miss | Starvation | Ctx Sw. | VIP Wait |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| FCFS | `101.29 ± 9.61s` | `192.48s` | `0.5616` | `73.08%` | `63.33%` | `24.0` | `99.44s` |
| SJF | `95.72 ± 8.84s` | `254.28s` | `0.6609` | `50.00%` | `38.85%` | `24.0` | `97.23s` |
| SRTF | `105.63 ± 8.47s` | `275.72s` | `0.6447` | `51.92%` | `42.82%` | `35.6` | `101.94s` |
| RR | `170.41 ± 15.02s` | `284.14s` | `0.6188` | `90.90%` | `87.18%` | `77.8` | `166.31s` |
| MLFQ | `179.48 ± 15.32s` | `284.32s` | `0.7877` | `97.82%` | `96.92%` | `90.7` | `169.69s` |
| EDF | `72.03 ± 6.28s` | `198.35s` | `0.7295` | `56.41%` | `40.77%` | `29.5` | `66.54s` |
| CA-A-SRTF+ | `69.16 ± 5.99s` | `214.45s` | `0.7621` | `51.15%` | **`33.72%`** | `27.8` | `33.63s` |
| CA-A-SRTF+ Auto | `69.92 ± 6.19s` | `213.44s` | `0.7541` | `50.26%` | `34.62%` | **`27.1`** | **`30.14s`** |
| **ChronoPass v5** | **`67.77 ± 6.13s`** | **`210.38s`** | **`0.7705`** | `51.28%` | `34.23%` | `29.1` | `64.36s` |

### Headline Wins
- **Lowest Overall Mean Wait**: `ChronoPass v5` at **`67.77 ± 6.13s`** (`−33.1%` vs FCFS `101.29s`) with **`Jain's J = 0.7705`**.
- **Lowest VIP Wait & Context Switches**: `CA-A-SRTF+ Auto` at **`30.14s`** VIP wait (`−69.7%` vs FCFS) and **`27.1`** context switches.
- **Lowest Starvation Rate**: `CA-A-SRTF+` at **`33.72%`** (vs `87.18%` RR and `96.92%` MLFQ).

---

## Live REST API (16 Endpoints)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Service status (`5.0.0`), 9 algorithm IDs |
| `GET` | `/api/v1/results` | Latest `docs/experimental_results.json` |
| `GET` | `/api/v1/greenstar/ledger` | SQLite orders, HACCP logs, audits, chairs & webhooks |
| `POST` | `/api/v1/simulate` | Discrete-event multi-core scheduling simulation |
| `POST` | `/api/v1/benchmark` | Seeded multi-trial Monte Carlo benchmark |
| `POST` | `/api/v1/sensitivity` | 2D sweep (`λ` aging × `δ` hysteresis) |
| `POST` | `/api/v1/bankers/check` | Banker's safety check & request evaluation |
| `POST` | `/api/v1/memory/replace` | Page replacement simulation (`compareAll` supported) |
| `POST` | `/api/v1/security/scan` | SHA-256 + heuristic payload security scan |
| `POST` | `/api/v1/robotics/plan` | A* path planning + HRI safety evaluation |
| `POST` | `/api/v1/robotics/iso15066` | ISO/TS 15066 SSM separation $S_p$ & safe velocity |
| `POST` | `/api/v1/atelier/verify-chair` | Verify Reserved-Chair token (`CHAIR-A1/A2/A3`) |
| `POST` | `/api/v1/atelier/culinosavour` | Compose bespoke dish, audit EU-14 & persist to SQLite |
| `POST` | `/api/v1/atelier/approve-fire` | Chef-de-Cuisine approval in SQLite |
| `POST` | `/api/v1/safety/allergen-audit` | EU-14 Ring-0 taint + HACCP temp check & log |
| `POST` | `/api/v1/integrations/webhook/:provider` | Simulate `opera-ohip`, `simphony`, or `sevenrooms` |

```bash
curl http://localhost:8080/api/v1/health
curl -X POST http://localhost:8080/api/v1/atelier/culinosavour \
  -H "Content-Type: application/json" \
  -d '{"chairCode":"CHAIR-A1","ingredientIds":["saffron","truffle"],"ambientDb":78}'
```

---

<details>
<summary><strong>Complete Repository File Map (Expand)</strong></summary>

| Layer | Files |
| :--- | :--- |
| **Entry & Styles** | `index.html`, `styles/palette-tokens.css`, `styles/main.css` |
| **Server & CI** | `server.mjs`, `package.json`, `.github/workflows/ci.yml` |
| **OS Core (`src/core/`)** | `constants.js`, `prng.js`, `scheduler.js`, `bankers.js`, `memory.js`, `metrics.js`, `benchmarks.js` |
| **Atelier Core (`src/core/`)** | `db.mjs`, `allergenHaccp.js`, `flavorGraph.js`, `sonicEngine.js`, `culinosavourBridge.mjs`, `hospitalityAdapters.mjs` |
| **Security & Robotics** | `security.js`, `auth.js`, `robotics.js` |
| **UI (`src/ui/`)** | `app.js`, `homeView.js`, `atelierView.js`, `orderSimView.js`, `benchmarkView.js`, `syncDeadlockView.js`, `memoryCacheView.js`, `roboticsView.js`, `greenStarView.js`, `theoryPaperView.js`, `guideBot.js`, `authModal.js`, `gantt.js`, `charts.js` |
| **Skill Contract** | `.agents/skills/culinosavour/SKILL.md` |
| **Tests & Scripts** | `tests/kernel.test.mjs`, `tests/atelier.test.mjs`, `scripts/run_benchmarks.mjs` |
| **Docs & Contracts** | `docs/paper_draft.md`, `docs/consolidated_egm_report.md`, `docs/experimental_results.json`, `api/openapi.yaml`, `api/postman_collection.json`, `dataset/README.md`, `dataset/canteen_os_benchmarks.csv`, `dataset/canteen_os_benchmarks.jsonl` |
| **Governance** | `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CITATION.cff`, `codemeta.json` |

</details>

---

## Quick Start

```bash
git clone https://github.com/Runtime-Slayers/CanteenOS.git
cd CanteenOS
node server.mjs                          # Start dashboard + live API at http://localhost:8080
node --test tests/*.test.mjs             # Run all 17 unit & integration tests
node scripts/run_benchmarks.mjs          # Regenerate JSON / CSV / JSONL benchmark datasets
```

### 3-Minute Executive Demo Walkthrough
1. Open **http://localhost:8080** and tap **KernelPuff** (bottom-right) for a quick guided tour.
2. Go to **Atelier** → unlock **`CHAIR-A1 · Royal Penthouse`** → pick ingredients & toggle **Crustaceans** → click **♪ Audition Course Soundscape** while sweeping noise `45 → 90 dB` → click **Compose with culinosavour** → **Approve & Persist (SQLite)**.
3. Switch to **ChronoPass** to inspect the 7-stage Escoffier pipeline and exact slice-level Gantt chart.
4. Open **Robotics** → drag humans nearby to watch velocity throttling, then test **E-STOP**.
5. Open **Green Star** to verify the persisted `node:sqlite` WAL order, log a `38°C` HACCP danger-zone alert, and inject an **OPERA OHIP** webhook event.

---

## Citation

```bibtex
@software{boddu2026canteenos,
  author  = {Boddu, Saran and {Runtime Slayers}},
  title   = {CanteenOS v5.0 (Atelier Edition): Cyber-Physical Multi-Core Gastronomy OS},
  version = {5.0.0},
  year    = {2026},
  url     = {https://github.com/Runtime-Slayers/CanteenOS},
  license = {MIT}
}
```

See [CITATION.cff](CITATION.cff), [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and [LICENSE](LICENSE).

<div align="center">

**If CanteenOS inspires your OS research, robotics work, or hospitality tech, please consider giving it a ⭐ on GitHub!**

</div>
