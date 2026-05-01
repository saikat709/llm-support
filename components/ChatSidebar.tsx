"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Plus, MessageSquare, Home, LogOut, Loader2, User, List } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import eventBus from "@/lib/eventBus";
import { createNewChat } from "@/app/chat/actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { X } from "lucide-react";

type Chat = {
  id: string;
  title: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type ChatSidebarProps = {
  mobileOpen: boolean;
  onClose: () => void;
  initialChats?: Chat[];
};

export default function ChatSidebar({ mobileOpen, onClose, initialChats = [] }: ChatSidebarProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const [chats, setChats] = useState<Chat[]>(initialChats);

  useEffect(() => {
    const handler = (newChat: Chat) => {
      setChats((prev) => [newChat, ...prev]);
    };
    eventBus.on('new-chat', handler);
    return () => eventBus.off('new-chat', handler);
  }, []);

  const handleNewChat = () => {
    // Just navigate to /chat with no id, so ChatInterface will handle creation on first message
    router.push(`/chat`);
    onClose();
  };

  const userName = session?.user?.name || "User";
  const userHandle = `@${userName.toLowerCase().replace(/\s+/g, '')}`;
  const userInitials = userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="max-h-screen flex flex-col justify-between">
      <button
        type="button"
        aria-label="Close chat sidebar"
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-20 bg-black/50 transition-opacity duration-200 md:hidden",
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 flex h-full w-[82vw] max-w-[320px] flex-col border-r border-white/5 bg-[#0c1614]/95 backdrop-blur-xl transition-transform duration-300 md:static md:z-20 md:w-[280px] md:max-w-none md:translate-x-0 md:bg-[#0c1614]/80",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between gap-3 p-4 md:hidden">
          <span className="text-xs uppercase tracking-[0.2em] text-[#7aa49c]">Menu</span>
          <button type="button" onClick={onClose} className="rounded-full p-2 text-[#7aa49c] hover:bg-white/5 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
        {/* Header */}
        <div className="p-4 md:p-6">
          <Link href="/" className="flex items-center gap-2.5 font-heading font-extrabold text-lg text-white no-underline tracking-tight">
            <div className="w-8 h-8 bg-primary rounded-lg grid place-items-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="#050e0c" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                <path d="M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
              </svg>
            </div>
            <span>BdAIO<span className="text-primary">.py</span></span>
          </Link>
        </div>

        <div className="px-4 mb-4">
          <button
            onClick={handleNewChat}
            disabled={isCreating}
            className="w-full flex items-center justify-center gap-2 py-3 bg-primary/10 border border-primary/20 hover:bg-primary/20 text-primary rounded-xl font-heading font-bold text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCreating ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
            {isCreating ? "Creating..." : "New Chat"}
          </button>
        </div>

        <Separator className="bg-white/5" />

        {/* Chat List */}
        <ScrollArea className="flex-1 py-4">
          <div className="px-2 space-y-1 overflow-y-auto">
            {chats.length > 0 && (
              <div className="px-4 py-2 text-[0.7rem] uppercase tracking-widest font-bold text-[#7aa49c] opacity-50">Recent Chats</div>
            )}
            {chats.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-sm text-[#7aa49c] opacity-60">No chats yet. Create one to get started!</p>
              </div>
            ) : (
              chats.map((chat) => (
                <Link
                  key={chat.id}
                  href={`/chat?id=${chat.id}`}
                  onClick={onClose}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                    "text-[#7aa49c] hover:bg-white/5 hover:text-white"
                  )}
                >
                  <MessageSquare size={16} className="text-[#7aa49c] group-hover:text-white" />
                  <span className="text-sm font-medium truncate">{chat.title || "Untitled Chat"}</span>
                </Link>
              ))
            )}
          </div>
        </ScrollArea>

        <Separator className="bg-white/5" />

        {/* Footer / Profile */}
        <div className="p-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all duration-200 group cursor-pointer outline-none">
                <Avatar className="h-9 w-9 border-2 border-primary/20">
                  <AvatarImage src={session?.user?.image || ""} />
                  <AvatarFallback className="bg-primary/10 text-primary font-bold">{userInitials}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col overflow-hidden">
                  <span className="text-sm font-bold text-white group-hover:text-primary transition-colors truncate">{userName}</span>
                  <span className="text-[0.65rem] text-[#7aa49c] uppercase tracking-wider truncate">{userHandle}</span>
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-[248px] bg-[#0c1614] border-white/10 text-[#e8f5f2] rounded-xl p-2 shadow-2xl" align="end" sideOffset={12}>
              <DropdownMenuLabel className="px-3 py-2">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-white">{userName}</span>
                  <span className="text-[0.65rem] text-[#7aa49c]">{session?.user?.email || ""}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/5" />
              <DropdownMenuItem asChild>
                <Link href="/profile" className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-primary transition-colors cursor-pointer outline-none group">
                  <User size={16} className="text-[#7aa49c] group-hover:text-primary" />
                  <span className="text-sm font-medium">Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/profile#conversations" className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-primary transition-colors cursor-pointer outline-none group">
                  <List size={16} className="text-[#7aa49c] group-hover:text-primary" />
                  <span className="text-sm font-medium">My Conversations</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/" className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-white/5 hover:text-primary transition-colors cursor-pointer outline-none group">
                  <Home size={16} className="text-[#7aa49c] group-hover:text-primary" />
                  <span className="text-sm font-medium">Go home</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer outline-none group"
                onClick={() => signOut({ callbackUrl: '/' })}
              >
                <LogOut size={16} className="text-[#7aa49c] group-hover:text-red-500" />
                <span className="text-sm font-medium">Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
    </div>
  );
}
