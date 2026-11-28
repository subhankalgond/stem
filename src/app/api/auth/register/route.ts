import { NextResponse } from "next/server";
import { z } from "zod";
import { registerParticipant } from "@/lib/db/sqlite";
import { setSessionCookie } from "@/lib/security/auth";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
  usn: z
    .string()
    .trim()
    .min(4, "USN must be at least 4 characters")
    .max(30)
    .regex(/^[A-Za-z0-9-]+$/, "USN may only contain letters, numbers, and hyphens"),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must be at least 7 digits")
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, "Invalid phone number format"),
  email: z.string().trim().email("Enter a valid email address").max(120),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`register:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration data." },
        { status: 400 }
      );
    }

    const created = registerParticipant(parsed.data);

    await setSessionCookie({
      userId: created.profileId,
      email: created.email,
      role: "participant",
      participantId: created.participantId,
    });

    return NextResponse.json(
      {
        participant: {
          id: created.participantId,
          participantCode: created.participantCode,
          fullName: created.fullName,
          usn: created.usn,
          email: created.email,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed.";
    const status = message.includes("already") ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
