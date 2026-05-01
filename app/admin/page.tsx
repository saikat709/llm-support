import prisma from "@/lib/prisma";
import { 
    Users, 
    MessageSquare, 
    Activity, 
    Cpu,
    Database,
    Radio,
    CalendarClock,
    ArrowRight
} from "lucide-react";
import Link from "next/link";

export default async function AdminOverview() {
    const participantsCount = await prisma.participant.count();
    const conversationsCount = await prisma.conversation.count();
    const messagesCount = await prisma.chatMsg.count();
    const llmServersCount = await prisma.lLMServer.count();
    const recentParticipants = await prisma.participant.findMany({
        include: {
            _count: { select: { conversations: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
    });
    const recentConversations = await prisma.conversation.findMany({
        include: {
            participant: true,
            _count: { select: { messages: true } },
        },
        orderBy: { updatedAt: "desc" },
        take: 5,
    });

    const stats = [
        { name: "Total Participants", value: participantsCount, icon: Users, color: "text-blue-400" },
        { name: "Total Conversations", value: conversationsCount, icon: MessageSquare, color: "text-teal-400" },
        { name: "Messages Exchanged", value: messagesCount, icon: Activity, color: "text-purple-400" },
        { name: "LLM Servers", value: llmServersCount, icon: Cpu, color: "text-orange-400" },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-heading font-extrabold text-white">Dashboard Overview</h1>
                        <p className="text-gray-400 mt-2">Welcome back, Admin. Here is what is happening today.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.name} className="bg-[#0c1614] border border-teal-400/10 p-6 rounded-2xl shadow-xl hover:border-teal-400/30 transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-sm font-medium">{stat.name}</p>
                                <h3 className="text-3xl font-heading font-bold text-white mt-1">{stat.value}</h3>
                            </div>
                            <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-[#0c1614] border border-teal-400/10 p-6 rounded-2xl shadow-xl min-h-[300px] space-y-5">
                    <div className="flex items-center justify-between gap-4">
                        <h3 className="text-xl font-heading font-bold text-white">Recent Participants</h3>
                        <Link href="/admin/participants" className="flex items-center gap-2 text-sm text-teal-400 hover:text-teal-300">
                            View all <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {recentParticipants.map((participant) => (
                            <Link key={participant.id} href={`/admin/participants/${participant.id}`} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-4 py-3 hover:border-teal-400/20 transition-colors">
                                <div>
                                    <p className="font-medium text-white">{participant.name}</p>
                                    <p className="text-xs text-gray-400">@{participant.username}</p>
                                </div>
                                <span className="rounded-full border border-teal-400/20 bg-teal-400/10 px-2 py-1 text-xs text-teal-300">{participant._count.conversations} chats</span>
                            </Link>
                        ))}
                        {recentParticipants.length === 0 && <p className="text-sm italic text-gray-500">No participants yet.</p>}
                    </div>
                </div>

                <div className="bg-[#0c1614] border border-teal-400/10 p-6 rounded-2xl shadow-xl min-h-[300px] space-y-5">
                    <div className="flex items-center justify-between gap-4">
                        <h3 className="text-xl font-heading font-bold text-white">Recent Conversations</h3>
                        <Link href="/admin/chats" className="flex items-center gap-2 text-sm text-teal-400 hover:text-teal-300">
                            View all <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {recentConversations.map((conversation) => (
                            <Link key={conversation.id} href={`/admin/chats?id=${conversation.id}`} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-4 py-3 hover:border-teal-400/20 transition-colors">
                                <div>
                                    <p className="font-medium text-white">{conversation.participant.name}</p>
                                    <p className="text-xs text-gray-400">{conversation._count.messages} messages · updated {new Date(conversation.updatedAt).toLocaleDateString()}</p>
                                </div>
                                <CalendarClock className="h-4 w-4 text-teal-400" />
                            </Link>
                        ))}
                        {recentConversations.length === 0 && <p className="text-sm italic text-gray-500">No conversations yet.</p>}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#0c1614] border border-teal-400/10 p-6 rounded-2xl shadow-xl">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Database</p>
                            <p className="font-semibold text-white mt-1">Operational</p>
                        </div>
                        <Database className="w-5 h-5 text-teal-400" />
                    </div>
                </div>
                <div className="bg-[#0c1614] border border-teal-400/10 p-6 rounded-2xl shadow-xl">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Streaming</p>
                            <p className="font-semibold text-white mt-1">Live popups enabled</p>
                        </div>
                        <Radio className="w-5 h-5 text-teal-400" />
                    </div>
                </div>
                <div className="bg-[#0c1614] border border-teal-400/10 p-6 rounded-2xl shadow-xl">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">AI Worker</p>
                            <p className="font-semibold text-white mt-1">Running</p>
                        </div>
                        <Cpu className="w-5 h-5 text-orange-400" />
                    </div>
                </div>
            </div>
        </div>
    );
}
