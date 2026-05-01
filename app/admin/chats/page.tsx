import prisma from "@/lib/prisma";
import ChatsClient from "@/components/admin/ChatsClient";

export default async function ChatsPage() {
    const dbChats = await prisma.chat.findMany({
        include: {
            user: true,
            messages: {
                orderBy: {
                    createdAt: 'asc'
                }
            }
        },
        orderBy: {
            updatedAt: 'desc'
        }
    });

    const dbConversations = await prisma.conversation.findMany({
        include: {
            participant: true,
            messages: {
                orderBy: {
                    createdAt: 'asc'
                }
            }
        },
        orderBy: {
            updatedAt: 'desc'
        }
    });

    // Merge both chats (admin/users) and conversations (participants) for admin view
    const formattedChats = dbChats.map(chat => ({
        id: chat.id,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
        participant: {
            name: chat.user.name || chat.user.email,
            username: chat.user.email,
        },
        messages: chat.messages,
    }));

    const formattedConversations = dbConversations.map(conv => ({
        id: conv.id,
        createdAt: conv.createdAt,
        updatedAt: conv.updatedAt,
        participant: {
            name: conv.participant.name,
            username: conv.participant.username,
        },
        messages: conv.messages,
    }));

    const conversations = [...formattedChats, ...formattedConversations].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-heading font-extrabold text-white">Conversations</h1>
                <p className="text-gray-400 mt-2">Browse and search through all participant chats.</p>
            </div>

            <ChatsClient initialConversations={conversations} />
        </div>
    );
}
