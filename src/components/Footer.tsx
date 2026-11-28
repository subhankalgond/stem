import Link from "next/link";
import { Gamepad2, Shield } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t-2 border-black bg-[#08050b] text-[#cbb8c7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-[#ff2a85] border-2 border-black flex items-center justify-center">
            <Gamepad2 className="w-4 h-4 text-white" />
          </div>
          <span className="font-display text-lg tracking-wider text-white">
            BLOCKTOPIA
          </span>
          <span className="text-xs text-[#cbb8c7]/70">
            • THE ULTIMATE GAME ZONE
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <Link href="/games" className="hover:text-white transition-colors">
            All 16 Games
          </Link>
          <Link href="/leaderboard" className="hover:text-white transition-colors">
            Leaderboard
          </Link>
          <Link href="/profile" className="hover:text-white transition-colors">
            Player Card
          </Link>
          <Link
            href="/admin"
            className="flex items-center gap-1 text-[#ff7a2f] hover:text-[#ffb347] transition-colors"
          >
            <Shield className="w-3.5 h-3.5" />
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
