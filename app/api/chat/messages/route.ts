import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const searchParams = req.nextUrl.searchParams;
  const chatId = searchParams.get("chatId");

  if (!chatId) {
    return NextResponse.json({ error: "Chat ID required" }, { status: 400 });
  }

  const isParticipant = session.user.role === 'participant';
  const sessionId = session.user.id;

  if (isParticipant) {
    const conv = await prisma.conversation.findUnique({
      where: { id: chatId },
    });
    if (!conv || conv.participantId !== sessionId) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const messages = await prisma.chatMsg.findMany({
      where: { conversationId: chatId },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      messages: messages.map((msg) => ({
        id: msg.id,
        role: msg.role,
        content: msg.content,
      })),
    });
  } else {
    const userId = parseInt(sessionId, 10);
    const chat = await prisma.chat.findUnique({
      where: { id: chatId },
    });
    if (!chat || chat.userId !== userId) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    }

    const messages = await prisma.message.findMany({
      where: { chatId },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      messages: messages.map((msg) => ({
        id: msg.id,
        role: msg.role,
        content: msg.content,
      })),
    });
  }
}
