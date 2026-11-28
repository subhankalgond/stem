import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import type { GameRecord } from "@/lib/db/types";

export default function GameCard({
  game,
  compact = false,
}: {
  game: GameRecord;
  compact?: boolean;
}) {
  return (
    <article className="cel-card rounded-xl overflow-hidden flex flex-col group hover:-translate-y-1 transition-transform duration-150">
      {/* Illustrated Vice City Scene */}
      <div className="relative h-40 sm:h-44 w-full overflow-hidden border-b-2 border-black bg-[#1b0e26]">
        <img
          src={game.banner_image}
          alt={game.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a060e]/85 via-transparent to-transparent" />
        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-[#0a060e]/90 border border-[#ff2a85] text-[11px] font-bold uppercase tracking-wider text-[#ff7a2f]">
          #{game.id} • {game.zone}
        </span>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="font-condensed font-extrabold text-lg leading-tight text-white uppercase tracking-wide">
            {game.name}
          </h3>
          <p
            className={`mt-1.5 text-xs sm:text-sm text-[#cbb8c7] leading-relaxed ${
              compact ? "line-clamp-2" : "line-clamp-3"
            }`}
          >
            {game.description}
          </p>
        </div>

        <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#ffb347]">
            <Clock className="w-3.5 h-3.5 text-[#ff2a85]" />
            <span>{game.estimated_duration}</span>
          </div>
          <Link
            href={`/games/${game.slug}`}
            className="cel-btn-pink px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
