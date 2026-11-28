import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

function extractCookie(res) {
  const raw = res.headers.get("set-cookie");
  if (!raw) return "";
  return raw.split(";")[0];
}

async function run() {
  console.log("1. Checking /api/home and /api/games...");
  const homeRes = await fetch(`${BASE}/api/home`);
  assert.equal(homeRes.status, 200);
  const homeData = await homeRes.json();
  assert.equal(homeData.stats.totalGames, 16);

  const gamesRes = await fetch(`${BASE}/api/games`);
  assert.equal(gamesRes.status, 200);
  const gamesData = await gamesRes.json();
  assert.equal(gamesData.games.length, 16);

  console.log("2. Testing participant registration & duplicate USN protection...");
  const testEmail = `smoke_${Date.now()}@blocktopia.test`;
  const testUsn = `1MS99SM${Math.floor(100 + Math.random() * 900)}`;

  const regRes = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Smoke Test Player",
      usn: testUsn,
      phone: "9876543210",
      email: testEmail,
      password: "TestPassword123",
    }),
  });
  assert.equal(regRes.status, 201);
  const regData = await regRes.json();
  const participantId = regData.participant.id;
  const participantCookie = extractCookie(regRes);
  assert.ok(participantCookie.includes("blocktopia_session="));

  const dupRes = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Duplicate USN Player",
      usn: testUsn,
      phone: "9876543211",
      email: `dup_${Date.now()}@blocktopia.test`,
      password: "TestPassword123",
    }),
  });
  assert.equal(dupRes.status, 409);

  console.log("3. Testing participant RBAC (blocked from admin endpoints)...");
  const forbiddenDash = await fetch(`${BASE}/api/admin/dashboard`, {
    headers: { Cookie: participantCookie },
  });
  assert.equal(forbiddenDash.status, 403);

  const forbiddenScore = await fetch(`${BASE}/api/admin/results`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: participantCookie },
    body: JSON.stringify({ participantId, gameId: 1, rawPoints: 20 }),
  });
  assert.equal(forbiddenScore.status, 403);

  console.log("4. Testing admin login, score normalization, duplicate protection & correction...");
  const adminLogin = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_INIT_EMAIL || "admin@blocktopia.edu",
      password: process.env.ADMIN_INIT_PASSWORD || "BLOCKTOPIA",
    }),
  });
  assert.equal(adminLogin.status, 200);
  const adminCookie = extractCookie(adminLogin);

  // Game #2 has max_raw_points = 10 -> rawPoints 7.5 => normalized = (7.5/10)*20 = 15
  const pubRes = await fetch(`${BASE}/api/admin/results`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      participantId,
      gameId: 2,
      rawPoints: 7.5,
      performanceNote: "Smoke test run",
    }),
  });
  assert.equal(pubRes.status, 201);
  const pubJson = await pubRes.json();
  assert.equal(pubJson.result.normalizedScore, 15);

  // Duplicate submission must be blocked (409)
  const dupScoreRes = await fetch(`${BASE}/api/admin/results`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      participantId,
      gameId: 2,
      rawPoints: 8,
    }),
  });
  assert.equal(dupScoreRes.status, 409);

  // Correction must succeed
  const corrRes = await fetch(`${BASE}/api/admin/results`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      participantId,
      gameId: 2,
      rawPoints: 9,
      isCorrection: true,
      reason: "Smoke test correction",
    }),
  });
  assert.equal(corrRes.status, 201);
  const corrJson = await corrRes.json();
  assert.equal(corrJson.result.normalizedScore, 18);

  console.log("5. Verifying live leaderboard & profile sync...");
  const lbRes = await fetch(`${BASE}/api/leaderboard`);
  assert.equal(lbRes.status, 200);
  const lbJson = await lbRes.json();
  const found = lbJson.leaderboard.find((p) => p.id === participantId);
  assert.ok(found, "Participant should appear on leaderboard");
  assert.equal(found.total_points, 18);
  assert.equal(found.games_completed, 1);

  console.log("6. Cleaning up smoke test participant from database...");
  const db = new DatabaseSync(path.join(process.cwd(), "data", "blocktopia.db"));
  db.prepare(`DELETE FROM points_transactions WHERE participant_id = ?`).run(participantId);
  db.prepare(`DELETE FROM game_results WHERE participant_id = ?`).run(participantId);
  db.prepare(`DELETE FROM game_participations WHERE participant_id = ?`).run(participantId);
  db.prepare(`DELETE FROM participants WHERE id = ?`).run(participantId);
  db.prepare(`DELETE FROM profiles WHERE email = ?`).run(testEmail);
  db.prepare(`DELETE FROM audit_logs WHERE details LIKE ?`).run(`%${testUsn}%`);

  console.log("ALL API & SECURITY SMOKE TESTS PASSED!");
}

run().catch((err) => {
  console.error("Smoke test failed:", err);
  process.exit(1);
});
