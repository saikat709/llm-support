"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

function buildUsername(name: string) {
    return `${name.toLowerCase().replace(/\s+/g, "-")}-${Math.random().toString(36).substring(2, 7)}`;
}

export async function createParticipant(formData: { name: string, username?: string }) {
    const name = formData.name.trim();
    const username = formData.username?.trim();
    
    // Auto-assign username if not provided
    const finalUsername = username || buildUsername(name);

    // Get a default instance or create one if none exists to satisfy schema
    let instance = await prisma.instance.findFirst();
    if (!instance) {
        // Fallback if no instances exist
        const admin = await prisma.user.findFirst({ where: { role: 'admin' } });
        if (admin) {
            instance = await prisma.instance.create({
                data: { name: "Default Instance", userId: admin.id }
            });
        } else {
            throw new Error("No admin user found to associate instance.");
        }
    }

    await prisma.participant.create({
        data: {
            name,
            username: finalUsername,
            password: "password123", // Default password
            instanceId: instance.id,
        }
    });

    revalidatePath("/admin/participants");
}

export async function deleteParticipant(id: string) {
    await prisma.$transaction(async (transaction) => {
        const conversations = await transaction.conversation.findMany({
            where: { participantId: id },
            select: { id: true },
        });

        await transaction.chatMsg.deleteMany({
            where: { conversationId: { in: conversations.map((conversation) => conversation.id) } },
        });

        await transaction.conversation.deleteMany({
            where: { participantId: id },
        });

        await transaction.participant.delete({
            where: { id },
        });
    });
    revalidatePath("/admin/participants");
}

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function removeConversation(conversationId: string) {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role === "participant") {
        throw new Error("Not authorized to delete conversation");
    }
    await prisma.chatMsg.deleteMany({ where: { conversationId } });
    await prisma.conversation.delete({ where: { id: conversationId } });
    revalidatePath("/admin/participants");
}

export async function updateParticipant(id: string, formData: { name: string, username?: string }) {
    const name = formData.name.trim();
    const username = formData.username?.trim();
    const finalUsername = username || buildUsername(name);

    await prisma.participant.update({
        where: { id },
        data: {
            name,
            username: finalUsername,
        },
    });

    revalidatePath("/admin/participants");
    revalidatePath(`/admin/participants/${id}`);
}

export async function bulkUploadParticipants(participants: { name: string, username?: string }[]) {
    // Get a default instance or create one if none exists to satisfy schema
    let instance = await prisma.instance.findFirst();
    if (!instance) {
        const admin = await prisma.user.findFirst({ where: { role: 'admin' } });
        if (admin) {
            instance = await prisma.instance.create({
                data: { name: "Default Instance", userId: admin.id }
            });
        } else {
            throw new Error("No admin user found to associate instance.");
        }
    }

    for (const p of participants) {
        const name = p.name.trim();
        const username = p.username?.trim() || buildUsername(name);
        await prisma.participant.upsert({
            where: { username },
            update: { name },
            create: {
                name,
                username: username,
                password: "password123", // Default password
                instanceId: instance.id,
            }
        });
    }
    revalidatePath("/admin/participants");
}
