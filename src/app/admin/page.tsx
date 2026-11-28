import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/security/auth";
import { getAdminDashboardData } from "@/lib/db/sqlite";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/auth?mode=login");
  }

  if (session.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="cel-card-pink rounded-2xl p-8">
          <h1 className="font-display italic text-3xl text-[#ff2a85]">
            ACCESS DENIED
          </h1>
          <p className="mt-2 text-sm text-[#cbb8c7]">
            Only authorized BLOCKTOPIA administrators can access this dashboard.
          </p>
          <Link
            href="/profile"
            className="cel-btn-dark inline-block mt-5 px-5 py-2.5 rounded-lg text-xs font-bold"
          >
            Return to My Player Card
          </Link>
        </div>
      </div>
    );
  }

  const data = getAdminDashboardData();
  return <AdminDashboardClient initialData={data} adminEmail={session.email} />;
}
