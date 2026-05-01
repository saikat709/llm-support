import { ReactNode } from "react";
import Sidebar from "@/components/admin/Sidebar";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: ReactNode }) {
    const session = await getServerSession(authOptions);

    if (!session || (session.user?.role !== "admin" && session.user?.role !== "user")) {
        redirect("/login?loginFor=admin");
    }

    return (
        <div className="flex min-h-screen bg-[#070e0d] text-white">
            <Sidebar />
            <main className="flex-1 overflow-y-auto p-8 max-h-screen">
                {children}
            </main>
        </div>
    );
}
