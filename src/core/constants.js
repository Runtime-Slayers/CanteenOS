/**
 * CanteenOS Kernel Constants & Menu / Station Definitions
 * Maps cyber-physical canteen entities to formal OS constructs.
 */

export const STAGE_NAMES = [
  'Amuse-Bouche',
  'Cold Crudo',
  'Hot Consommé',
  'Poisson',
  'Rôtisserie',
  'Intermezzo',
  'Pâtisserie',
];
export const STAGE_ICONS = ['✨', '🦪', '🍜', '🐟', '🔥', '🧀', '🍰'];
export const STATION_NAMES = ['Garde-Manger', 'Saucier', 'Poissonnier', 'Rôtisseur'];
export const STATION_POWER_KW = [0.6, 2.4, 2.8, 3.2]; // kW active draw per Escoffier station core

export const STAGE_PROFILES = {
  'Amuse-Bouche': { targetTempC: 12, coolingK: 0.006, brigade: 'Garde-Manger' },
  'Cold Crudo': { targetTempC: 4, coolingK: 0.004, brigade: 'Garde-Manger' },
  'Hot Consommé': { targetTempC: 78, coolingK: 0.018, brigade: 'Saucier' },
  Poisson: { targetTempC: 68, coolingK: 0.014, brigade: 'Poissonnier' },
  Rôtisserie: { targetTempC: 72, coolingK: 0.012, brigade: 'Rôtisseur' },
  Intermezzo: { targetTempC: 10, coolingK: 0.005, brigade: 'Garde-Manger' },
  Pâtisserie: { targetTempC: 18, coolingK: 0.007, brigade: 'Pâtissier' },
};

export const MENU_CATALOG = {
  'Amuse-Bouche': {
    1: { id: 'truffle_tart', name: 'Truffle Tartlet', emoji: '✨', burst: 12, ioBurst: 2, station: 0, ingredient: 'TRUFFLE', sla: 35, targetTempC: 14, coolingK: 0.006 },
    2: { id: 'yuzu_pearl', name: 'Yuzu Caviar Bite', emoji: '🫧', burst: 14, ioBurst: 2, station: 0, ingredient: 'YUZU', sla: 38, targetTempC: 6, coolingK: 0.004 },
  },
  'Cold Crudo': {
    1: { id: 'scallop_crudo', name: 'Scallop Crudo', emoji: '🦪', burst: 18, ioBurst: 2, station: 0, ingredient: 'SCALLOP', sla: 50, targetTempC: 4, coolingK: 0.004 },
    2: { id: 'salad', name: 'Heirloom Salad', emoji: '🥗', burst: 22, ioBurst: 2, station: 0, ingredient: 'GREENS', sla: 55, targetTempC: 5, coolingK: 0.004 },
  },
  'Hot Consommé': {
    1: { id: 'soup', name: 'Saffron Consommé', emoji: '🍜', burst: 20, ioBurst: 3, station: 1, ingredient: 'BROTH', sla: 55, targetTempC: 78, coolingK: 0.018 },
    2: { id: 'dashi_vel', name: 'Smoked Dashi Velouté', emoji: '🥣', burst: 26, ioBurst: 4, station: 1, ingredient: 'DASHI', sla: 68, targetTempC: 76, coolingK: 0.017 },
  },
  Poisson: {
    1: { id: 'turbot', name: 'Seared Turbot', emoji: '🐟', burst: 34, ioBurst: 5, station: 2, ingredient: 'TURBOT', sla: 85, targetTempC: 68, coolingK: 0.014 },
    2: { id: 'lobster', name: 'Butter-Poached Lobster', emoji: '🦞', burst: 42, ioBurst: 6, station: 2, ingredient: 'LOBSTER', sla: 105, targetTempC: 66, coolingK: 0.015 },
  },
  Rôtisserie: {
    1: { id: 'biryani', name: 'Royal Truffle Biryani', emoji: '🍲', burst: 60, ioBurst: 10, station: 3, ingredient: 'SAFFRON', sla: 140, targetTempC: 74, coolingK: 0.011 },
    2: { id: 'kebab', name: 'Charcoal Lamb Kebab', emoji: '🍢', burst: 45, ioBurst: 8, station: 3, ingredient: 'SPICE', sla: 110, targetTempC: 72, coolingK: 0.013 },
    3: { id: 'wagyu', name: 'A5 Wagyu Jus', emoji: '🥩', burst: 52, ioBurst: 9, station: 3, ingredient: 'WAGYU', sla: 125, targetTempC: 68, coolingK: 0.012 },
  },
  Intermezzo: {
    1: { id: 'comte_cheese', name: 'Aged Comté Course', emoji: '🧀', burst: 15, ioBurst: 1, station: 0, ingredient: 'COMTE', sla: 40, targetTempC: 14, coolingK: 0.005 },
    2: { id: 'sorbet', name: 'Bergamot Sorbet', emoji: '🍧', burst: 12, ioBurst: 1, station: 0, ingredient: 'CITRUS', sla: 34, targetTempC: -2, coolingK: 0.009 },
  },
  Pâtisserie: {
    1: { id: 'ice_cream', name: 'Cardamom Gelato', emoji: '🍦', burst: 14, ioBurst: 1, station: 0, ingredient: 'CREAM', sla: 38, targetTempC: -4, coolingK: 0.009 },
    2: { id: 'brownie', name: '72% Cocoa Fondant', emoji: '🍫', burst: 30, ioBurst: 5, station: 3, ingredient: 'COCOA', sla: 80, targetTempC: 62, coolingK: 0.013 },
    3: { id: 'lava_cake', name: 'Gold-Leaf Lava Cake', emoji: '🎂', burst: 40, ioBurst: 7, station: 3, ingredient: 'BATTER', sla: 95, targetTempC: 64, coolingK: 0.014 },
  },
};

