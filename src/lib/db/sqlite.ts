import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { ALL_16_GAMES } from "@/lib/games-data";
import { hashPassword, verifyPassword } from "@/lib/security/auth";
import { calculateNormalizedScore } from "@/lib/scoring";
import { broadcastLeaderboardUpdate } from "@/lib/realtime";
import type {
  AuditLogRecord,
  GameRecord,
  GameResultRecord,
  ParticipantRecord,
  PointsTransactionRecord,
} from "./types";

const globalForDb = globalThis as unknown as {
  __blocktopiaDb?: DatabaseSync;
};

function toPlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function getDbPath(): string {
  const dir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, "blocktopia.db");
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'participant' CHECK (role IN ('participant', 'admin')),
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS participants (
      id TEXT PRIMARY KEY,
      profile_id TEXT UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
      participant_code TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      usn TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      total_points REAL NOT NULL DEFAULT 0 CHECK (total_points >= 0 AND total_points <= 320),
      games_completed INTEGER NOT NULL DEFAULT 0 CHECK (games_completed >= 0 AND games_completed <= 16),
      tie_breaker_score REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      zone TEXT NOT NULL,
      description TEXT NOT NULL,
      how_to_play TEXT NOT NULL,
      winning_condition TEXT NOT NULL,
      estimated_duration TEXT NOT NULL,
      required_equipment TEXT NOT NULL,
      banner_image TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'upcoming', 'completed', 'paused')),
      is_featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS game_rules (
      id TEXT PRIMARY KEY,
      game_id INTEGER UNIQUE NOT NULL REFERENCES games(id) ON DELETE CASCADE,
      scoring_type TEXT NOT NULL DEFAULT 'skill_based' CHECK (scoring_type IN ('single_winner', 'skill_based')),
      max_raw_points REAL NOT NULL DEFAULT 20 CHECK (max_raw_points > 0),
      normalized_max REAL NOT NULL DEFAULT 20 CHECK (normalized_max = 20),
      rank_points_json TEXT NOT NULL DEFAULT '{"1":20,"2":15,"3":10,"default":5}',
      scoring_notes TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS game_participations (
      id TEXT PRIMARY KEY,
      participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
      game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'in_progress', 'completed')),
      checked_in_at TEXT NOT NULL DEFAULT (datetime('now')),
      completed_at TEXT,
      UNIQUE (participant_id, game_id)
    );

    CREATE TABLE IF NOT EXISTS game_results (
      id TEXT PRIMARY KEY,
      participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
      game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
      raw_points REAL NOT NULL CHECK (raw_points >= 0),
      max_possible_points REAL NOT NULL CHECK (max_possible_points > 0),
      normalized_score REAL NOT NULL CHECK (normalized_score >= 0 AND normalized_score <= 20),
      finishing_rank INTEGER,
      performance_note TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'approved', 'published')),
      approved_by TEXT REFERENCES profiles(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (participant_id, game_id)
    );

    CREATE TABLE IF NOT EXISTS points_transactions (
      id TEXT PRIMARY KEY,
      participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
      game_id INTEGER REFERENCES games(id) ON DELETE SET NULL,
      result_id TEXT REFERENCES game_results(id) ON DELETE SET NULL,
      action_type TEXT NOT NULL CHECK (action_type IN ('award', 'correction', 'tie_breaker')),
      previous_score REAL NOT NULL DEFAULT 0,
      new_score REAL NOT NULL,
      delta REAL NOT NULL,
      reason TEXT NOT NULL DEFAULT '',
      admin_id TEXT REFERENCES profiles(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      profile_id TEXT UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      admin_level TEXT NOT NULL DEFAULT 'super_admin' CHECK (admin_level IN ('super_admin', 'station_judge')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS competition_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      event_name TEXT NOT NULL DEFAULT 'BLOCKTOPIA – THE ULTIMATE GAME ZONE',
      max_score_per_game REAL NOT NULL DEFAULT 20,
      total_games INTEGER NOT NULL DEFAULT 16,
      max_overall_score REAL NOT NULL DEFAULT 320,
      tie_breaker_rule TEXT NOT NULL DEFAULT 'tie_breaker_score_then_games_completed_then_earliest',
      registration_open INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      actor_email TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_participants_lb
      ON participants (total_points DESC, tie_breaker_score DESC, games_completed DESC, created_at ASC);
  `);

  // Seed competition settings
  db.prepare(`INSERT OR IGNORE INTO competition_settings (id) VALUES (1)`).run();

  // Seed all 16 official BLOCKTOPIA games if not already present
  const existingGamesCount = (db.prepare(`SELECT COUNT(*) as cnt FROM games`).get() as { cnt: number }).cnt;
  if (existingGamesCount === 0) {
    const insertGame = db.prepare(`
      INSERT INTO games (
        id, slug, name, zone, description, how_to_play, winning_condition,
        estimated_duration, required_equipment, banner_image, status, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)
    `);
    const insertRule = db.prepare(`
      INSERT INTO game_rules (
        id, game_id, scoring_type, max_raw_points, normalized_max, rank_points_json, scoring_notes
      ) VALUES (?, ?, ?, ?, 20, ?, ?)
    `);

    for (const g of ALL_16_GAMES) {
      insertGame.run(
        g.id,
        g.slug,
        g.name,
        g.zone,
        g.description,
        g.howToPlay,
        g.winningCondition,
        g.estimatedDuration,
        g.requiredEquipment,
        g.bannerImage,
        g.isFeatured ? 1 : 0
      );
      insertRule.run(
        crypto.randomUUID(),
        g.id,
        g.scoringType,
        g.maxRawPoints,
        JSON.stringify({ "1": 20, "2": 15, "3": 10, default: 5 }),
        g.scoringNotes
      );
    }
  }

  // Seed default Admin account if no admin exists
  const adminCount = (db.prepare(`SELECT COUNT(*) as cnt FROM admin_users`).get() as { cnt: number }).cnt;
  if (adminCount === 0) {
    const adminId = crypto.randomUUID();
    const adminEmail = process.env.ADMIN_INIT_EMAIL || "admin@blocktopia.edu";
    const adminPass = process.env.ADMIN_INIT_PASSWORD || "BLOCKTOPIA";
    db.prepare(`
      INSERT INTO profiles (id, email, full_name, role, password_hash)
      VALUES (?, ?, 'Event Director', 'admin', ?)
    `).run(adminId, adminEmail.toLowerCase(), hashPassword(adminPass));
    db.prepare(`
      INSERT INTO admin_users (id, profile_id, admin_level) VALUES (?, ?, 'super_admin')
    `).run(crypto.randomUUID(), adminId);
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__blocktopiaDb) {
    const db = new DatabaseSync(getDbPath());
    initSchema(db);
    globalForDb.__blocktopiaDb = db;
  }
  return globalForDb.__blocktopiaDb;
}

function generateParticipantCode(db: DatabaseSync): string {
  const count = (db.prepare(`SELECT COUNT(*) as cnt FROM participants`).get() as { cnt: number }).cnt;
  let seq = 1001 + count;
  while (
    db.prepare(`SELECT 1 FROM participants WHERE participant_code = ?`).get(`BLK-${seq}`)
  ) {
    seq += 1;
  }
  return `BLK-${seq}`;
}

export function getHomeStats() {
  const db = getDb();
  const totalGames = (db.prepare(`SELECT COUNT(*) as cnt FROM games`).get() as { cnt: number }).cnt;
  const totalParticipants = (db.prepare(`SELECT COUNT(*) as cnt FROM participants`).get() as { cnt: number }).cnt;
  const topPlayer = db
    .prepare(
      `SELECT id, participant_code, full_name, total_points, games_completed
       FROM participants
       ORDER BY total_points DESC, tie_breaker_score DESC, games_completed DESC, created_at ASC
       LIMIT 1`
    )
    .get() as
    | {
        id: string;
        participant_code: string;
        full_name: string;
        total_points: number;
        games_completed: number;
      }
    | undefined;

  return toPlain({
    totalGames,
    totalParticipants,
    topPlayer: topPlayer || null,
  });
}

export function listGames(): GameRecord[] {
  const db = getDb();
  return toPlain(
    db
      .prepare(
        `SELECT g.*, r.scoring_type, r.max_raw_points, r.normalized_max, r.rank_points_json, r.scoring_notes
         FROM games g
         LEFT JOIN game_rules r ON r.game_id = g.id
         ORDER BY g.id ASC`
      )
      .all() as unknown as GameRecord[]
  );
}

export function getFeaturedGames(): GameRecord[] {
  const db = getDb();
  return toPlain(
    db
      .prepare(
        `SELECT g.*, r.scoring_type, r.max_raw_points, r.normalized_max, r.rank_points_json, r.scoring_notes
         FROM games g
         LEFT JOIN game_rules r ON r.game_id = g.id
         WHERE g.is_featured = 1
         ORDER BY g.id ASC
         LIMIT 5`
      )
      .all() as unknown as GameRecord[]
  );
}

export function getGameBySlug(slug: string): GameRecord | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT g.*, r.scoring_type, r.max_raw_points, r.normalized_max, r.rank_points_json, r.scoring_notes
       FROM games g
       LEFT JOIN game_rules r ON r.game_id = g.id
       WHERE g.slug = ?`
    )
    .get(slug) as GameRecord | undefined;
  return row ? toPlain(row) : null;
}

export function registerParticipant(input: {
  fullName: string;
  usn: string;
  phone: string;
  email: string;
  password: string;
  actorEmail?: string;
  actorId?: string | null;
}) {
  const db = getDb();
  const normalizedEmail = input.email.trim().toLowerCase();
  const normalizedUsn = input.usn.trim().toUpperCase();

  const existingUsn = db
    .prepare(`SELECT id FROM participants WHERE UPPER(usn) = ?`)
    .get(normalizedUsn);
  if (existingUsn) {
    throw new Error("A participant with this USN is already registered.");
  }

  const existingEmail = db
    .prepare(`SELECT id FROM profiles WHERE LOWER(email) = ?`)
    .get(normalizedEmail);
  if (existingEmail) {
    throw new Error("An account with this email already exists.");
  }

  const profileId = crypto.randomUUID();
  const participantId = crypto.randomUUID();
  const participantCode = generateParticipantCode(db);
  const passwordHash = hashPassword(input.password);

  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare(
      `INSERT INTO profiles (id, email, full_name, role, password_hash) VALUES (?, ?, ?, 'participant', ?)`
    ).run(profileId, normalizedEmail, input.fullName.trim(), passwordHash);

    db.prepare(
      `INSERT INTO participants (id, profile_id, participant_code, full_name, usn, phone, email)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      participantId,
      profileId,
      participantCode,
      input.fullName.trim(),
      normalizedUsn,
      input.phone.trim(),
      normalizedEmail
    );

    db.prepare(
      `INSERT INTO audit_logs (id, actor_id, actor_email, action, entity_type, entity_id, details)
       VALUES (?, ?, ?, 'PARTICIPANT_REGISTERED', 'participant', ?, ?)`
    ).run(
      crypto.randomUUID(),
      input.actorId ?? profileId,
      input.actorEmail ?? normalizedEmail,
      participantId,
      JSON.stringify({ participantCode, usn: normalizedUsn })
    );

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  broadcastLeaderboardUpdate("participant_registered");

  return {
    profileId,
    participantId,
    participantCode,
    email: normalizedEmail,
    fullName: input.fullName.trim(),
    usn: normalizedUsn,
  };
}

export function authenticateUser(email: string, password: string) {
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();
  const profile = db
    .prepare(`SELECT id, email, full_name, role, password_hash FROM profiles WHERE LOWER(email) = ?`)
    .get(normalizedEmail) as
    | { id: string; email: string; full_name: string; role: "participant" | "admin"; password_hash: string }
    | undefined;

  if (!profile || !verifyPassword(password, profile.password_hash)) {
    return null;
  }

  let participantId: string | null = null;
  if (profile.role === "participant") {
    const part = db
      .prepare(`SELECT id FROM participants WHERE profile_id = ?`)
      .get(profile.id) as { id: string } | undefined;
    participantId = part?.id || null;
  }

  return {
    userId: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    role: profile.role,
    participantId,
  };
}

export function getLeaderboard(search?: string): ParticipantRecord[] {
  const db = getDb();
  const all = db
    .prepare(
      `SELECT id, profile_id, participant_code, full_name, usn, phone, email,
              total_points, games_completed, tie_breaker_score, created_at, updated_at
       FROM participants
       ORDER BY total_points DESC, tie_breaker_score DESC, games_completed DESC, created_at ASC`
    )
    .all() as unknown as ParticipantRecord[];

  const ranked = all.map((p, idx) => ({ ...p, rank: idx + 1 }));

  if (!search || !search.trim()) {
    return toPlain(ranked);
  }
  const q = search.trim().toLowerCase();
  return toPlain(
    ranked.filter(
      (p) =>
        p.full_name.toLowerCase().includes(q) ||
        p.participant_code.toLowerCase().includes(q) ||
        p.usn.toLowerCase().includes(q)
    )
  );
}

export function getParticipantProfile(idOrCode: string) {
  const db = getDb();
  const ranked = getLeaderboard();
  const participant = ranked.find(
    (p) =>
      p.id === idOrCode ||
      p.participant_code.toUpperCase() === idOrCode.toUpperCase() ||
      p.profile_id === idOrCode
  );
  if (!participant) return null;

  const games = listGames();
  const results = db
    .prepare(
      `SELECT r.*, g.name as game_name, g.slug as game_slug
       FROM game_results r
       JOIN games g ON g.id = r.game_id
       WHERE r.participant_id = ? AND r.status = 'published'
       ORDER BY g.id ASC`
    )
    .all(participant.id) as unknown as GameResultRecord[];

  const transactions = db
    .prepare(
      `SELECT t.*, g.name as game_name
       FROM points_transactions t
       LEFT JOIN games g ON g.id = t.game_id
       WHERE t.participant_id = ?
       ORDER BY t.created_at DESC
       LIMIT 50`
    )
    .all(participant.id) as unknown as PointsTransactionRecord[];

  const resultsByGameId = new Map(results.map((r) => [r.game_id, r]));
  const inventory = games.map((g) => ({
    gameId: g.id,
    slug: g.slug,
    name: g.name,
    zone: g.zone,
    completed: resultsByGameId.has(g.id),
    result: resultsByGameId.get(g.id) || null,
  }));

  return toPlain({
    participant,
    results,
    transactions,
    inventory,
  });
}

export function publishOrCorrectGameResult(input: {
  participantId: string;
  gameId: number;
  rawPoints: number;
  maxPossiblePoints?: number;
  finishingRank?: number | null;
  performanceNote?: string;
  reason?: string;
  isCorrection?: boolean;
  adminProfileId: string;
  adminEmail: string;
}) {
  const db = getDb();

  const participant = db
    .prepare(`SELECT id, participant_code, full_name FROM participants WHERE id = ?`)
    .get(input.participantId) as
    | { id: string; participant_code: string; full_name: string }
    | undefined;
  if (!participant) throw new Error("Participant not found.");

  const game = db
    .prepare(
      `SELECT g.id, g.name, r.max_raw_points
       FROM games g
       JOIN game_rules r ON r.game_id = g.id
       WHERE g.id = ?`
    )
    .get(input.gameId) as { id: number; name: string; max_raw_points: number } | undefined;
  if (!game) throw new Error("Game not found.");

  const maxPossible = input.maxPossiblePoints ?? game.max_raw_points;
  const normalizedScore = calculateNormalizedScore(input.rawPoints, maxPossible);

  const existing = db
    .prepare(`SELECT id, normalized_score FROM game_results WHERE participant_id = ? AND game_id = ?`)
    .get(input.participantId, input.gameId) as
    | { id: string; normalized_score: number }
    | undefined;

  if (existing && !input.isCorrection) {
    throw new Error(
      `Duplicate score blocked: ${participant.full_name} already has a published score (${existing.normalized_score}/20) for ${game.name}. Use Score Correction to modify it.`
    );
  }

  db.exec("BEGIN IMMEDIATE");
  try {
    const now = new Date().toISOString();
    let resultId = existing?.id || crypto.randomUUID();
    const prevScore = existing ? existing.normalized_score : 0;

    if (existing) {
      db.prepare(
        `UPDATE game_results
         SET raw_points = ?, max_possible_points = ?, normalized_score = ?,
             finishing_rank = ?, performance_note = ?, status = 'published',
             approved_by = ?, updated_at = ?
         WHERE id = ?`
      ).run(
        input.rawPoints,
        maxPossible,
        normalizedScore,
        input.finishingRank ?? null,
        input.performanceNote || "",
        input.adminProfileId,
        now,
        resultId
      );
    } else {
      db.prepare(
        `INSERT INTO game_results (
           id, participant_id, game_id, raw_points, max_possible_points,
           normalized_score, finishing_rank, performance_note, status, approved_by, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?)`
      ).run(
        resultId,
        input.participantId,
        input.gameId,
        input.rawPoints,
        maxPossible,
        normalizedScore,
        input.finishingRank ?? null,
        input.performanceNote || "",
        input.adminProfileId,
        now,
        now
      );
    }

    // Upsert participation as completed
    const existingPart = db
      .prepare(`SELECT id FROM game_participations WHERE participant_id = ? AND game_id = ?`)
      .get(input.participantId, input.gameId);
    if (existingPart) {
      db.prepare(
        `UPDATE game_participations SET status = 'completed', completed_at = ? WHERE participant_id = ? AND game_id = ?`
      ).run(now, input.participantId, input.gameId);
    } else {
      db.prepare(
        `INSERT INTO game_participations (id, participant_id, game_id, status, completed_at)
         VALUES (?, ?, ?, 'completed', ?)`
      ).run(crypto.randomUUID(), input.participantId, input.gameId, now);
    }

    // Record transaction
    db.prepare(
      `INSERT INTO points_transactions (
         id, participant_id, game_id, result_id, action_type,
         previous_score, new_score, delta, reason, admin_id, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      input.participantId,
      input.gameId,
      resultId,
      existing ? "correction" : "award",
      prevScore,
      normalizedScore,
      Math.round((normalizedScore - prevScore) * 100) / 100,
      input.reason || (existing ? "Authorized score correction" : "Official station score published"),
      input.adminProfileId,
      now
    );

    // Recalculate participant totals atomically
    const agg = db
      .prepare(
        `SELECT COALESCE(ROUND(SUM(normalized_score), 2), 0) as total, COUNT(*) as cnt
         FROM game_results
         WHERE participant_id = ? AND status = 'published'`
      )
      .get(input.participantId) as { total: number; cnt: number };

    db.prepare(
      `UPDATE participants SET total_points = ?, games_completed = ?, updated_at = ? WHERE id = ?`
    ).run(agg.total, agg.cnt, now, input.participantId);

    // Audit log
    db.prepare(
      `INSERT INTO audit_logs (id, actor_id, actor_email, action, entity_type, entity_id, details, created_at)
       VALUES (?, ?, ?, ?, 'game_result', ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      input.adminProfileId,
      input.adminEmail,
      existing ? "SCORE_CORRECTED" : "SCORE_PUBLISHED",
      resultId,
      JSON.stringify({
        participantId: input.participantId,
        participantCode: participant.participant_code,
        gameId: input.gameId,
        rawPoints: input.rawPoints,
        maxPossible,
        previousScore: prevScore,
        normalizedScore,
        reason: input.reason || "",
      }),
      now
    );

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  broadcastLeaderboardUpdate("score_published");

  return {
    normalizedScore,
    maxPossible,
    rawPoints: input.rawPoints,
  };
}

export function updateGameAndRule(input: {
  gameId: number;
  name?: string;
  description?: string;
  winningCondition?: string;
  estimatedDuration?: string;
  requiredEquipment?: string;
  status?: "active" | "upcoming" | "completed" | "paused";
  scoringType?: "single_winner" | "skill_based";
  maxRawPoints?: number;
  scoringNotes?: string;
  adminProfileId: string;
  adminEmail: string;
}) {
  const db = getDb();
  const existing = db.prepare(`SELECT id FROM games WHERE id = ?`).get(input.gameId);
  if (!existing) throw new Error("Game not found.");

  const now = new Date().toISOString();
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare(
      `UPDATE games
       SET name = COALESCE(?, name),
           description = COALESCE(?, description),
           winning_condition = COALESCE(?, winning_condition),
           estimated_duration = COALESCE(?, estimated_duration),
           required_equipment = COALESCE(?, required_equipment),
           status = COALESCE(?, status),
           updated_at = ?
       WHERE id = ?`
    ).run(
      input.name ?? null,
      input.description ?? null,
      input.winningCondition ?? null,
      input.estimatedDuration ?? null,
      input.requiredEquipment ?? null,
      input.status ?? null,
      now,
      input.gameId
    );

    db.prepare(
      `UPDATE game_rules
       SET scoring_type = COALESCE(?, scoring_type),
           max_raw_points = COALESCE(?, max_raw_points),
           scoring_notes = COALESCE(?, scoring_notes),
           updated_at = ?
       WHERE game_id = ?`
    ).run(
      input.scoringType ?? null,
      input.maxRawPoints ?? null,
      input.scoringNotes ?? null,
      now,
      input.gameId
    );

    db.prepare(
      `INSERT INTO audit_logs (id, actor_id, actor_email, action, entity_type, entity_id, details, created_at)
       VALUES (?, ?, ?, 'GAME_UPDATED', 'game', ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      input.adminProfileId,
      input.adminEmail,
      String(input.gameId),
      JSON.stringify({ status: input.status, maxRawPoints: input.maxRawPoints, scoringType: input.scoringType }),
      now
    );

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function updateParticipantAdmin(input: {
  participantId: string;
  fullName?: string;
  phone?: string;
  tieBreakerScore?: number;
  adminProfileId: string;
  adminEmail: string;
}) {
  const db = getDb();
  const existing = db
    .prepare(`SELECT id, full_name FROM participants WHERE id = ?`)
    .get(input.participantId) as { id: string; full_name: string } | undefined;
  if (!existing) throw new Error("Participant not found.");

  const now = new Date().toISOString();
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare(
      `UPDATE participants
       SET full_name = COALESCE(?, full_name),
           phone = COALESCE(?, phone),
           tie_breaker_score = COALESCE(?, tie_breaker_score),
           updated_at = ?
       WHERE id = ?`
    ).run(
      input.fullName ?? null,
      input.phone ?? null,
      input.tieBreakerScore ?? null,
      now,
      input.participantId
    );

    db.prepare(
      `INSERT INTO audit_logs (id, actor_id, actor_email, action, entity_type, entity_id, details, created_at)
       VALUES (?, ?, ?, 'PARTICIPANT_UPDATED', 'participant', ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      input.adminProfileId,
      input.adminEmail,
      input.participantId,
      JSON.stringify({ fullName: input.fullName, tieBreakerScore: input.tieBreakerScore }),
      now
    );

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  broadcastLeaderboardUpdate("participant_updated");
}

export function getAdminDashboardData() {
  const db = getDb();
  const games = listGames();
  const leaderboard = getLeaderboard();

  const totalParticipants = leaderboard.length;
  const totalGames = games.length;
  const completedGames = games.filter((g) => g.status === "completed").length;
  const activeGames = games.filter((g) => g.status === "active").length;
  const totalPointsDistributed = Math.round(
    leaderboard.reduce((sum, p) => sum + Number(p.total_points || 0), 0) * 100
  ) / 100;
  const topThree = leaderboard.slice(0, 3);

  const recentTransactions = db
    .prepare(
      `SELECT t.*, p.full_name as participant_name, p.participant_code as participant_code, g.name as game_name
       FROM points_transactions t
       JOIN participants p ON p.id = t.participant_id
       LEFT JOIN games g ON g.id = t.game_id
       ORDER BY t.created_at DESC
       LIMIT 40`
    )
    .all() as unknown as PointsTransactionRecord[];

  const auditLogs = db
    .prepare(`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 40`)
    .all() as unknown as AuditLogRecord[];

  return toPlain({
    stats: {
      totalParticipants,
      totalGames,
      completedGames,
      activeGames,
      totalPointsDistributed,
      topThree,
    },
    participants: leaderboard,
    games,
    recentTransactions,
    auditLogs,
  });
}
