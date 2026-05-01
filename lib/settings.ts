import prisma from "./prisma";

export type LlmMode = "local" | "cloud";
export type BillingMode = "payg" | "credits";

const settingDefaults = {
  llmMode: "local" as LlmMode,
  keepContext: true,
  cloudBilling: "payg" as BillingMode,
  cloudModel: "deepseek-chat",
  selectedServerId: "",
};

export async function getSettingMap(keys: string[]) {
  const rows = await prisma.appSetting.findMany({
    where: { id: { in: keys } },
  });

  return rows.reduce<Record<string, string>>((accumulator, row) => {
    accumulator[row.id] = row.value;
    return accumulator;
  }, {});
}

export async function upsertSettings(entries: Array<{ id: string; value: string }>) {
  await Promise.all(
    entries.map((entry) =>
      prisma.appSetting.upsert({
        where: { id: entry.id },
        update: { value: entry.value },
        create: entry,
      })
    )
  );
}

export async function readRuntimeSettings() {
  const settings = await getSettingMap([
    "llm.mode",
    "llm.keepContext",
    "llm.cloud.billing",
    "llm.cloud.model",
    "llm.local.serverId",
  ]);

  const localServers = await prisma.lLMServer.findMany({
    orderBy: { createdAt: "desc" },
  });

  return {
    llmMode: (settings["llm.mode"] as LlmMode) || settingDefaults.llmMode,
    keepContext:
      settings["llm.keepContext"] === undefined
        ? settingDefaults.keepContext
        : settings["llm.keepContext"] === "true",
    cloudBilling:
      (settings["llm.cloud.billing"] as BillingMode) || settingDefaults.cloudBilling,
    cloudModel: settings["llm.cloud.model"] || settingDefaults.cloudModel,
    selectedServerId: settings["llm.local.serverId"] || settingDefaults.selectedServerId,
    localServers,
  };
}