export const ALL_ITEMS = STAGE_NAMES.flatMap((stageName, stageIdx) =>
  Object.values(MENU_CATALOG[stageName]).map((item) => ({
    ...item,
    stageName,
    stageIdx,
  }))
);

export const DEFAULT_CONFIG = {
  cores: 2,                  // Parallel kitchen chef stations (1..4)
  contextSwitchCost: 2,      // c_s: seconds lost swapping pans/context between jobs
  rrQuantum: 10,             // Round Robin time slice (seconds)
  mlfqQuanta: [8, 16, 32],   // 3-tier MLFQ quanta
  mlfqBoostInterval: 80,     // Anti-starvation priority boost period
  arrivalGap: 5,             // Default inter-customer arrival spacing (seconds)
  // CA-A-SRTF+ hyperparameters
  agingLambda: 2.4,          // λ: aging acceleration weight
  agingPower: 1.8,           // p: aging nonlinearity exponent
  affinityGamma: 0.18,       // γ_aff: warm-station / cache-locality discount
  stageWeight: 2.0,          // α_s: course precedence weight (earlier stage first)
  vipBonus: 6.0,             // β_vip: VIP SLA priority offset
  hysteresisDelta: 1.25,     // δ_hyst: anti-thrashing guard multiplier on c_s
  slaMultiplier: 2.6,        // SLA deadline = arrival + max(sla, burst * multiplier)
};

export const ALGORITHMS = [
  { id: 'fcfs', name: 'FCFS', fullName: 'First-Come, First-Served', color: '#968778', preemptive: false, novel: false },
  { id: 'sjf', name: 'SJF', fullName: 'Shortest Job First (Non-Preemptive)', color: '#C7B299', preemptive: false, novel: false },
  { id: 'srtf', name: 'SRTF', fullName: 'Shortest Remaining Time First', color: '#C99E4E', preemptive: true, novel: false },
  { id: 'rr', name: 'RR', fullName: 'Round Robin (Configurable q)', color: '#D8B4A0', preemptive: true, novel: false },
  { id: 'mlfq', name: 'MLFQ', fullName: 'Multi-Level Feedback Queue (3-Tier)', color: '#E2B8A8', preemptive: true, novel: false },
  { id: 'edf', name: 'EDF', fullName: 'Earliest Deadline First (Real-Time)', color: '#A8D8C2', preemptive: true, novel: false },
  { id: 'ca_asrtf', name: 'CA-A-SRTF+', fullName: 'Context-Aware, Aging-Adaptive SRTF+ (Proposed)', color: '#5ED6A5', preemptive: true, novel: true },
  { id: 'ca_asrtf_auto', name: 'CA-A-SRTF+ Auto', fullName: 'Closed-Loop Adaptive CA-A-SRTF+ (Self-Tuning)', color: '#7BE2B8', preemptive: true, novel: true },
  { id: 'chronopass', name: 'ChronoPass v5', fullName: 'CA-A-SRTF+ ChronoPass (Course-Barrier & Thermal Decay)', color: '#E5C17A', preemptive: true, novel: true },
];

export const ESCOFFIER_BRIGADE = ['Saucier', 'Poissonnier', 'Rôtisseur', 'Garde-Manger', 'Pâtissier'];

export const WORKLOAD_PROFILES = [
  { id: 'uniform', name: 'Uniform Service', desc: 'Balanced mix of Starters, Rice, and Desserts arriving steadily.' },
  { id: 'rush_hour', name: 'Bursty Lunch Rush', desc: 'High-density Poisson-like bursts with clustered arrivals and VIP spikes.' },
  { id: 'heavy_tail', name: 'Heavy-Tail Mix', desc: 'Long Biryani/Kebab orders interleaved with frequent short Ice Cream/Soup jobs.' },
  { id: 'adversarial', name: 'Adversarial Starvation', desc: 'Early long jobs flooded by continuous short jobs to stress-test starvation.' },
];

export const DEFAULT_BANKERS_SCENARIO = {
  resources: [
    { id: 'R0', name: 'Convection Oven', total: 4 },
    { id: 'R1', name: 'Induction Burner', total: 6 },
    { id: 'R2', name: 'Prep Station', total: 4 },
    { id: 'R3', name: 'Plating Pass', total: 2 },
  ],
  processes: [
    { pid: 'P1', label: 'VIP Biryani', allocation: [1, 2, 1, 0], max: [2, 3, 1, 1] },
    { pid: 'P2', label: 'Kebab Platter', allocation: [1, 0, 1, 1], max: [3, 1, 1, 1] },
    { pid: 'P3', label: 'Fried Rice', allocation: [0, 2, 0, 0], max: [1, 3, 1, 1] },
    { pid: 'P4', label: 'Lava Cake', allocation: [1, 0, 0, 0], max: [2, 1, 1, 1] },
    { pid: 'P5', label: 'Soup & Salad', allocation: [0, 1, 1, 0], max: [1, 1, 2, 1] },
  ],
};
