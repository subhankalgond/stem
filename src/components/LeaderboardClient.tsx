"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Crown, Search, ArrowUpDown, Radio, ExternalLink, Medal } from "lucide-react";

export interface LeaderboardEntry {
  id: string;
  participant_code: string;
  full_name: string;
  usn: string;
  total_points: number;
  games_completed: number;
  tie_breaker_score: number;
  rank?: number;
}

export default function LeaderboardClient({
  initialEntries,
}: {
  initialEntries: LeaderboardEntry[];
}) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>(initialEntries);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"points" | "games">("points");
  const [liveStatus, setLiveStatus] = useState<"live" | "reconnecting">("live");

  async function refreshLeaderboard() {
    try {
      const res = await fetch("/api/leaderboard", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setEntries(data.leaderboard || []);
      }
    } catch {
      // ignore transient poll error
    }
  }

  useEffect(() => {
    const evtSource = new EventSource("/api/leaderboard/stream");
    evtSource.onopen = () => setLiveStatus("live");
    evtSource.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type && msg.type !== "connected") {
          refreshLeaderboard();
        }
      } catch {
        // ignore
      }
    };
    evtSource.onerror = () => {
      setLiveStatus("reconnecting");
    };
    return () => evtSource.close();
  }, []);

  const topThree = useMemo(() => entries.slice(0, 3), [entries]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = entries.filter((p) => {
      if (!q) return true;
      return (
        p.full_name.toLowerCase().includes(q) ||
        p.participant_code.toLowerCase().includes(q) ||
        p.usn.toLowerCase().includes(q)
      );
    });

    if (sortBy === "games") {
      return [...list].sort(
        (a, b) =>
          b.games_completed - a.games_completed || b.total_points - a.total_points
      );
    }
    return list;
  }, [entries, search, sortBy]);

  return (
    <div className="space-y-10">
      {/* Top 3 Podium */}
      {topThree.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
          {/* 2nd Place */}
          <div className="order-2 md:order-1">
            {topThree[1] && (
              <Link
                href={`/profile/${topThree[1].id}`}
                className="block cel-card rounded-2xl p-5 border-[#ff7a2f] hover:-translate-y-1 transition-transform"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded bg-[#ff7a2f] border-2 border-black text-xs font-extrabold text-black">
                    #2 • SILVER
                  </span>
                  <Medal className="w-5 h-5 text-[#ff7a2f]" />
                </div>
                <h3 className="mt-3 font-condensed font-extrabold text-2xl text-white truncate">
                  {topThree[1].full_name}
                </h3>
                <p className="text-xs text-[#cbb8c7] font-semibold">
                  {topThree[1].participant_code} • {topThree[1].games_completed}/16 games
                </p>
                <div className="mt-4 font-display italic text-3xl text-[#ff7a2f]">
                  {topThree[1].total_points} <span className="text-sm text-[#cbb8c7]">/ 320 pts</span>
                </div>
              </Link>
            )}
          </div>

          {/* 1st Place (Large Podium) */}
          <div className="order-1 md:order-2">
            {topThree[0] && (
              <Link
                href={`/profile/${topThree[0].id}`}
                className="block cel-card-pink rounded-2xl p-6 sm:p-7 bg-gradient-to-b from-[#241033] to-[#120919] hover:-translate-y-1 transition-transform"
              >
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded bg-[#ff2a85] border-2 border-black text-xs font-extrabold text-white">
                    #1 • CHAMPION
                  </span>
                  <Crown className="w-7 h-7 text-[#ffb347]" />
                </div>
                <h3 className="mt-4 font-display italic text-3xl sm:text-4xl text-white gta-subtitle-outline truncate">
                  {topThree[0].full_name}
                </h3>
                <p className="text-xs sm:text-sm text-[#cbb8c7] font-semibold mt-1">
                  {topThree[0].participant_code} • {topThree[0].games_completed}/16 games completed
                </p>
                <div className="mt-5 font-display italic text-4xl sm:text-5xl text-[#ff2a85] gta-subtitle-outline">
                  {topThree[0].total_points}{" "}
                  <span className="text-base text-[#cbb8c7] font-sans not-italic">
                    / 320 pts
                  </span>
                </div>
              </Link>
            )}
          </div>

          {/* 3rd Place */}
          <div className="order-3">
            {topThree[2] && (
              <Link
                href={`/profile/${topThree[2].id}`}
                className="block cel-card rounded-2xl p-5 border-[#ffb347]/70 hover:-translate-y-1 transition-transform"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded bg-[#ffb347] border-2 border-black text-xs font-extrabold text-black">
                    #3 • BRONZE
                  </span>
                  <Medal className="w-5 h-5 text-[#ffb347]" />
                </div>
                <h3 className="mt-3 font-condensed font-extrabold text-2xl text-white truncate">
                  {topThree[2].full_name}
                </h3>
                <p className="text-xs text-[#cbb8c7] font-semibold">
                  {topThree[2].participant_code} • {topThree[2].games_completed}/16 games
                </p>
                <div className="mt-4 font-display italic text-3xl text-[#ffb347]">
                  {topThree[2].total_points} <span className="text-sm text-[#cbb8c7]">/ 320 pts</span>
                </div>
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Search & Controls */}
      <div className="cel-card rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#ff2a85] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search player name, ID (BLK-1001), or USN..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white placeholder:text-[#cbb8c7]/60 focus:outline-none focus:border-[#ff2a85]"
          />
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-bold ${
              liveStatus === "live"
                ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-300"
                : "bg-amber-950/60 border-amber-500/50 text-amber-300"
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            {liveStatus === "live" ? "LIVE SYNC" : "RECONNECTING"}
          </span>

          <button
            type="button"
            onClick={() => setSortBy((s) => (s === "points" ? "games" : "points"))}
            className="px-3.5 py-2 rounded-lg bg-[#0a060e] border-2 border-black text-xs font-bold text-white hover:border-[#ff2a85] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-[#ff2a85]" />
            Sort: {sortBy === "points" ? "Total Points" : "Games Completed"}
          </button>
        </div>
      </div>

      {/* Rankings Table */}
      <div className="cel-card rounded-2xl overflow-hidden">
        {filteredAndSorted.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="font-display italic text-2xl text-white">
              NO PARTICIPANTS ON THE BOARD YET
            </p>
            <p className="text-sm text-[#cbb8c7]">
              Register to claim the first spot on the live BLOCKTOPIA
              leaderboard.
            </p>
            <Link
              href="/auth?mode=register"
              className="cel-btn-pink inline-block mt-2 px-6 py-2.5 rounded-lg text-sm font-bold"
            >
              Register as First Player
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#0a060e] border-b-2 border-black text-xs font-bold uppercase tracking-wider text-[#cbb8c7]">
                  <th className="py-3.5 px-4 sm:px-6">Rank</th>
                  <th className="py-3.5 px-4">Player</th>
                  <th className="py-3.5 px-4">Player ID</th>
                  <th className="py-3.5 px-4">Games</th>
                  <th className="py-3.5 px-4 text-right">Points (/ 320)</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {filteredAndSorted.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-[#1e1029]/70 transition-colors"
                  >
                    <td className="py-3.5 px-4 sm:px-6 font-condensed font-extrabold text-xl text-[#ffb347]">
                      #{entry.rank}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{entry.full_name}</div>
                      <div className="text-xs text-[#cbb8c7]/70">{entry.usn}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-[#0a060e] border border-white/15 text-xs font-bold text-[#ff7a2f]">
                        {entry.participant_code}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#cbb8c7]">
                      {entry.games_completed} / 16
                    </td>
                    <td className="py-3.5 px-4 text-right font-condensed font-extrabold text-xl text-[#ff2a85]">
                      {entry.total_points}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <Link
                        href={`/profile/${entry.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-white hover:text-[#ff2a85]"
                      >
                        Scores
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
