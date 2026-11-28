import { NextResponse } from "next/server";
import { getAdminDashboardData } from "@/lib/db/sqlite";
import { getCurrentSession } from "@/lib/security/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const data = getAdminDashboardData();
  return NextResponse.json(data);
}
