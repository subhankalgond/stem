import { NextResponse } from "next/server";
import { getParticipantProfile } from "@/lib/db/sqlite";
import { getCurrentSession } from "@/lib/security/auth";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const data = getParticipantProfile(id);
  if (!data) {
    return NextResponse.json({ error: "Participant not found." }, { status: 404 });
  }

  const session = await getCurrentSession();
  const isOwnerOrAdmin =
    session?.role === "admin" ||
    (session?.participantId && session.participantId === data.participant.id);

  const sanitizedParticipant = {
    id: data.participant.id,
    participant_code: data.participant.participant_code,
    full_name: data.participant.full_name,
    usn: data.participant.usn,
    total_points: data.participant.total_points,
    games_completed: data.participant.games_completed,
    tie_breaker_score: data.participant.tie_breaker_score,
    rank: data.participant.rank,
    ...(isOwnerOrAdmin
      ? { email: data.participant.email, phone: data.participant.phone }
      : {}),
  };

  return NextResponse.json({
    participant: sanitizedParticipant,
    results: data.results,
    inventory: data.inventory,
    transactions: isOwnerOrAdmin ? data.transactions : [],
  });
}
