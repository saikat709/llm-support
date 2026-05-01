import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { User, MessageSquare, Calendar, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function ParticipantProfilePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    const participant = await prisma.participant.findUnique({
        where: { id },
        include: {
            conversations: {
                include: {
                    _count: { select: { messages: true } },
                },
                orderBy: { updatedAt: "desc" },
            },
        },
    });

    if (!participant) {
        notFound();
    }

    const chatsToDisplay = participant.conversations || [];

    return (
        <div className="space-y-8">
            <Link href="/admin/participants">
                <Button
                    variant="ghost"
                    className="text-gray-400 hover:text-white -ml-4"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Participants
                </Button>
            </Link>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Profile Card */}
                <div className="w-full md:w-80 space-y-6">
                    <div className="bg-[#0c1614] border border-teal-400/10 p-8 rounded-2xl shadow-xl text-center">
                        <div className="w-24 h-24 rounded-full bg-teal-400/10 flex items-center justify-center text-teal-400 mx-auto mb-4">
                            <User className="w-12 h-12" />
                        </div>
                        <h2 className="text-2xl font-heading font-bold text-white">
                            {participant.name}
                        </h2>
                        <p className="text-teal-400 font-medium">
                            @{participant.username}
                        </p>

                        <div className="mt-8 pt-8 border-t border-teal-400/10 space-y-4 text-left">
                            <div className="flex items-center gap-3 text-gray-400">
                                <Calendar className="w-4 h-4" />
                                <span className="text-sm">
                                    Joined{" "}
                                    {new Date(
                                        participant.createdAt
                                    ).toLocaleDateString()}
                                </span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-400">
                                <MessageSquare className="w-4 h-4" />
                                <span className="text-sm">
                                    {chatsToDisplay.length} total chats
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Conversations List */}
                <div className="flex-1 space-y-6">
                    <h3 className="text-xl font-heading font-bold text-white">
                        Conversations
                    </h3>

                    <div className="grid gap-4">
                        {chatsToDisplay.map((chat) => (
                            <div key={chat.id} className="relative group">
                                <div className="bg-[#0c1614] border border-teal-400/10 p-6 rounded-2xl shadow-xl hover:border-teal-400/30 transition-all group">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-white font-medium">
                                                    Conversation #
                                                    {chat.id.slice(-6)}
                                                </span>
                                                <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-gray-400 border border-white/10">
                                                    {
                                                        chat._count.messages
                                                    }{" "}
                                                    messages
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-500">
                                                Last active:{" "}
                                                {new Date(
                                                    chat.updatedAt
                                                ).toLocaleString()}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <form
                                                action={async () => {
                                                    "use server";
                                                    const {
                                                        removeConversation,
                                                    } = await import(
                                                        "../actions"
                                                    );
                                                    await removeConversation(
                                                        chat.id
                                                    );
                                                }}
                                                method="POST"
                                            >
                                                <button
                                                    type="submit"
                                                    className="rounded-full p-2 bg-red-400/10 hover:bg-red-400/20 text-red-400 transition-colors"
                                                    title="Delete chat"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        className="w-4 h-4"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        strokeWidth={2}
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            d="M6 18L18 6M6 6l12 12"
                                                        />
                                                    </svg>
                                                </button>
                                            </form>

                                            <Link
                                                href={`/admin/chats?id=${chat.id}`}
                                            >
                                                <div className="p-2 rounded-lg bg-white/5 group-hover:bg-teal-400 group-hover:text-[#050e0c] transition-colors">
                                                    <ArrowLeft className="w-4 h-4 rotate-180" />
                                                </div>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {chatsToDisplay.length === 0 && (
                            <div className="bg-[#0c1614] border border-dashed border-teal-400/10 p-12 rounded-2xl text-center">
                                <p className="text-gray-500 italic">
                                    No conversations recorded for this
                                    participant.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}