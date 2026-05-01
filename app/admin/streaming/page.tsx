"use client";

import { useState, useEffect, useRef } from "react";
import { 
    X, 
    MessageSquare, 
    User, 
    ExternalLink, 
    AlertCircle 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle 
} from "@/components/ui/dialog";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface PopupMessage {
    id: string;
    participantName: string;
    content: string;
    conversationId: string;
    timestamp: number;
    x: number;
    y: number;
}

export default function StreamingPage() {
    const [popups, setPopups] = useState<PopupMessage[]>([]);
    const [selectedPopup, setSelectedPopup] = useState<PopupMessage | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // SSE implementation to receive real-time messages
        const eventSource = new EventSource("/api/admin/stream");

        eventSource.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === "new_message") {
                const newPopup: PopupMessage = {
                    id: Math.random().toString(36).substring(7),
                    participantName: data.participantName,
                    content: data.content,
                    conversationId: data.conversationId,
                    timestamp: Date.now(),
                    // Random position within the viewport (but not too close to edges)
                    x: Math.floor(Math.random() * (window.innerWidth - 400)) + 50,
                    y: Math.floor(Math.random() * (window.innerHeight - 300)) + 50,
                };
                setPopups(prev => [...prev, newPopup]);

                // Play a subtle sound?
                // new Audio('/popup.mp3').play().catch(() => {});
            }
        };

        return () => eventSource.close();
    }, []);

    const removePopup = (id: string) => {
        setPopups(prev => prev.filter(p => p.id !== id));
    };

    return (
        <div className="h-full relative overflow-hidden" ref={containerRef}>
            <div className="mb-8">
                <h1 className="text-3xl font-heading font-extrabold text-white">Live Streaming</h1>
                <p className="text-gray-400 mt-2">Real-time participant messages will appear here as popups.</p>
            </div>

            {popups.map((popup) => (
                <div 
                    key={popup.id}
                    className="absolute z-50 w-80 bg-[#c0c0c0] border-2 border-white border-r-gray-800 border-b-gray-800 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] animate-in zoom-in duration-300"
                    style={{ left: popup.x, top: popup.y }}
                >
                    {/* Windows 95 style title bar */}
                    <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between font-bold text-sm">
                        <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            <span>Message from {popup.participantName}</span>
                        </div>
                        <button 
                            onClick={() => removePopup(popup.id)}
                            className="bg-[#c0c0c0] text-black w-4 h-4 flex items-center justify-center border border-white border-r-gray-800 border-b-gray-800 hover:bg-red-500 hover:text-white"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </div>

                    {/* Content Area */}
                    <div className="p-4 flex gap-4">
                        <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                <User className="w-6 h-6" />
                            </div>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-black text-sm line-clamp-3 font-mono">
                                {popup.content}
                            </p>
                        </div>
                    </div>

                    {/* Footer / Buttons */}
                    <div className="p-2 flex justify-end gap-2 bg-[#c0c0c0]">
                        <button 
                            onClick={() => setSelectedPopup(popup)}
                            className="px-4 py-1 bg-[#c0c0c0] border-2 border-white border-r-gray-800 border-b-gray-800 text-sm text-black hover:bg-gray-300 active:border-gray-800 active:border-r-white active:border-b-white"
                        >
                            Details
                        </button>
                        <button 
                            onClick={() => removePopup(popup.id)}
                            className="px-4 py-1 bg-[#c0c0c0] border-2 border-white border-r-gray-800 border-b-gray-800 text-sm text-black hover:bg-gray-300 active:border-gray-800 active:border-r-white active:border-b-white"
                        >
                            Close
                        </button>
                    </div>
                </div>
            ))}

            {/* Empty State */}
            {popups.length === 0 && (
                <div className="flex flex-col items-center justify-center h-[60vh] text-gray-500">
                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-4">
                        <Radio className="w-10 h-10 animate-pulse text-teal-400" />
                    </div>
                    <p className="text-lg">Waiting for live messages...</p>
                </div>
            )}

            {/* Detail Modal */}
            <Dialog open={!!selectedPopup} onOpenChange={(open) => !open && setSelectedPopup(null)}>
                <DialogContent className="bg-[#0c1614] border-teal-400/10 text-white max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <MessageSquare className="text-teal-400" />
                            Conversation Details
                        </DialogTitle>
                    </DialogHeader>
                    {selectedPopup && (
                        <div className="space-y-6 py-4">
                            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl">
                                <div className="w-12 h-12 rounded-full bg-teal-400/10 flex items-center justify-center text-teal-400">
                                    <User className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-lg">{selectedPopup.participantName}</h4>
                                    <p className="text-sm text-gray-400">Sent at {new Date(selectedPopup.timestamp).toLocaleTimeString()}</p>
                                </div>
                            </div>

                            <div className="p-6 bg-white/5 rounded-2xl border border-white/5">
                                <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">{selectedPopup.content}</p>
                            </div>

                            <div className="flex justify-end gap-3">
                                <Button variant="outline" onClick={() => setSelectedPopup(null)} className="border-white/10 hover:bg-white/5">
                                    Close
                                </Button>
                                <Link href={`/admin/chats?id=${selectedPopup.conversationId}`}>
                                    <Button className="bg-teal-400 text-[#050e0c] hover:bg-teal-500">
                                        <ExternalLink className="w-4 h-4 mr-2" />
                                        Go to Conversation
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

// Icon for empty state
function Radio(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
            <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.4" />
            <circle cx="12" cy="12" r="2" />
            <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.4" />
            <path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1" />
        </svg>
    )
}
