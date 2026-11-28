import { NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/db/sqlite";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || undefined;
  const entries = getLeaderboard(q).map((p) => ({
    id: p.id,
    participant_code: p.participant_code,
    full_name: p.full_name,
    usn: p.usn,
    total_points: p.total_points,
    games_completed: p.games_completed,
    tie_breaker_score: p.tie_breaker_score,
    rank: p.rank,
  }));
  return NextResponse.json({ leaderboard: entries });
}
