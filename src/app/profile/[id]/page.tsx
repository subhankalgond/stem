import { notFound } from "next/navigation";
import { getCurrentSession } from "@/lib/security/auth";
import { getParticipantProfile } from "@/lib/db/sqlite";
import PlayerProfileView from "@/components/PlayerProfileView";

export const dynamic = "force-dynamic";

export default async function PublicParticipantProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = getParticipantProfile(id);
  if (!data) {
    notFound();
  }

  const session = await getCurrentSession();
  const isOwnerOrAdmin =
    session?.role === "admin" ||
    (!!session?.participantId &&
      session.participantId === data.participant.id);

  return (
    <PlayerProfileView
      participant={data.participant}
      inventory={data.inventory}
      transactions={isOwnerOrAdmin ? data.transactions : []}
      isOwnerOrAdmin={isOwnerOrAdmin}
    />
  );
}
