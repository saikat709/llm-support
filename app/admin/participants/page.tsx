import prisma from "@/lib/prisma";
import ParticipantsClient from "@/components/admin/ParticipantsClient";

export default async function ParticipantsPage() {
    const dbParticipants = await prisma.participant.findMany({
        orderBy: {
            createdAt: 'desc'
        }
    });

    const participants = await Promise.all(dbParticipants.map(async (p) => {
        const conversationsCount = await prisma.conversation.count({
            where: { participantId: p.id }
        });
        return {
            ...p,
            _count: {
                conversations: conversationsCount
            }
        };
    }));

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-heading font-extrabold text-white">Participants</h1>
                <p className="text-gray-400 mt-2">Manage your chat participants and view their profiles.</p>
            </div>

            <ParticipantsClient participants={participants} />
        </div>
    );
}
