"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { upsertSettings } from "@/lib/settings";
import { buildOllamaBaseUrlCandidates } from "@/lib/llmHost";

export async function saveLLMPreferences(input: {
  llmMode: "local" | "cloud";
  keepContext: boolean;
  cloudBilling: "payg" | "credits";
  cloudModel: string;
  selectedServerId: string;
}) {
  await upsertSettings([
    { id: "llm.mode", value: input.llmMode },
    { id: "llm.keepContext", value: input.keepContext ? "true" : "false" },
    { id: "llm.cloud.billing", value: input.cloudBilling },
    { id: "llm.cloud.model", value: input.cloudModel },
    { id: "llm.local.serverId", value: input.selectedServerId },
  ]);

  revalidatePath("/admin/llm-settings");
}

export async function inspectLLMServer(address: string) {
  const candidates = buildOllamaBaseUrlCandidates(address);
  let lastError = "Server not reachable";

  for (const candidate of candidates) {
    try {
      const response = await fetch(new URL("/api/tags", candidate).toString(), {
        cache: "no-store",
      });

      if (!response.ok) {
        lastError = `Server responded with ${response.status}`;
        continue;
      }

      const payload = await response.json();
      const models = Array.isArray(payload?.models)
        ? payload.models.map((model: { name?: string }) => model.name).filter(Boolean)
        : [];

      return {
        ok: true as const,
        models,
        reachable: true,
      };
    } catch (error) {
      lastError = error instanceof Error ? error.message : "Server not reachable";
    }
  }

  return {
    ok: false as const,
    error: lastError,
  };
}

export async function createLLMServer(address: string, model: string) {
  const trimmedAddress = address.trim();
  const trimmedModel = model.trim();

  if (!trimmedAddress || !trimmedModel) {
    return;
  }

  const existing = await prisma.lLMServer.findFirst({
    where: {
      address: trimmedAddress,
      model: trimmedModel,
    },
  });

  if (!existing) {
    await prisma.lLMServer.create({
      data: {
        address: trimmedAddress,
        model: trimmedModel,
      },
    });
  }

  revalidatePath("/admin/llm-settings");
}

export async function deleteLLMServer(id: number) {
  await prisma.lLMServer.delete({ where: { id } });
  revalidatePath("/admin/llm-settings");
}