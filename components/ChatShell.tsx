import { getUserChats } from "@/app/chat/actions";
import ChatShellClient from "./ChatShellClient";

export default async function ChatShell() {
  const chats = await getUserChats();

  return <ChatShellClient initialChats={chats} />;
}