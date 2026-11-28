import { getLeaderboard } from "@/lib/db/sqlite";
import LeaderboardClient from "@/components/LeaderboardClient";

export const dynamic = "force-dynamic";

export default function LeaderboardPage() {
  const entries = getLeaderboard().map((p) => ({
    id: p.id,
    participant_code: p.participant_code,
    full_name: p.full_name,
    usn: p.usn,
    total_points: p.total_points,
    games_completed: p.games_completed,
    tie_breaker_score: p.tie_breaker_score,
    rank: p.rank,
  }));

  return (
    <div className="pb-16">
      {/* Vice City Skyline Header */}
      <section className="relative h-56 sm:h-64 overflow-hidden border-b-2 border-black">
        <img
          src="/images/leaderboard-skyline.png"
          alt="Vice City Leaderboard Skyline"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a060e] via-[#0a060e]/60 to-transparent" />
        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-8">
          <span className="inline-block self-start px-3 py-1 rounded bg-[#ff2a85] border-2 border-black text-xs font-bold uppercase text-white mb-2">
            Real-Time Championship Standings
          </span>
          <h1 className="font-display italic text-4xl sm:text-6xl text-white gta-title-outline">
            LIVE LEADERBOARD
          </h1>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <LeaderboardClient initialEntries={entries} />
      </section>
    </div>
  );
}
