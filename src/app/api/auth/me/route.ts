import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/security/auth";
import { getParticipantProfile } from "@/lib/db/sqlite";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  let profileData = null;
  if (session.participantId) {
    profileData = getParticipantProfile(session.participantId);
  }

  return NextResponse.json({
    user: {
      userId: session.userId,
      email: session.email,
      role: session.role,
      participantId: session.participantId ?? null,
    },
    profile: profileData,
  });
}
