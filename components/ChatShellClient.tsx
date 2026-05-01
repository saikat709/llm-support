"use client";

import { useState } from "react";
import BgCanvas from "@/components/BgCanvas";
import ChatSidebar from "@/components/ChatSidebar";
import ChatInterface from "@/components/ChatInterface";

type Chat = {
  id: string;
  title: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export default function ChatShellClient({ initialChats }: { initialChats: Chat[] }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <main className="relative flex h-svh w-full overflow-clip bg-[#070e0d] text-white md:h-dvh">
      <BgCanvas />
      <ChatSidebar mobileOpen={mobileSidebarOpen} onClose={() => setMobileSidebarOpen(false)} initialChats={initialChats} />
      <ChatInterface onMenuClick={() => setMobileSidebarOpen(true)} />
    </main>
  );
}
