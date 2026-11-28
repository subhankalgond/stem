import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/security/auth";
import { getParticipantProfile } from "@/lib/db/sqlite";
import PlayerProfileView from "@/components/PlayerProfileView";

export const dynamic = "force-dynamic";

export default async function MyProfilePage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/auth?mode=login");
  }

  if (session.role === "admin" && !session.participantId) {
    redirect("/admin");
  }

  if (!session.participantId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="cel-card rounded-2xl p-8">
          <h1 className="font-display italic text-3xl text-white">
            NO PLAYER CARD FOUND
          </h1>
          <p className="mt-2 text-sm text-[#cbb8c7]">
            Register as a participant to receive your Player ID and Inventory
            Card.
          </p>
          <Link
            href="/auth?mode=register"
            className="cel-btn-pink inline-block mt-5 px-6 py-2.5 rounded-lg text-sm font-bold"
          >
            Register Now
          </Link>
        </div>
      </div>
    );
  }

  const data = getParticipantProfile(session.participantId);
  if (!data) {
    redirect("/auth?mode=register");
  }

  return (
    <PlayerProfileView
      participant={data.participant}
      inventory={data.inventory}
      transactions={data.transactions}
      isOwnerOrAdmin={true}
    />
  );
}
