# Consolidated EGM Architectural Audit & Redesign Report — CanteenOS

**Target Audited**: [index.html](file:///Users/saranboddu/Desktop/Amrita/Year_2/Sem_4/Operating_System/Smart_Canteen_Website/index.html) (Smart Canteen System v3, 987 lines, single-file prototype)
**Verdict**: **Needs Major Expansion & Bug Remediation (Blockers Found)** — Promising pedagogical metaphor, but lacks mathematical rigor, contains a critical Gantt visualization bug, and covers only a single-core subset of Operating Systems theory.

---

## 1. Executive Summary of Findings

| Severity | Count | Summary |
| :--- | :---: | :--- |
| 🔴 **Blocker** | 3 | (1) Misleading SRTF Gantt chart plotting `left=arrival, width=burst` instead of actual preempted slices; (2) No starvation protection in SRTF; (3) No reproducibility/seeded PRNG or multi-trial statistics for scientific claims. |
| 🟡 **Major** | 5 | (1) Monolithic 987-line single-file global mutable state; (2) Single-core only (no multi-station parallelism or work stealing); (3) Zero context-switch overhead or thermal-affinity modeling; (4) Missing OS concurrency/deadlock (Banker's Algorithm) and memory/cache (page replacement) layers; (5) No API contract, test suite, or exportable benchmark artifacts. |
| 🟢 **Nit / Clarification** | 3 | (1) Accessibility (missing ARIA roles/labels, keyboard nav, contrast polish); (2) Inline event handlers (`onclick`) coupled to global window scope; (3) No dark/light readability tuning or responsive mobile layout for wide comparison tables. |

---

## 2. Six-Lens Goldfish Review

### Lens 1 — Zoom-Out (Skeptical Architect)
- **Current state**: The original prototype models a canteen as a single-CPU preemptive scheduler (`SRTF + Stage-1 Priority`) against a naive `FCFS` baseline. While intuitive for an undergraduate demo, comparing SRTF solely to FCFS is a weak scientific claim—it is already a classic textbook theorem that SRTF minimizes mean waiting time under zero preemption cost.
- **Remediation**: Reframe the system as **CanteenOS**—a full multi-layer cyber-physical OS kernel testbed introducing a novel, falsifiable algorithm (**CA-A-SRTF+**: Context-Aware, Aging-Adaptive, Multi-Station SRTF) evaluated against **6 standard baselines** (FCFS, SJF, SRTF, RR, MLFQ, EDF) under realistic context-switch penalties, heterogeneous station cores, and SLA deadlines.

### Lens 2 — Comprehension (Naive Reader)
- **Current state**: Terms like `CT`, `TA`, `Burst`, `Quantum`, and `Stage-1 Priority` appear without inline OS definitions or formal equations.
- **Remediation**: Add a dedicated **Architecture & OS Theory** tab mapping every kitchen entity to its exact OS kernel counterpart (Order → Process/PCB, Dish → Thread/Job, Chef Station → CPU Core, Pan Swap → Context Switch, Oven/Blender → Shared I/O Mutex, Staging Counter → Page Frames), alongside explicit LaTeX-style mathematical definitions.

### Lens 3 — Design Critique (Hostile System Critic)
- 🔴 **Blocker (`index.html:910-919`)**: The SRTF Gantt chart computes `const pct = (o.arrival / maxT) * 100, wpct = (o.burst / maxT) * 100;`. This displays non-preempted bars starting at arrival time rather than actual CPU execution intervals—completely misrepresenting preemption and overlapping bars visually.
- 🔴 **Blocker (Starvation)**: Unbounded SRTF allows continuous arrival of `10s` Ice Cream jobs to starve a `60s` Biryani job indefinitely.
- 🟡 **Major (Zero Context-Switch Cost)**: Preemption is modeled as free. Real OS schedulers and physical kitchens incur overhead `c_s` when switching contexts (register flush / TLB miss / pan swap / station reset).
- 🟡 **Major (No Concurrency/Deadlock or Memory Layer)**: A publishable OS testbed should integrate CPU scheduling with resource synchronization (Banker's Algorithm + Wait-For-Graph deadlock detection) and memory locality (prep-cache page replacement).

### Lens 4 — Codebase Details (Technical Auditor)
- `index.html:394-405`: Global mutable arrays (`customers`, `stageOrders`, `stageHistory`) are mutated directly from DOM handlers.
- `index.html:667-756`: Simulation loop is tightly coupled to `await sleep(ANIM)` and DOM mutation—making headless unit testing, fast Monte Carlo sweeps, and deterministic verification impossible.
- **Remediation**: Extract pure, deterministic, DOM-free ES modules under `src/core/` so the exact same kernel engine powers both the interactive browser UI and headless Node.js benchmarks/unit tests.

### Lens 5 — Style & Structure (Technical Copy Editor)
- Replace decorative emoji clutter in headers and vague phrases ("Our Algorithm") with crisp, objective technical terminology, consistent tabular formatting, clear units (`s`, `%`), and high-contrast accessible color coding.

### Lens 6 — Implementation Readiness (Pragmatic Tech Lead)
Concrete target file layout:

```text
Smart_Canteen_Website/
├── index.html                        # Clean modern SPA shell (multi-tab CanteenOS studio)
├── styles/
│   └── main.css                      # Design system, responsive grid, accessible contrast
├── src/
│   ├── core/
│   │   ├── constants.js              # Menu, station cores, OS kernel parameters
│   │   ├── prng.js                   # Seeded Mulberry32 PRNG & workload generators
│   │   ├── metrics.js                # Jain's Fairness, p50/p95/p99, SLA, starvation, CI, Cohen's d
│   │   ├── scheduler.js              # Discrete-event engine: FCFS, SJF, SRTF, RR, MLFQ, EDF, CA-A-SRTF+
│   │   ├── bankers.js                # Banker's Algorithm safety verifier & WFG deadlock detector
│   │   ├── memory.js                 # Prep-cache page replacement: FIFO, LRU, LFU, Clock, Optimal
│   │   └── benchmarks.js             # Multi-trial Monte Carlo runner + CSV/JSON/LaTeX exporters
│   └── ui/
│       ├── app.js                    # Tab router & session bootstrap
│       ├── gantt.js                  # True slice-level multi-core SVG/HTML Gantt renderer
│       ├── charts.js                 # Native SVG bar/scatter/Pareto/box-like comparison charts
│       ├── orderSimView.js           # Upgraded interactive Seating→Order→Kitchen→Summary + PCB view
│       ├── benchmarkView.js          # Algorithm Lab & Monte Carlo Q1 benchmark suite
│       ├── syncDeadlockView.js       # Semaphores, RAG & Banker's Algorithm interactive lab
│       ├── memoryCacheView.js        # Page replacement simulator & frame table visualizer
│       └── theoryPaperView.js        # Formal math model, ablation results & API/dataset guide
├── scripts/
│   └── run_benchmarks.mjs            # Generates reproducible docs/experimental_results.json & dataset/
├── tests/
│   └── kernel.test.mjs               # Node.js assert-based test suite for all OS engines
├── api/
│   ├── openapi.yaml                  # OpenAPI 3.1 contract (Postman-ready)
│   └── postman_collection.json       # Postman v2.1 collection for automated API testing
├── dataset/
│   ├── README.md                     # Hugging Face Dataset Card
│   ├── canteen_os_benchmarks.csv     # Real reproducible multi-trial dataset
│   └── canteen_os_benchmarks.jsonl   # JSONL variant for HF datasets loading
└── docs/
    ├── consolidated_egm_report.md    # This report
    └── paper_draft.md                # Q1-ready research manuscript draft with real numbers
```

---

## 3. Formal Definition of Proposed Algorithm (`CA-A-SRTF+`)

At every discrete scheduling event (arrival, quantum expiry, or completion) on core `k` with previous job `prev(k)`:

1. **Dynamic Aging & Starvation Bound**:
   - Each ready job `j` tracks accumulated waiting time `w_j(t)` and SLA deadline `T_SLA,j`.
   - When `w_j(t) / T_SLA,j` increases, the aging denominator `(1 + λ · (w_j(t) / T_SLA,j))^p` strictly decreases the effective score toward `0`, guaranteeing finite worst-case waiting time (no starvation).
2. **Thermal / Station Affinity Discount**:
   - If `j.station === lastStation(k)` (same burner/prep zone or same course type), multiply remaining work by `(1 - γ_aff)` to model warm-cache / hot-pan locality.
3. **Stage Precedence & VIP Tier**:
   - Effective score:
     `Score(j, t) = [ r_j / (1 + λ · w_j(t) / T_SLA,j)^p ] · (1 - γ_aff · I[match]) + α_s · s_j - β_vip · v_j`
   - Lower score = higher priority.
4. **Hysteresis Preemption Guard (Anti-Thrashing)**:
   - A currently running job `j_cur` on core `k` is preempted by candidate `j*` **only if**:
     `Score(j*, t) < Score(j_cur, t) - δ_hyst · c_s`
   - Where `c_s` is context-switch overhead in seconds and `δ_hyst ≥ 0` is the hysteresis factor. This eliminates micro-preemption thrashing when switching cost exceeds the marginal latency gain.
5. **Multi-Core Work Stealing**:
   - Heterogeneous/parallel stations (`1..4` cores) dispatch highest-priority ready jobs with affinity preference; idle cores steal from the global ready queue whenever work is available.
