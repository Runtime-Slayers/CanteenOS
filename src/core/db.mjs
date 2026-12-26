/**
 * CanteenOS v5.0 Zero-Dependency ACID Audit Ledger (built-in node:sqlite)
 * Uses WAL mode, foreign keys, indexed tables, and non-blocking hot backup().
 */

import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import * as sqlite from 'node:sqlite';

const Database = sqlite.Database ?? sqlite.DatabaseSync;

export function openAtelierDB(dbPath = 'data/canteen_atelier.db') {
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true });
  }
  const db = new Database(dbPath, { timeout: 5000 });
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS reserved_chairs (
      chair_code TEXT PRIMARY KEY,
      guest_alias TEXT NOT NULL,
      reservation_source TEXT NOT NULL CHECK (reservation_source IN ('OPERA','SevenRooms','Direct')),
      suite_number TEXT,
      allergen_profile_json TEXT NOT NULL DEFAULT '[]',
      palate_memory_json TEXT NOT NULL DEFAULT '{}',
      active_status TEXT NOT NULL DEFAULT 'ACTIVE'
    );

    CREATE TABLE IF NOT EXISTS atelier_bespoke_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chair_code TEXT NOT NULL,
      guest_prompt_json TEXT NOT NULL,
      culinosavour_output_json TEXT NOT NULL,
      execution_mode TEXT NOT NULL,
      flavor_score REAL NOT NULL DEFAULT 0,
      allergen_verified INTEGER NOT NULL DEFAULT 0,
      chef_approved INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (chair_code) REFERENCES reserved_chairs(chair_code)
    );

    CREATE TABLE IF NOT EXISTS haccp_thermal_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dish_id TEXT NOT NULL,
      station_id TEXT NOT NULL,
      temp_c REAL NOT NULL,
      zone_status TEXT NOT NULL CHECK (zone_status IN ('SAFE_COLD','DANGER_ZONE','SAFE_HOT','LETHAL_COOK')),
      recorded_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS consistency_audits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      service_date TEXT NOT NULL,
      inspector_blind_variance REAL NOT NULL DEFAULT 0,
      sla_miss_pct REAL NOT NULL DEFAULT 0,
      green_star_edp REAL NOT NULL DEFAULT 0,
      waste_grams_saved REAL NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_atelier_chair ON atelier_bespoke_orders(chair_code);
    CREATE INDEX IF NOT EXISTS idx_haccp_zone ON haccp_thermal_logs(zone_status);
  `);

  // Seed 3 flagship Reserved Atelier Chairs idempotently
  const seedChair = db.prepare(`
    INSERT OR IGNORE INTO reserved_chairs
      (chair_code, guest_alias, reservation_source, suite_number, allergen_profile_json, palate_memory_json, active_status)
    VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')
  `);
  seedChair.run(
    'CHAIR-A1',
    'Royal Penthouse Guest',
    'OPERA',
    'PH-01',
    JSON.stringify([{ allergen: 'crustaceans', severity: 'anaphylactic' }]),
    JSON.stringify({ preferredStyle: 'Heritage Indian Tasting', likes: ['saffron', 'truffle', 'smoked_butter'] })
  );
  seedChair.run(
    'CHAIR-A2',
    'Anonymous Inspector Simulation',
    'SevenRooms',
    'DINING-02',
    JSON.stringify([]),
    JSON.stringify({ preferredStyle: 'Kaiseki-French', likes: ['yuzu', 'scallop', 'dashi'] })
  );
  seedChair.run(
    'CHAIR-A3',
    'Michelin-Key Wellness Guest',
    'OPERA',
    'KEY-408',
    JSON.stringify([{ allergen: 'milk', severity: 'intolerance' }, { allergen: 'peanuts', severity: 'anaphylactic' }]),
    JSON.stringify({ preferredStyle: 'Neo-Nordic', likes: ['chanterelle', 'black_garlic', 'buckwheat'] })
  );

  // Seed baseline Green Star audit row if empty
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM consistency_audits').get();
  if (countRow.cnt === 0) {
    db.prepare(`
      INSERT INTO consistency_audits (service_date, inspector_blind_variance, sla_miss_pct, green_star_edp, waste_grams_saved)
      VALUES (?, ?, ?, ?, ?)
    `).run(new Date().toISOString().slice(0, 10), 2.4, 3.8, 18.4, 1420);
  }

  return {
    db,
    getChair(chairCode) {
      const row = db.prepare('SELECT * FROM reserved_chairs WHERE chair_code = ? AND active_status = ?').get(chairCode, 'ACTIVE');
      if (!row) return null;
      return {
        ...row,
        allergenProfile: JSON.parse(row.allergen_profile_json),
        palateMemory: JSON.parse(row.palate_memory_json),
      };
    },
    listChairs() {
      return db.prepare('SELECT * FROM reserved_chairs ORDER BY chair_code').all().map((row) => ({
        ...row,
        allergenProfile: JSON.parse(row.allergen_profile_json),
        palateMemory: JSON.parse(row.palate_memory_json),
      }));
    },
    saveBespokeOrder({ chairCode, guestPrompt, output, executionMode, flavorScore, allergenVerified }) {
      const res = db.prepare(`
        INSERT INTO atelier_bespoke_orders
          (chair_code, guest_prompt_json, culinosavour_output_json, execution_mode, flavor_score, allergen_verified, chef_approved)
        VALUES (?, ?, ?, ?, ?, ?, 0)
      `).run(
        chairCode,
        JSON.stringify(guestPrompt),
        JSON.stringify(output),
        executionMode,
        Number(flavorScore || 0),
        allergenVerified ? 1 : 0
      );
      return Number(res.lastInsertRowid);
    },
    approveOrder(orderId) {
      db.prepare('UPDATE atelier_bespoke_orders SET chef_approved = 1 WHERE id = ?').run(orderId);
      return db.prepare('SELECT * FROM atelier_bespoke_orders WHERE id = ?').get(orderId);
    },
    logHaccp({ dishId, stationId, tempC, zoneStatus }) {
      db.prepare('INSERT INTO haccp_thermal_logs (dish_id, station_id, temp_c, zone_status) VALUES (?, ?, ?, ?)').run(
        dishId,
        stationId,
        Number(tempC),
        zoneStatus
      );
    },
    getLedgerSummary() {
      const orders = db.prepare('SELECT id, chair_code, execution_mode, flavor_score, allergen_verified, chef_approved, created_at FROM atelier_bespoke_orders ORDER BY id DESC LIMIT 20').all();
      const haccp = db.prepare('SELECT * FROM haccp_thermal_logs ORDER BY id DESC LIMIT 25').all();
      const audits = db.prepare('SELECT * FROM consistency_audits ORDER BY id DESC LIMIT 15').all();
      return { orders, haccp, audits };
    },
    async createHotBackup(destinationPath) {
      mkdirSync(dirname(destinationPath), { recursive: true });
      if (typeof sqlite.backup === 'function') {
        await sqlite.backup(db, destinationPath);
        return { ok: true, destinationPath, mode: 'node:sqlite.backup' };
      }
      return { ok: false, error: 'sqlite.backup unavailable in this Node runtime' };
    },
    close() {
      db.close();
    },
  };
}
