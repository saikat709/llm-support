"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { upsertSettings } from "@/lib/settings";

export async function addQuestion(text: string) {
  const trimmed = text.trim();

  if (!trimmed) {
    return;
  }

  await prisma.question.create({
    data: { text: trimmed },
  });

  revalidatePath("/admin/settings");
}

export async function deleteQuestion(id: number) {
  await prisma.question.delete({
    where: { id },
  });

  revalidatePath("/admin/settings");
}

export async function addRule(type: "DO" | "DONT", text: string) {
  const trimmed = text.trim();

  if (!trimmed) {
    return;
  }

  await prisma.rule.create({
    data: {
      type,
      text: trimmed,
    },
  });

  revalidatePath("/admin/settings");
}

export async function deleteRule(id: number) {
  await prisma.rule.delete({
    where: { id },
  });

  revalidatePath("/admin/settings");
}

export async function saveLLMMode(input: {
  llmMode: "local" | "cloud";
  selectedServerId: string;
  cloudModel: string;
}) {
  await upsertSettings([
    { id: "llm.mode", value: input.llmMode },
    { id: "llm.local.serverId", value: input.selectedServerId },
    { id: "llm.cloud.model", value: input.cloudModel },
  ]);

  revalidatePath("/admin/settings");
}