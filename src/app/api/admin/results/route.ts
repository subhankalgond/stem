import { NextResponse } from "next/server";
import { z } from "zod";
import { publishOrCorrectGameResult } from "@/lib/db/sqlite";
import { getCurrentSession } from "@/lib/security/auth";

const publishResultSchema = z.object({
  participantId: z.string().min(1),
  gameId: z.number().int().min(1).max(16),
  rawPoints: z.number().min(0),
  maxPossiblePoints: z.number().positive().optional(),
  finishingRank: z.number().int().positive().nullable().optional(),
  performanceNote: z.string().trim().max(400).optional(),
  reason: z.string().trim().max(400).optional(),
  isCorrection: z.boolean().optional(),
});

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const parsed = publishResultSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid score submission" },
        { status: 400 }
      );
    }

    const result = publishOrCorrectGameResult({
      ...parsed.data,
      adminProfileId: session.userId,
      adminEmail: session.email,
    });

    return NextResponse.json({ result }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to publish score";
    const status = msg.includes("Duplicate score blocked") ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
