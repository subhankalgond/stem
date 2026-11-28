import { NextResponse } from "next/server";
import { listGames } from "@/lib/db/sqlite";

export const dynamic = "force-dynamic";

export async function GET() {
  const games = listGames();
  return NextResponse.json({ games });
}
