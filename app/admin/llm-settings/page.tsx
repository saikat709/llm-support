import { readRuntimeSettings } from "@/lib/settings";
import LlmSettingsClient from "@/components/admin/LlmSettingsClient";

export default async function LlmSettingsPage() {
  const runtime = await readRuntimeSettings();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-extrabold text-white">LLM Settings</h1>
        <p className="mt-2 text-gray-400">Switch between local and cloud models, manage Ollama servers, and keep context on or off.</p>
      </div>

      <LlmSettingsClient
        initialMode={runtime.llmMode}
        initialKeepContext={runtime.keepContext}
        initialCloudBilling={runtime.cloudBilling}
        initialCloudModel={runtime.cloudModel}
        initialSelectedServerId={runtime.selectedServerId}
        localServers={runtime.localServers}
      />
    </div>
  );
}