"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Users,
    Radio,
    MessageSquare,
    Settings,
    Cpu,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Ghost
} from "lucide-react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { useState } from "react";

const menuItems = [
    { name: "Overview", href: "/admin", icon: LayoutDashboard },
    { name: "Participants", href: "/admin/participants", icon: Users },
    { name: "Streaming", href: "/admin/streaming", icon: Radio },
    { name: "Chats", href: "/admin/chats", icon: MessageSquare },
    { name: "Settings", href: "/admin/settings", icon: Settings },
    { name: "LLM Settings", href: "/admin/llm-settings", icon: Cpu },
    { name: "Strict Mode", href: "/admin/strict-mode", icon: Ghost }
];

export default function Sidebar() {
    const pathname = usePathname();
    const [expanded, setExpanded] = useState(false);

    return (
        <aside className={cn("w-64 border-r border-teal-400/10 bg-[#0c1614] flex flex-col max-h-screen", {
            "w-24": expanded,
            "w-64": !expanded
        })}>
            <div className="p-6 flex justify-between items-center">
                <Link href="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-teal-400 rounded-lg flex items-center justify-center font-heading font-black text-[#050e0c]">L</div>
                    {expanded ? null : <span className="font-heading font-extrabold text-xl tracking-tight text-teal-400">LLM<span className="text-white">Support</span></span>}
                </Link>

                <Button
                    onClick={() => setExpanded(!expanded)}
                    className="bg-transparent hover:bg-transparent border-0 text-gray-400 hover:text-white hover:bg-white/5"
                >
                    {expanded ? <ChevronRight className="w-6 h-6" /> : <ChevronLeft className="w-6 h-6" />}
                </Button>
            </div>

            <nav className={cn("flex-1 px-4 py-4 space-y-2 overflow-y-auto", {
                "space-x-0": expanded,
                "space-x-2": !expanded
            })}>
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                                isActive
                                    ? "bg-teal-400 text-[#050e0c] shadow-[0_0_20px_rgba(45,212,191,0.2)]"
                                    : "text-gray-400 hover:text-white hover:bg-white/5"
                            )}
                        >
                            <item.icon className={cn("w-5 h-5", isActive ? "text-[#050e0c]" : "text-teal-400/60 group-hover:text-teal-400")} />
                            <span className={cn("font-medium", {
                                "hidden": expanded,
                                "block": !expanded
                            })}>{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-teal-400/10">
                <button
                    onClick={() => signOut()}
                    className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-400/5 transition-all duration-200"
                >
                    <LogOut className="w-5 h-5" />
                    <span className={cn("font-medium", {
                        "hidden": expanded,
                        "block": !expanded
                    })}>Logout</span>
                </button>
            </div>
        </aside>
    );
}
