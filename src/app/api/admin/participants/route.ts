import { NextResponse } from "next/server";
import { z } from "zod";
import { registerParticipant, updateParticipantAdmin } from "@/lib/db/sqlite";
import { getCurrentSession } from "@/lib/security/auth";

const createParticipantSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  usn: z.string().trim().min(4).max(30).regex(/^[A-Za-z0-9-]+$/),
  phone: z.string().trim().min(7).max(20).regex(/^[0-9+\-\s()]+$/),
  email: z.string().trim().email().max(120),
  password: z.string().min(6).max(100).default("Blocktopia2026!"),
});

const updateParticipantSchema = z.object({
  participantId: z.string().min(1),
  fullName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().min(7).max(20).optional(),
  tieBreakerScore: z.number().min(0).max(1000).optional(),
});

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const parsed = createParticipantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid participant data" },
        { status: 400 }
      );
    }

    const created = registerParticipant({
      ...parsed.data,
      actorEmail: session.email,
      actorId: session.userId,
    });

    return NextResponse.json({ participant: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to register participant";
    return NextResponse.json({ error: msg }, { status: msg.includes("already") ? 409 : 400 });
  }
}

export async function PATCH(request: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const parsed = updateParticipantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    updateParticipantAdmin({
      ...parsed.data,
      adminProfileId: session.userId,
      adminEmail: session.email,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update participant";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
