import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Trophy,
  Wrench,
  Target,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import { getGameBySlug } from "@/lib/db/sqlite";

export const dynamic = "force-dynamic";

export default async function GameDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) {
    notFound();
  }

  const statusColor =
    game.status === "active"
      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50"
      : game.status === "completed"
      ? "bg-[#ff2a85]/20 text-[#ff8ec0] border-[#ff2a85]/50"
      : "bg-[#ff7a2f]/20 text-[#ffb347] border-[#ff7a2f]/50";

  return (
    <div className="pb-16">
      {/* Large Illustrated Banner */}
      <section className="relative h-64 sm:h-80 lg:h-96 w-full overflow-hidden border-b-2 border-black">
        <img
          src={game.banner_image}
          alt={game.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a060e] via-[#0a060e]/50 to-transparent" />
        <div className="absolute inset-0 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-between py-6">
          <Link
            href="/games"
            className="inline-flex items-center gap-2 self-start px-3.5 py-2 rounded-lg bg-[#0a060e]/90 border-2 border-black text-xs font-bold text-white hover:border-[#ff2a85] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#ff2a85]" />
            Back to All 16 Games
          </Link>

          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="px-3 py-1 rounded bg-[#ff2a85] border-2 border-black text-xs font-bold uppercase text-white">
                Station #{game.id}
              </span>
              <span className="px-3 py-1 rounded bg-[#140b1c] border-2 border-black text-xs font-bold text-[#ffb347] inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {game.zone}
              </span>
              <span
                className={`px-3 py-1 rounded border text-xs font-bold uppercase ${statusColor}`}
              >
                {game.status}
              </span>
            </div>
            <h1 className="font-display italic text-3xl sm:text-5xl text-white gta-title-outline">
              {game.name}
            </h1>
          </div>
        </div>
      </section>

      {/* Main Details Content */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="cel-card rounded-xl p-6">
            <h2 className="font-condensed font-extrabold text-xl uppercase text-[#ff2a85] tracking-wide">
              Mission Description
            </h2>
            <p className="mt-2.5 text-[#f3e6ee] leading-relaxed">
              {game.description}
            </p>
          </div>

          <div className="cel-card rounded-xl p-6">
            <h2 className="font-condensed font-extrabold text-xl uppercase text-[#ff7a2f] tracking-wide">
              How To Play
            </h2>
            <p className="mt-2.5 text-[#f3e6ee] leading-relaxed">
              {game.how_to_play}
            </p>
          </div>

          <div className="cel-card-pink rounded-xl p-6">
            <div className="flex items-center gap-2 text-[#ff2a85]">
              <Target className="w-5 h-5" />
              <h2 className="font-condensed font-extrabold text-xl uppercase tracking-wide">
                Winning Condition
              </h2>
            </div>
            <p className="mt-2.5 text-white font-semibold text-base sm:text-lg">
              {game.winning_condition}
            </p>
          </div>
        </div>

        {/* Side Metadata Card */}
        <aside className="space-y-5">
          <div className="cel-card rounded-xl p-6 space-y-5">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#ff2a85] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase text-[#cbb8c7]">
                  Estimated Duration
                </div>
                <div className="text-base font-bold text-white mt-0.5">
                  {game.estimated_duration}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Wrench className="w-5 h-5 text-[#ff7a2f] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase text-[#cbb8c7]">
                  Required Equipment
                </div>
                <div className="text-sm font-medium text-[#f3e6ee] mt-0.5">
                  {game.required_equipment}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Trophy className="w-5 h-5 text-[#ffb347] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase text-[#cbb8c7]">
                  Maximum Possible Score
                </div>
                <div className="text-lg font-extrabold text-[#ffb347] mt-0.5">
                  20 Normalized Points
                </div>
                <div className="text-xs text-[#cbb8c7] mt-1">
                  Raw Max: {game.max_raw_points ?? 20} pts ({game.scoring_type === "single_winner" ? "Single-Winner" : "Skill-Based"})
                </div>
                {game.scoring_notes && (
                  <p className="text-xs text-[#cbb8c7]/80 mt-1.5">
                    {game.scoring_notes}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
              <Link
                href="/leaderboard"
                className="cel-btn-pink w-full py-2.5 rounded-lg text-center text-sm font-bold"
              >
                Check Live Leaderboard
              </Link>
              <Link
                href="/profile"
                className="cel-btn-dark w-full py-2.5 rounded-lg text-center text-sm font-bold inline-flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 text-[#ff2a85]" />
                View My Inventory Card
              </Link>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
