import { listGames } from "@/lib/db/sqlite";
import GamesCatalogClient from "@/components/GamesCatalogClient";

export const dynamic = "force-dynamic";

export default function GamesPage() {
  const games = listGames();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <span className="inline-block px-3 py-1 rounded bg-[#ff2a85] border-2 border-black shadow-[3px_3px_0_#000] text-xs font-bold uppercase tracking-wider text-white">
          Official Event Lineup • 16 Challenges
        </span>
        <h1 className="mt-3 font-display italic text-4xl sm:text-6xl text-white gta-title-outline">
          ALL 16 BLOCKTOPIA GAMES
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#cbb8c7] max-w-2xl">
          Every station contributes equally to the 320-point championship
          leaderboard (maximum 20 normalized points per game).
        </p>
      </div>

      <GamesCatalogClient games={games} />
    </div>
  );
}
