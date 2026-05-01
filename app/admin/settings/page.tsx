import prisma from "@/lib/prisma";
import SettingsClient from "@/components/admin/SettingsClient";
import { readRuntimeSettings } from "@/lib/settings";

export default async function SettingsPage() {
  const [questions, rules, runtime] = await Promise.all([
    prisma.question.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.rule.findMany({ orderBy: { createdAt: "desc" } }),
    readRuntimeSettings(),
  ]);
  const typedRules = rules.map((rule) => ({
    ...rule,
    type: rule.type === "DO" ? "DO" as const : "DONT" as const,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-extrabold text-white">Settings</h1>
        <p className="mt-2 text-gray-400">Manage question prompts, dos, donts, LLM selection, and assistant configuration entry points.</p>
      </div>

      <SettingsClient 
        questions={questions} 
        rules={typedRules}
        initialLlmMode={runtime.llmMode}
        localServers={runtime.localServers}
        initialSelectedServerId={runtime.selectedServerId}
        initialCloudModel={runtime.cloudModel}
      />
    </div>
  );
}