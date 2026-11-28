import { NextResponse } from "next/server";
import { getFeaturedGames, getHomeStats } from "@/lib/db/sqlite";

export const dynamic = "force-dynamic";

export async function GET() {
  const stats = getHomeStats();
  const featuredGames = getFeaturedGames();
  return NextResponse.json({ stats, featuredGames });
}
