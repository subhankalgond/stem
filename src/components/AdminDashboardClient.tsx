"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Shield,
  Users,
  Gamepad2,
  Trophy,
  Award,
  CheckCircle2,
  Edit3,
  History,
  UserPlus,
  Calculator,
  ExternalLink,
} from "lucide-react";
import type {
  AuditLogRecord,
  GameRecord,
  ParticipantRecord,
  PointsTransactionRecord,
} from "@/lib/db/types";
import { calculateNormalizedScore } from "@/lib/scoring";

interface AdminDashboardData {
  stats: {
    totalParticipants: number;
    totalGames: number;
    completedGames: number;
    activeGames: number;
    totalPointsDistributed: number;
    topThree: ParticipantRecord[];
  };
  participants: ParticipantRecord[];
  games: GameRecord[];
  recentTransactions: PointsTransactionRecord[];
  auditLogs: AuditLogRecord[];
}

export default function AdminDashboardClient({
  initialData,
  adminEmail,
}: {
  initialData: AdminDashboardData;
  adminEmail: string;
}) {
  const [data, setData] = useState<AdminDashboardData>(initialData);
  const [activeTab, setActiveTab] = useState<
    "results" | "participants" | "games" | "transactions"
  >("results");
  const [bannerMsg, setBannerMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Result Management State (8-step flow)
  const [selectedGameId, setSelectedGameId] = useState<number>(
    initialData.games[0]?.id ?? 1
  );
  const [participantSearch, setParticipantSearch] = useState("");
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>("");
  const [rawPoints, setRawPoints] = useState<string>("0");
  const [finishingRank, setFinishingRank] = useState<string>("");
  const [performanceNote, setPerformanceNote] = useState("");
  const [isCorrection, setIsCorrection] = useState(false);
  const [correctionReason, setCorrectionReason] = useState("");
  const [previewApproved, setPreviewApproved] = useState(false);
  const [submittingResult, setSubmittingResult] = useState(false);

  // Participant Manual Registration State
  const [newFullName, setNewFullName] = useState("");
  const [newUsn, setNewUsn] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [editPartId, setEditPartId] = useState<string | null>(null);
  const [editPartName, setEditPartName] = useState("");
  const [editPartPhone, setEditPartPhone] = useState("");
  const [editTieBreaker, setEditTieBreaker] = useState("0");

  // Game Editor State
  const [editGameId, setEditGameId] = useState<number>(
    initialData.games[0]?.id ?? 1
  );
  const currentEditGame = useMemo(
    () => data.games.find((g) => g.id === editGameId) || data.games[0],
    [data.games, editGameId]
  );
  const [gameStatus, setGameStatus] = useState<string>(
    currentEditGame?.status || "active"
  );
  const [gameScoringType, setGameScoringType] = useState<string>(
    currentEditGame?.scoring_type || "skill_based"
  );
  const [gameMaxRaw, setGameMaxRaw] = useState<string>(
    String(currentEditGame?.max_raw_points ?? 20)
  );
  const [gameWinningCond, setGameWinningCond] = useState<string>(
    currentEditGame?.winning_condition || ""
  );
  const [gameScoringNotes, setGameScoringNotes] = useState<string>(
    currentEditGame?.scoring_notes || ""
  );

  async function reloadDashboard() {
    const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
    if (res.ok) {
      const fresh = await res.json();
      setData(fresh);
    }
  }

  const selectedGame = useMemo(
    () => data.games.find((g) => g.id === selectedGameId) || data.games[0],
    [data.games, selectedGameId]
  );

  const filteredParticipants = useMemo(() => {
    const q = participantSearch.trim().toLowerCase();
    if (!q) return data.participants;
    return data.participants.filter(
      (p) =>
        p.full_name.toLowerCase().includes(q) ||
        p.participant_code.toLowerCase().includes(q) ||
        p.usn.toLowerCase().includes(q)
    );
  }, [data.participants, participantSearch]);

  const selectedParticipant = useMemo(
    () => data.participants.find((p) => p.id === selectedParticipantId) || null,
    [data.participants, selectedParticipantId]
  );

  const previewCalculation = useMemo(() => {
    const maxRaw = Number(selectedGame?.max_raw_points ?? 20);
    const raw = Number(rawPoints);
    if (!Number.isFinite(raw) || raw < 0 || raw > maxRaw) {
      return { valid: false, score: 0, maxRaw };
    }
    try {
      const score = calculateNormalizedScore(raw, maxRaw);
      return { valid: true, score, maxRaw };
    } catch {
      return { valid: false, score: 0, maxRaw };
    }
  }, [rawPoints, selectedGame]);

  async function handlePublishScore() {
    if (!selectedParticipant || !selectedGame || !previewCalculation.valid) {
      setBannerMsg({
        type: "err",
        text: "Select a participant and enter valid performance points within the game's max raw limit.",
      });
      return;
    }
    if (!previewApproved) {
      setBannerMsg({
        type: "err",
        text: "Please check 'Approve Result Preview' before publishing.",
      });
      return;
    }

    setSubmittingResult(true);
    setBannerMsg(null);
    try {
      const res = await fetch("/api/admin/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participantId: selectedParticipant.id,
          gameId: selectedGame.id,
          rawPoints: Number(rawPoints),
          maxPossiblePoints: previewCalculation.maxRaw,
          finishingRank: finishingRank ? Number(finishingRank) : null,
          performanceNote,
          isCorrection,
          reason:
            correctionReason ||
            (isCorrection
              ? "Authorized admin score correction"
              : "Official station score published"),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBannerMsg({ type: "err", text: json.error || "Failed to publish." });
        return;
      }

      setBannerMsg({
        type: "ok",
        text: `Published ${json.result.normalizedScore}/20 pts for ${selectedParticipant.full_name} in ${selectedGame.name}. Leaderboard updated!`,
      });
      setPreviewApproved(false);
      setPerformanceNote("");
      setCorrectionReason("");
      await reloadDashboard();
    } finally {
      setSubmittingResult(false);
    }
  }

  async function handleManualRegister(e: React.FormEvent) {
    e.preventDefault();
    setBannerMsg(null);
    const res = await fetch("/api/admin/participants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: newFullName,
        usn: newUsn,
        phone: newPhone,
        email: newEmail,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setBannerMsg({ type: "err", text: json.error || "Registration failed." });
      return;
    }
    setBannerMsg({
      type: "ok",
      text: `Registered ${json.participant.fullName} (${json.participant.participantCode}).`,
    });
    setNewFullName("");
    setNewUsn("");
    setNewPhone("");
    setNewEmail("");
    await reloadDashboard();
  }

  async function handleSaveParticipantEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editPartId) return;
    setBannerMsg(null);
    const res = await fetch("/api/admin/participants", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        participantId: editPartId,
        fullName: editPartName,
        phone: editPartPhone,
        tieBreakerScore: Number(editTieBreaker) || 0,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setBannerMsg({ type: "err", text: json.error || "Update failed." });
      return;
    }
    setEditPartId(null);
    setBannerMsg({ type: "ok", text: "Participant details updated." });
    await reloadDashboard();
  }

  function selectGameToEdit(g: GameRecord) {
    setEditGameId(g.id);
    setGameStatus(g.status);
    setGameScoringType(g.scoring_type || "skill_based");
    setGameMaxRaw(String(g.max_raw_points ?? 20));
    setGameWinningCond(g.winning_condition);
    setGameScoringNotes(g.scoring_notes || "");
  }

  async function handleSaveGameConfig(e: React.FormEvent) {
    e.preventDefault();
    setBannerMsg(null);
    const res = await fetch("/api/admin/games", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gameId: editGameId,
        status: gameStatus,
        scoringType: gameScoringType,
        maxRawPoints: Number(gameMaxRaw),
        winningCondition: gameWinningCond,
        scoringNotes: gameScoringNotes,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setBannerMsg({ type: "err", text: json.error || "Failed to update game." });
      return;
    }
    setBannerMsg({ type: "ok", text: `Game #${editGameId} configuration saved.` });
    await reloadDashboard();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#ff7a2f] border-2 border-black text-xs font-extrabold uppercase text-black">
            <Shield className="w-3.5 h-3.5" />
            Protected Admin Command Center
          </span>
          <h1 className="mt-2 font-display italic text-4xl sm:text-5xl text-white gta-title-outline">
            BLOCKTOPIA ADMIN
          </h1>
          <p className="text-xs text-[#cbb8c7] mt-1">
            Signed in as <strong className="text-white">{adminEmail}</strong>
          </p>
        </div>

        <Link
          href="/leaderboard"
          className="cel-btn-dark px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5"
        >
          View Live Leaderboard
          <ExternalLink className="w-3.5 h-3.5 text-[#ff2a85]" />
        </Link>
      </div>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="cel-card rounded-xl p-4">
          <div className="flex items-center justify-between text-[#cbb8c7] text-xs font-bold uppercase">
            Participants
            <Users className="w-4 h-4 text-[#ff2a85]" />
          </div>
          <div className="mt-2 font-condensed font-extrabold text-3xl text-white">
            {data.stats.totalParticipants}
          </div>
        </div>

        <div className="cel-card rounded-xl p-4">
          <div className="flex items-center justify-between text-[#cbb8c7] text-xs font-bold uppercase">
            Total Games
            <Gamepad2 className="w-4 h-4 text-[#ff7a2f]" />
          </div>
          <div className="mt-2 font-condensed font-extrabold text-3xl text-white">
            {data.stats.totalGames}
          </div>
        </div>

        <div className="cel-card rounded-xl p-4">
          <div className="flex items-center justify-between text-[#cbb8c7] text-xs font-bold uppercase">
            Active / Done
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-condensed font-extrabold text-3xl text-white">
            {data.stats.activeGames}{" "}
            <span className="text-lg text-[#cbb8c7]">
              / {data.stats.completedGames}
            </span>
          </div>
        </div>

        <div className="cel-card rounded-xl p-4">
          <div className="flex items-center justify-between text-[#cbb8c7] text-xs font-bold uppercase">
            Points Awarded
            <Award className="w-4 h-4 text-[#ffb347]" />
          </div>
          <div className="mt-2 font-condensed font-extrabold text-3xl text-[#ff2a85]">
            {data.stats.totalPointsDistributed}
          </div>
        </div>

        <div className="cel-card-pink rounded-xl p-4 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-[#cbb8c7] text-xs font-bold uppercase">
            Top 3 Leaders
            <Trophy className="w-4 h-4 text-[#ffb347]" />
          </div>
          <div className="mt-2 space-y-0.5 text-xs">
            {data.stats.topThree.length === 0 ? (
              <span className="text-[#cbb8c7]/70">No players yet</span>
            ) : (
              data.stats.topThree.map((p, idx) => (
                <div key={p.id} className="flex justify-between font-semibold">
                  <span className="truncate text-white">
                    {idx + 1}. {p.full_name}
                  </span>
                  <span className="text-[#ff2a85] ml-2">{p.total_points}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {bannerMsg && (
        <div
          className={`p-4 rounded-xl border-2 text-sm font-semibold ${
            bannerMsg.type === "ok"
              ? "bg-emerald-950/70 border-emerald-500 text-emerald-200"
              : "bg-red-950/70 border-red-500 text-red-200"
          }`}
        >
          {bannerMsg.text}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b-2 border-black pb-3">
        {[
          { id: "results", label: "Result & Score Publishing", icon: Calculator },
          { id: "participants", label: "Participant Management", icon: Users },
          { id: "games", label: "16 Games & Rules", icon: Gamepad2 },
          { id: "transactions", label: "Transactions & Audit", icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-2 border-2 border-black cursor-pointer transition-colors ${
                active
                  ? "bg-[#ff2a85] text-white shadow-[3px_3px_0_#000]"
                  : "bg-[#140b1c] text-[#cbb8c7] hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: RESULT MANAGEMENT (8-STEP FLOW) */}
      {activeTab === "results" && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 cel-card rounded-2xl p-6 space-y-5">
            <h2 className="font-display italic text-2xl text-white">
              PUBLISH STATION RESULT
            </h2>

            {/* Step 1: Select Game */}
            <div>
              <label className="block text-xs font-bold uppercase text-[#cbb8c7] mb-1.5">
                1. Select Game Station
              </label>
              <select
                value={selectedGameId}
                onChange={(e) => {
                  setSelectedGameId(Number(e.target.value));
                  setPreviewApproved(false);
                }}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white focus:outline-none focus:border-[#ff2a85]"
              >
                {data.games.map((g) => (
                  <option key={g.id} value={g.id}>
                    #{g.id} — {g.name} (Max Raw: {g.max_raw_points} pts)
                  </option>
                ))}
              </select>
            </div>

            {/* Step 2 & 3: Search & Select Participant */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-[#cbb8c7] mb-1.5">
                  2. Search Participant
                </label>
                <input
                  type="text"
                  value={participantSearch}
                  onChange={(e) => setParticipantSearch(e.target.value)}
                  placeholder="Name, BLK-1001, or USN..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white focus:outline-none focus:border-[#ff2a85]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#cbb8c7] mb-1.5">
                  3. Select Participant
                </label>
                <select
                  value={selectedParticipantId}
                  onChange={(e) => {
                    setSelectedParticipantId(e.target.value);
                    setPreviewApproved(false);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white focus:outline-none focus:border-[#ff2a85]"
                >
                  <option value="">-- Choose Participant --</option>
                  {filteredParticipants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.participant_code} • {p.full_name} ({p.usn})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Step 4: Enter Performance */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-[#cbb8c7] mb-1.5">
                  4. Participant Raw Points (Max: {selectedGame?.max_raw_points ?? 20})
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={selectedGame?.max_raw_points ?? 20}
                  value={rawPoints}
                  onChange={(e) => {
                    setRawPoints(e.target.value);
                    setPreviewApproved(false);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white focus:outline-none focus:border-[#ff2a85]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#cbb8c7] mb-1.5">
                  Finishing Rank (Optional)
                </label>
                <input
                  type="number"
                  min={1}
                  value={finishingRank}
                  onChange={(e) => setFinishingRank(e.target.value)}
                  placeholder="e.g. 1 for 1st place"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white focus:outline-none focus:border-[#ff2a85]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-[#cbb8c7] mb-1.5">
                  Performance Note
                </label>
                <input
                  type="text"
                  value={performanceNote}
                  onChange={(e) => setPerformanceNote(e.target.value)}
                  placeholder="e.g. Stopped at 9.94s / 5 cups cleared"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white focus:outline-none focus:border-[#ff2a85]"
                />
              </div>

              <div className="flex flex-col justify-end">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#ffb347] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isCorrection}
                    onChange={(e) => setIsCorrection(e.target.checked)}
                    className="w-4 h-4 accent-[#ff2a85]"
                  />
                  Authorized Score Correction (Overwrite Existing)
                </label>
                {isCorrection && (
                  <input
                    type="text"
                    value={correctionReason}
                    onChange={(e) => setCorrectionReason(e.target.value)}
                    placeholder="Reason for correction (logged in audit)"
                    className="mt-2 w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-[#ff7a2f] text-xs text-white"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Step 5, 6, 7, 8: Calculation Preview, Approval & Publish */}
          <aside className="cel-card-pink rounded-2xl p-6 flex flex-col justify-between space-y-5">
            <div>
              <h3 className="font-display italic text-2xl text-[#ff2a85]">
                SCORE PREVIEW
              </h3>
              <p className="text-xs text-[#cbb8c7] mt-1">
                Formula: (Raw Points ÷ Max Possible) × 20
              </p>

              <div className="mt-5 p-4 rounded-xl bg-[#0a060e] border-2 border-black space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#cbb8c7]">Game:</span>
                  <span className="font-bold text-white text-right">
                    #{selectedGame?.id}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#cbb8c7]">Player:</span>
                  <span className="font-bold text-white text-right">
                    {selectedParticipant
                      ? `${selectedParticipant.full_name} (${selectedParticipant.participant_code})`
                      : "Not selected"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#cbb8c7]">Raw Score:</span>
                  <span className="font-bold text-[#ffb347]">
                    {rawPoints || 0} / {previewCalculation.maxRaw}
                  </span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-between items-baseline">
                  <span className="font-bold text-white">Normalized:</span>
                  <span className="font-display italic text-4xl text-[#ff2a85]">
                    {previewCalculation.valid ? previewCalculation.score : "ERR"}{" "}
                    <span className="text-sm text-[#cbb8c7] font-sans not-italic">
                      / 20
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-start gap-2.5 text-xs font-semibold text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={previewApproved}
                  onChange={(e) => setPreviewApproved(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[#ff2a85]"
                />
                <span>
                  I approve this calculated station result and authorize
                  publishing to the live leaderboard.
                </span>
              </label>

              <button
                type="button"
                disabled={submittingResult}
                onClick={handlePublishScore}
                className="cel-btn-pink w-full py-3 rounded-lg font-bold text-sm uppercase tracking-wider cursor-pointer disabled:opacity-60"
              >
                {submittingResult ? "Publishing..." : "Approve & Publish Score"}
              </button>
            </div>
          </aside>
        </section>
      )}

      {/* TAB 2: PARTICIPANT MANAGEMENT */}
      {activeTab === "participants" && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="cel-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#ff2a85]" />
              <h2 className="font-display italic text-2xl text-white">
                MANUAL REGISTRATION
              </h2>
            </div>

            <form onSubmit={handleManualRegister} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={newFullName}
                onChange={(e) => setNewFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="USN (e.g. 1MS23CS099)"
                value={newUsn}
                onChange={(e) => setNewUsn(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white uppercase"
              />
              <input
                type="tel"
                required
                placeholder="Phone Number"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white"
              />
              <button
                type="submit"
                className="cel-btn-pink w-full py-2.5 rounded-lg text-xs font-bold uppercase cursor-pointer"
              >
                Register Participant
              </button>
            </form>

            {editPartId && (
              <form
                onSubmit={handleSaveParticipantEdit}
                className="pt-4 border-t border-white/15 space-y-3"
              >
                <h3 className="text-xs font-bold uppercase text-[#ffb347]">
                  Editing Participant
                </h3>
                <input
                  type="text"
                  required
                  value={editPartName}
                  onChange={(e) => setEditPartName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white"
                />
                <input
                  type="tel"
                  required
                  value={editPartPhone}
                  onChange={(e) => setEditPartPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white"
                />
                <div>
                  <label className="block text-[11px] text-[#cbb8c7] mb-1">
                    Tie-Breaker Score
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={editTieBreaker}
                    onChange={(e) => setEditTieBreaker(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="cel-btn-pink flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditPartId(null)}
                    className="cel-btn-dark px-3 py-2 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="lg:col-span-2 cel-card rounded-2xl p-6 overflow-x-auto">
            <h2 className="font-display italic text-2xl text-white mb-4">
              ALL PARTICIPANTS ({data.participants.length})
            </h2>
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/15 text-[#cbb8c7] uppercase text-xs">
                  <th className="py-2 pr-3">ID</th>
                  <th className="py-2 pr-3">Name / USN</th>
                  <th className="py-2 pr-3">Games</th>
                  <th className="py-2 pr-3">Points</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {data.participants.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-3 font-bold text-[#ff7a2f]">
                      {p.participant_code}
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-white">{p.full_name}</div>
                      <div className="text-[11px] text-[#cbb8c7]">
                        {p.usn} • {p.phone}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 text-[#cbb8c7]">
                      {p.games_completed}/16
                    </td>
                    <td className="py-2.5 pr-3 font-bold text-[#ff2a85]">
                      {p.total_points}
                    </td>
                    <td className="py-2.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditPartId(p.id);
                          setEditPartName(p.full_name);
                          setEditPartPhone(p.phone);
                          setEditTieBreaker(String(p.tie_breaker_score ?? 0));
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0a060e] border border-white/20 text-xs text-white hover:border-[#ff2a85] cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        Edit
                      </button>
                      <Link
                        href={`/profile/${p.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0a060e] border border-white/20 text-xs text-[#ffb347] hover:border-[#ffb347]"
                      >
                        Card
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: GAME MANAGEMENT */}
      {activeTab === "games" && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 cel-card rounded-2xl p-6 space-y-3 max-h-[600px] overflow-y-auto">
            <h2 className="font-display italic text-2xl text-white mb-2">
              ALL 16 STATIONS
            </h2>
            {data.games.map((g) => (
              <div
                key={g.id}
                className={`p-3.5 rounded-xl border-2 flex items-center justify-between gap-3 ${
                  g.id === editGameId
                    ? "bg-[#221230] border-[#ff2a85]"
                    : "bg-[#0a060e] border-black"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#ff7a2f]">
                    #{g.id} • {g.zone} • {g.status.toUpperCase()}
                  </div>
                  <div className="font-bold text-white truncate">{g.name}</div>
                  <div className="text-xs text-[#cbb8c7]">
                    {g.scoring_type === "single_winner"
                      ? "Single-Winner"
                      : "Skill-Based"}{" "}
                    • Max Raw: {g.max_raw_points} pts
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => selectGameToEdit(g)}
                  className="cel-btn-dark px-3 py-1.5 rounded-md text-xs font-bold shrink-0 cursor-pointer"
                >
                  Configure
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSaveGameConfig}
            className="cel-card-pink rounded-2xl p-6 space-y-4 self-start"
          >
            <h3 className="font-display italic text-2xl text-[#ff2a85]">
              CONFIGURE STATION #{editGameId}
            </h3>
            <p className="text-xs font-bold text-white">
              {currentEditGame?.name}
            </p>

            <div>
              <label className="block text-xs font-bold uppercase text-[#cbb8c7] mb-1">
                Status
              </label>
              <select
                value={gameStatus}
                onChange={(e) => setGameStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white"
              >
                <option value="active">Active</option>
                <option value="upcoming">Upcoming</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#cbb8c7] mb-1">
                Scoring Type
              </label>
              <select
                value={gameScoringType}
                onChange={(e) => setGameScoringType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white"
              >
                <option value="skill_based">Skill-Based</option>
                <option value="single_winner">Single-Winner</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#cbb8c7] mb-1">
                Max Raw Points (Normalizes to 20)
              </label>
              <input
                type="number"
                min={1}
                step="0.5"
                value={gameMaxRaw}
                onChange={(e) => setGameMaxRaw(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#cbb8c7] mb-1">
                Winning Condition
              </label>
              <textarea
                rows={2}
                value={gameWinningCond}
                onChange={(e) => setGameWinningCond(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#cbb8c7] mb-1">
                Scoring Notes
              </label>
              <textarea
                rows={2}
                value={gameScoringNotes}
                onChange={(e) => setGameScoringNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="cel-btn-pink w-full py-2.5 rounded-lg text-xs font-bold uppercase cursor-pointer"
            >
              Save Game Settings
            </button>
          </form>
        </section>
      )}

      {/* TAB 4: TRANSACTIONS & AUDIT LOGS */}
      {activeTab === "transactions" && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="cel-card rounded-2xl p-6 overflow-x-auto">
            <h2 className="font-display italic text-2xl text-white mb-4">
              POINTS TRANSACTIONS
            </h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/15 text-[#cbb8c7] uppercase">
                  <th className="py-2 pr-2">Player</th>
                  <th className="py-2 pr-2">Game</th>
                  <th className="py-2 pr-2">Type</th>
                  <th className="py-2">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {data.recentTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-2 pr-2 font-semibold text-white">
                      {tx.participant_name} ({tx.participant_code})
                    </td>
                    <td className="py-2 pr-2 text-[#cbb8c7]">
                      {tx.game_name || "-"}
                    </td>
                    <td className="py-2 pr-2 uppercase text-[#ffb347] font-bold">
                      {tx.action_type}
                    </td>
                    <td className="py-2 font-bold text-[#ff2a85]">
                      {tx.new_score}/20
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="cel-card rounded-2xl p-6 overflow-x-auto">
            <h2 className="font-display italic text-2xl text-white mb-4">
              ADMIN AUDIT LOG
            </h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/15 text-[#cbb8c7] uppercase">
                  <th className="py-2 pr-2">Action</th>
                  <th className="py-2 pr-2">Actor</th>
                  <th className="py-2">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {data.auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-2 font-bold text-[#ff7a2f]">
                      {log.action}
                    </td>
                    <td className="py-2 pr-2 text-[#cbb8c7]">
                      {log.actor_email}
                    </td>
                    <td className="py-2 text-[#cbb8c7]/70">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
