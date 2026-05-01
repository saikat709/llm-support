import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getUserChats } from "@/app/chat/actions";
import ConversationItem from "./_conversation_item";
import { revalidatePath } from "next/cache";

export const metadata = {
  title: "Profile - BdAIO.py",
};

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const chats = await getUserChats();

  const userName = session?.user?.name || "User";
  const userEmail = session?.user?.email || "";
  const userHandle = `@${userName.toLowerCase().replace(/\s+/g, "")}`;

  return (
    <div className="p-8 w-full min-h-screen max-w-7xl mx-auto">
      <div className="flex items-center gap-6 mb-8 w-full">
        <div className="w-28 h-28 rounded-full bg-primary/10 grid place-items-center text-4xl font-bold text-primary">
          {userName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{userName}</h1>
          <p className="text-sm text-[#7aa49c]">{userEmail}</p>
          <p className="text-xs uppercase tracking-wider text-[#7aa49c]">{userHandle}</p>
        </div>
      </div>

      <section id="conversations">
        <h2 className="text-lg font-bold mb-3">My Conversations</h2>
        {(!chats || chats.length === 0) ? (
          <div className="p-4 rounded-lg bg-white/3 text-[#7aa49c]">No conversations yet.</div>
        ) : (
          <div className="space-y-2">
            {chats.map((c: any) => (
              ConversationItem({ chat: c, onDelete: (id) => {
                revalidatePath("/profile");
              }})
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
