"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { GameRecord } from "@/lib/db/types";
import GameCard from "@/components/GameCard";

export default function GamesCatalogClient({ games }: { games: GameRecord[] }) {
  const [search, setSearch] = useState("");
  const [selectedZone, setSelectedZone] = useState("All Zones");

  const zones = useMemo(() => {
    const unique = Array.from(new Set(games.map((g) => g.zone)));
    return ["All Zones", ...unique];
  }, [games]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return games.filter((g) => {
      const matchesZone = selectedZone === "All Zones" || g.zone === selectedZone;
      const matchesQuery =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.zone.toLowerCase().includes(q);
      return matchesZone && matchesQuery;
    });
  }, [games, search, selectedZone]);

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="cel-card rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#ff2a85] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search all 16 games..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#0a060e] border-2 border-black text-sm text-white placeholder:text-[#cbb8c7]/60 focus:outline-none focus:border-[#ff2a85]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {zones.map((zone) => {
            const active = selectedZone === zone;
            return (
              <button
                key={zone}
                onClick={() => setSelectedZone(zone)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-bold border-2 border-black transition-colors cursor-pointer ${
                  active
                    ? "bg-[#ff2a85] text-white shadow-[2px_2px_0_#000]"
                    : "bg-[#0a060e] text-[#cbb8c7] hover:text-white"
                }`}
              >
                {zone}
              </button>
            );
          })}
        </div>
      </div>

      {/* Games Grid */}
      {filtered.length === 0 ? (
        <div className="cel-card rounded-xl p-10 text-center text-[#cbb8c7]">
          No games match your search filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </div>
  );
}
