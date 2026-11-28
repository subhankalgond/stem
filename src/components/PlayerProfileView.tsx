import Link from "next/link";
import {
  Trophy,
  Award,
  CheckCircle2,
  Circle,
  Hash,
  History,
  Gamepad2,
} from "lucide-react";
import type {
  GameResultRecord,
  ParticipantRecord,
  PointsTransactionRecord,
} from "@/lib/db/types";

interface InventoryItem {
  gameId: number;
  slug: string;
  name: string;
  zone: string;
  completed: boolean;
  result: GameResultRecord | null;
}

export default function PlayerProfileView({
  participant,
  inventory,
  transactions,
  isOwnerOrAdmin,
}: {
  participant: ParticipantRecord;
  inventory: InventoryItem[];
  transactions: PointsTransactionRecord[];
  isOwnerOrAdmin: boolean;
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      {/* Player Identity Banner */}
      <section className="cel-card-pink rounded-2xl overflow-hidden">
        <div className="relative h-36 sm:h-44 overflow-hidden border-b-2 border-black">
          <img
            src="/images/leaderboard-skyline.png"
            alt="Vice City Player Banner"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#140b1c] via-[#140b1c]/60 to-transparent" />
          <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded bg-[#ff2a85] border-2 border-black text-xs font-bold text-white">
                  {participant.participant_code}
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#0a060e] border-2 border-black text-xs font-bold text-[#ffb347]">
                  USN: {participant.usn}
                </span>
              </div>
              <h1 className="font-display italic text-3xl sm:text-5xl text-white gta-title-outline">
                {participant.full_name}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-xl bg-[#0a060e]/95 border-2 border-black text-center">
                <div className="text-[11px] font-bold uppercase text-[#cbb8c7]">
                  Rank
                </div>
                <div className="font-condensed font-extrabold text-2xl text-[#ffb347]">
                  #{participant.rank ?? "-"}
                </div>
              </div>
              <div className="px-4 py-2 rounded-xl bg-[#0a060e]/95 border-2 border-[#ff2a85] text-center">
                <div className="text-[11px] font-bold uppercase text-[#cbb8c7]">
                  Total Score
                </div>
                <div className="font-condensed font-extrabold text-2xl text-[#ff2a85]">
                  {participant.total_points} / 320
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10 bg-[#140b1c]">
          <div className="p-4 flex items-center gap-3">
            <Hash className="w-5 h-5 text-[#ff2a85]" />
            <div>
              <div className="text-[11px] uppercase text-[#cbb8c7] font-bold">
                Player ID
              </div>
              <div className="font-bold text-white text-sm">
                {participant.participant_code}
              </div>
            </div>
          </div>

          <div className="p-4 flex items-center gap-3">
            <Gamepad2 className="w-5 h-5 text-[#ff7a2f]" />
            <div>
              <div className="text-[11px] uppercase text-[#cbb8c7] font-bold">
                Games Completed
              </div>
              <div className="font-bold text-white text-sm">
                {participant.games_completed} / 16
              </div>
            </div>
          </div>

          <div className="p-4 flex items-center gap-3">
            <Trophy className="w-5 h-5 text-[#ffb347]" />
            <div>
              <div className="text-[11px] uppercase text-[#cbb8c7] font-bold">
                Leaderboard Rank
              </div>
              <div className="font-bold text-white text-sm">
                Rank #{participant.rank ?? "-"}
              </div>
            </div>
          </div>

          <div className="p-4 flex items-center gap-3">
            <Award className="w-5 h-5 text-[#ff2a85]" />
            <div>
              <div className="text-[11px] uppercase text-[#cbb8c7] font-bold">
                Completion
              </div>
              <div className="font-bold text-white text-sm">
                {Math.round((participant.games_completed / 16) * 100)}%
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Digital Player Inventory Card (All 16 Games) */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display italic text-3xl text-white gta-subtitle-outline">
              DIGITAL PLAYER INVENTORY CARD
            </h2>
            <p className="text-sm text-[#cbb8c7] mt-1">
              Official 16-station progress tracker. Maximum 20 normalized points
              per game.
            </p>
          </div>
          <Link
            href="/games"
            className="text-xs font-bold text-[#ff2a85] hover:text-[#ff7a2f]"
          >
            Browse All 16 Games →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {inventory.map((item) => (
            <Link
              key={item.gameId}
              href={`/games/${item.slug}`}
              className={`rounded-xl p-4 border-2 transition-transform hover:-translate-y-0.5 ${
                item.completed
                  ? "bg-[#1a1026] border-[#ff2a85] shadow-[4px_4px_0_#000]"
                  : "bg-[#110a18] border-black shadow-[4px_4px_0_#000] opacity-85"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-bold uppercase text-[#ff7a2f]">
                  Station #{item.gameId}
                </span>
                {item.completed ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Completed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#cbb8c7]/70">
                    <Circle className="w-3.5 h-3.5" />
                    Pending
                  </span>
                )}
              </div>

              <h3 className="mt-2 font-condensed font-bold text-base text-white leading-snug">
                {item.name}
              </h3>

              <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-[#cbb8c7]">{item.zone}</span>
                <span
                  className={`font-condensed font-extrabold text-lg ${
                    item.completed ? "text-[#ff2a85]" : "text-[#cbb8c7]/50"
                  }`}
                >
                  {item.result ? `${item.result.normalized_score} / 20` : "0 / 20"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Participation & Points Transaction History */}
      {isOwnerOrAdmin && (
        <section className="cel-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-[#ff7a2f]" />
            <h2 className="font-display italic text-2xl text-white">
              PARTICIPATION & POINTS HISTORY
            </h2>
          </div>

          {transactions.length === 0 ? (
            <p className="text-sm text-[#cbb8c7]">
              No station scores recorded yet. Visit any game station to earn your
              first points!
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/15 text-xs uppercase text-[#cbb8c7]">
                    <th className="py-2.5 pr-4">Game</th>
                    <th className="py-2.5 pr-4">Action</th>
                    <th className="py-2.5 pr-4">Score</th>
                    <th className="py-2.5 pr-4">Reason</th>
                    <th className="py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-3 pr-4 font-semibold text-white">
                        {tx.game_name || "Competition"}
                      </td>
                      <td className="py-3 pr-4 uppercase text-xs font-bold text-[#ffb347]">
                        {tx.action_type}
                      </td>
                      <td className="py-3 pr-4 font-bold text-[#ff2a85]">
                        {tx.new_score} / 20
                      </td>
                      <td className="py-3 pr-4 text-[#cbb8c7]">{tx.reason}</td>
                      <td className="py-3 text-xs text-[#cbb8c7]/70">
                        {new Date(tx.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
