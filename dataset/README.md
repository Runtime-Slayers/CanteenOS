---
license: apache-2.0
task_categories:
  - tabular-regression
  - other
tags:
  - operating-systems
  - cpu-scheduling
  - real-time-systems
  - discrete-event-simulation
  - benchmark
  - cyber-physical-systems
pretty_name: CanteenOS Multi-Core Scheduling Benchmark Dataset
size_categories:
  - n<1K
---

# CanteenOS Multi-Core Scheduling Benchmark Dataset

Reproducible multi-trial discrete-event simulation traces comparing **7 OS CPU scheduling algorithms** (`FCFS`, `SJF`, `SRTF`, `RR`, `MLFQ`, `EDF`, and proposed **`CA-A-SRTF+`**) across 4 synthetic cyber-physical service workload profiles (`uniform`, `rush_hour`, `heavy_tail`, `adversarial`).

## Files

- `canteen_os_benchmarks.csv` — Aggregated summary table (algorithm × profile) with 95% confidence intervals, Jain's Fairness Index, SLA miss rate, starvation ratio, context switches, throughput, VIP wait, and paired Cohen's *d* effect size vs SRTF.
- `canteen_os_benchmarks.jsonl` — Full per-trial metrics (840 rows: 30 trials × 7 algorithms × 4 profiles, deterministic Mulberry32 PRNG base seed `2026`).

## Reproduction

```bash
node scripts/run_benchmarks.mjs
```

## Schema (JSONL)

| Field | Type | Description |
| :--- | :--- | :--- |
| `profile` | string | Workload profile (`uniform`, `rush_hour`, `heavy_tail`, `adversarial`) |
| `algorithm` | string | Scheduler ID (`fcfs`, `sjf`, `srtf`, `rr`, `mlfq`, `edf`, `ca_asrtf`) |
| `trial` | int | Trial index (`1..30`) |
| `seed` | int | Deterministic Mulberry32 PRNG seed for exact replay |
| `cores` | int | Parallel kitchen stations (CPU cores) |
| `cs_cost` | float | Context-switch overhead penalty (`s`) |
| `avgWait` / `p95Wait` / `maxWait` | float | Waiting time statistics (`s`) |
| `jainsIndex` | float | Jain's Fairness Index on `burst / turnaround` in `(0, 1]` |
| `slaMissRate` | float | Percentage of jobs exceeding relative SLA deadline |
| `starvationRatio` | float | Percentage of jobs with `wait > max(45s, 2.5 × burst)` |
| `contextSwitches` | int | Total context switches incurred |
| `utilizationPct` | float | Aggregate multi-core busy utilization (`%`) |
| `throughput` | float | Completed jobs per minute |
| `vipAvgWait` | float | Mean wait time for VIP-tier jobs (`s`) |
