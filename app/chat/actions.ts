"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function createNewChat() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id, role } = session.user;

  if (role === "participant") {
    const conv = await prisma.conversation.create({
      data: { participantId: id },
    });
    return conv.id;
  } else {
    const userId = parseInt(id, 10);
    const chat = await prisma.chat.create({
      data: {
        userId,
        title: "New Chat",
      },
    });
    return chat.id;
  }
}

export async function getUserChats() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return [];
  }

  const { id, role } = session.user;

  if (role === "participant") {
    const conversations = await prisma.conversation.findMany({
      where: { participantId: id },
      orderBy: { updatedAt: "desc" },
      take: 10,
    });
    return conversations.map((c) => ({
      id: c.id,
      title: `Conversation #${c.id.slice(-6)}`,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));
  } else {
    const userId = parseInt(id, 10);
    const chats = await prisma.chat.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: 10,
    });
    return chats;
  }
}
