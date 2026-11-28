import { NextResponse } from "next/server";
import { z } from "zod";
import { updateGameAndRule } from "@/lib/db/sqlite";
import { getCurrentSession } from "@/lib/security/auth";

const updateGameSchema = z.object({
  gameId: z.number().int().min(1).max(16),
  name: z.string().trim().min(2).max(150).optional(),
  description: z.string().trim().min(5).max(1500).optional(),
  winningCondition: z.string().trim().min(3).max(500).optional(),
  estimatedDuration: z.string().trim().min(2).max(60).optional(),
  requiredEquipment: z.string().trim().min(2).max(300).optional(),
  status: z.enum(["active", "upcoming", "completed", "paused"]).optional(),
  scoringType: z.enum(["single_winner", "skill_based"]).optional(),
  maxRawPoints: z.number().positive().max(10000).optional(),
  scoringNotes: z.string().trim().max(500).optional(),
});

export async function PATCH(request: Request) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const parsed = updateGameSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid game update data" },
        { status: 400 }
      );
    }

    updateGameAndRule({
      ...parsed.data,
      adminProfileId: session.userId,
      adminEmail: session.email,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update game";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
