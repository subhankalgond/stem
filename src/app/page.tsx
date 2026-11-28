import Link from "next/link";
import { Gamepad2, Trophy, Crown, ArrowRight } from "lucide-react";
import { getFeaturedGames, getHomeStats } from "@/lib/db/sqlite";
import GameCard from "@/components/GameCard";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const stats = getHomeStats();
  const featuredGames = getFeaturedGames();

  return (
    <div className="pb-16">
      {/* HERO SECTION */}
      <section className="relative min-h-[540px] lg:min-h-[600px] flex items-center overflow-hidden border-b-2 border-black">
        {/* GTA Vice City Sunset Background */}
        <img
          src="/images/hero-vice-city.png"
          alt="Vice City Sunset Skyline"
          className="absolute inset-0 w-full h-full object-cover object-center hero-bg-motion"
        />
        {/* Legibility Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a060e]/90 via-[#0a060e]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a060e] via-transparent to-[#0a060e]/30" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-14 sm:py-20">
          <div className="max-w-2xl">
            <h1 className="font-display italic text-6xl sm:text-7xl lg:text-8xl leading-[0.9] text-white gta-title-outline -rotate-2 origin-left select-none">
              BLOCKTOPIA
            </h1>
            <p className="mt-2 font-display italic text-2xl sm:text-4xl text-[#ff2a85] gta-subtitle-outline -rotate-2 origin-left">
              THE ULTIMATE GAME ZONE
            </p>

            <p className="mt-6 font-condensed italic font-extrabold text-lg sm:text-2xl tracking-wider text-white gta-subtitle-outline uppercase">
              MINE. PLAY. COMPETE. CONQUER.
            </p>

            <p className="mt-3 text-sm sm:text-base text-[#f3e6ee] max-w-xl leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              Enter the ultimate gaming zone. Take on 16 unique challenges,
              collect points, climb the leaderboard and become the ultimate
              champion.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/games"
                className="cel-btn-pink px-6 py-3 rounded-lg font-bold text-sm sm:text-base tracking-wide"
              >
                Explore Games
              </Link>
              <Link
                href="/leaderboard"
                className="cel-btn-dark px-6 py-3 rounded-lg font-bold text-sm sm:text-base tracking-wide"
              >
                View Leaderboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOMEPAGE INFORMATION BAR (Real DB Counts Only) */}
      <section className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="cel-card-pink rounded-xl bg-[#120919]/95 backdrop-blur-md grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/15">
          {/* Total Games */}
          <div className="p-5 sm:p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-[#1d1028] border-2 border-black flex items-center justify-center shrink-0">
              <Gamepad2 className="w-7 h-7 text-[#ff2a85]" />
            </div>
            <div>
              <div className="font-condensed font-extrabold text-3xl text-white leading-none">
                {stats.totalGames}
              </div>
              <div className="text-xs font-bold tracking-wider uppercase text-[#cbb8c7] mt-1">
                Games
              </div>
            </div>
          </div>

          {/* Total Registered Participants */}
          <div className="p-5 sm:p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-[#1d1028] border-2 border-black flex items-center justify-center shrink-0">
              <Trophy className="w-7 h-7 text-[#ff2a85]" />
            </div>
            <div>
              <div className="font-condensed font-extrabold text-3xl text-white leading-none">
                {stats.totalParticipants}
              </div>
              <div className="text-xs font-bold tracking-wider uppercase text-[#cbb8c7] mt-1">
                Registered Participants
              </div>
            </div>
          </div>

          {/* Current Top Player */}
          <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-lg bg-[#1d1028] border-2 border-black flex items-center justify-center shrink-0">
                <Crown className="w-7 h-7 text-[#ff2a85]" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold tracking-wider uppercase text-[#cbb8c7]">
                  Top Player
                </div>
                <div className="font-condensed font-extrabold text-xl sm:text-2xl text-white truncate">
                  {stats.topPlayer ? stats.topPlayer.full_name : "Awaiting First Score"}
                </div>
              </div>
            </div>
            <div className="font-condensed font-extrabold text-2xl sm:text-3xl text-[#ff2a85] shrink-0">
              {stats.topPlayer ? `${stats.topPlayer.total_points} pts` : "0 pts"}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED GAMES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display italic text-3xl sm:text-4xl text-white gta-subtitle-outline tracking-wide">
              FEATURED GAMES
            </h2>
            <p className="text-sm text-[#cbb8c7] mt-1">
              Five signature stations from the 16 official BLOCKTOPIA challenges.
            </p>
          </div>
          <Link
            href="/games"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#ff2a85] hover:text-[#ff7a2f] transition-colors shrink-0"
          >
            View All Games
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {featuredGames.map((game) => (
            <GameCard key={game.id} game={game} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
