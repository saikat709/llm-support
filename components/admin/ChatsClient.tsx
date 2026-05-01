"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
    Search, 
    MessageSquare, 
    User, 
    Calendar,
    ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";

type ConversationItem = {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    participant: {
        name: string;
        username: string;
    };
    messages: Array<{
        id: string;
        content: string;
        createdAt: Date;
        role: string;
    }>;
};

export default function ChatsClient({ initialConversations }: { initialConversations: ConversationItem[] }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [search, setSearch] = useState("");
    const [selectedId, setSelectedId] = useState<string | null>(() => searchParams.get("id"));

    const filteredConversations = initialConversations.filter(c => 
        c.participant.name.toLowerCase().includes(search.toLowerCase()) || 
        c.participant.username.toLowerCase().includes(search.toLowerCase()) ||
        c.messages.some((message) => message.content.toLowerCase().includes(search.toLowerCase()))
    );

    const selectedConv = initialConversations.find(c => c.id === selectedId);

    return (
        <div className="flex h-[calc(100vh-200px)] gap-6">
            {/* List Side */}
            <div className="w-80 flex flex-col gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input 
                        placeholder="Search chats..." 
                        className="pl-10 bg-[#0c1614] border-teal-400/10 text-white"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="flex-1 bg-[#0c1614] border border-teal-400/10 rounded-2xl overflow-hidden shadow-xl">
                    <ScrollArea className="h-full">
                        <div className="p-2 space-y-1">
                            {filteredConversations.map((conv) => (
                                <button
                                    key={conv.id}
                                    onClick={() => {
                                        setSelectedId(conv.id);
                                        router.replace(`/admin/chats?id=${conv.id}`);
                                    }}
                                    className={cn(
                                        "w-full text-left p-3 rounded-xl transition-all flex items-center gap-3 group",
                                        selectedId === conv.id 
                                            ? "bg-teal-400 text-[#050e0c]" 
                                            : "hover:bg-white/5 text-gray-300"
                                    )}
                                >
                                    <div className={cn(
                                        "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                                        selectedId === conv.id ? "bg-[#050e0c]/10" : "bg-teal-400/10 text-teal-400"
                                    )}>
                                        <User className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-sm truncate">{conv.participant.name}</p>
                                        <p className={cn(
                                            "text-xs truncate",
                                            selectedId === conv.id ? "text-[#050e0c]/70" : "text-gray-500"
                                        )}>
                                            {conv.messages[0]?.content || "No messages"}
                                        </p>
                                    </div>
                                    <ChevronRight className={cn(
                                        "w-4 h-4 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity",
                                        selectedId === conv.id && "opacity-100"
                                    )} />
                                </button>
                            ))}
                            {filteredConversations.length === 0 && (
                                <div className="p-8 text-center text-gray-500 text-sm">
                                    No chats found.
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </div>
            </div>

            {/* Content Side */}
            <div className="flex-1 bg-[#0c1614] border border-teal-400/10 rounded-2xl overflow-hidden shadow-xl flex flex-col">
                {selectedConv ? (
                    <>
                        {/* Header */}
                        <div className="p-4 border-b border-teal-400/10 bg-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-teal-400/10 flex items-center justify-center text-teal-400">
                                    <User className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white">{selectedConv.participant.name}</h3>
                                    <p className="text-xs text-teal-400">@{selectedConv.participant.username}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-gray-400">
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    {new Date(selectedConv.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>

                        {/* Messages */}
                        <ScrollArea className="flex-1 p-6">
                            <div className="space-y-6">
                                {selectedConv.messages.map((msg) => (
                                    <div 
                                        key={msg.id}
                                        className={cn(
                                            "flex flex-col gap-2 max-w-[80%]",
                                            msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                                        )}
                                    >
                                        <div className={cn(
                                            "p-4 rounded-2xl text-sm leading-relaxed",
                                            msg.role === "user" 
                                                ? "bg-teal-400 text-[#050e0c] rounded-tr-none" 
                                                : "bg-white/5 text-gray-200 border border-white/5 rounded-tl-none"
                                        )}>
                                            {msg.content}
                                        </div>
                                        <span className="text-[10px] text-gray-500">
                                            {new Date(msg.createdAt).toLocaleTimeString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-500 gap-4">
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center">
                            <MessageSquare className="w-8 h-8 text-teal-400/40" />
                        </div>
                        <p>Select a conversation to view details</p>
                    </div>
                )}
            </div>
        </div>
    );
}
