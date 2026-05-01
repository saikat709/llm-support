"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { createLLMServer, deleteLLMServer, inspectLLMServer, saveLLMPreferences } from "@/app/admin/llm-settings/actions";
import { Check, Loader2, Plus, RefreshCcw, Trash2, Cloud, Database } from "lucide-react";
import { cn } from "@/lib/utils";

type LocalServer = {
  id: number;
  address: string;
  model: string;
};

const cloudModels = ["deepseek-chat", "gpt-4.1-mini", "gpt-4o-mini"];

export default function LlmSettingsClient({
  initialMode,
  initialKeepContext,
  initialCloudBilling,
  initialCloudModel,
  initialSelectedServerId,
  localServers,
}: {
  initialMode: "local" | "cloud";
  initialKeepContext: boolean;
  initialCloudBilling: "payg" | "credits";
  initialCloudModel: string;
  initialSelectedServerId: string;
  localServers: LocalServer[];
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"local" | "cloud">(initialMode);
  const [keepContext, setKeepContext] = useState(initialKeepContext);
  const [cloudBilling, setCloudBilling] = useState<"payg" | "credits">(initialCloudBilling);
  const [cloudModel, setCloudModel] = useState(initialCloudModel);
  const [selectedServerId, setSelectedServerId] = useState(initialSelectedServerId);
  const [isSaving, setIsSaving] = useState(false);
  const [serverAddress, setServerAddress] = useState("");
  const [probeState, setProbeState] = useState<{
    loading: boolean;
    models: string[];
    error?: string;
  }>({ loading: false, models: [] });
  const [serverModel, setServerModel] = useState("");
  const [isCreateServerOpen, setIsCreateServerOpen] = useState(false);

  const dirty = useMemo(
    () =>
      mode !== initialMode ||
      keepContext !== initialKeepContext ||
      cloudBilling !== initialCloudBilling ||
      cloudModel !== initialCloudModel ||
      selectedServerId !== initialSelectedServerId,
    [
      mode,
      keepContext,
      cloudBilling,
      cloudModel,
      selectedServerId,
      initialMode,
      initialKeepContext,
      initialCloudBilling,
      initialCloudModel,
      initialSelectedServerId,
    ]
  );

  const handleSave = async () => {
    setIsSaving(true);
    await saveLLMPreferences({
      llmMode: mode,
      keepContext,
      cloudBilling,
      cloudModel,
      selectedServerId,
    });
    setIsSaving(false);
    router.refresh();
  };

  const handleProbe = async () => {
    setProbeState({ loading: true, models: [] });
    const result = await inspectLLMServer(serverAddress);
    if (result.ok) {
      const models = result.models ?? [];
      setProbeState({ loading: false, models });
      if (models.length > 0) {
        setServerModel(models[0]);
      }
    } else {
      setProbeState({ loading: false, models: [], error: result.error });
    }
  };

  const handleCreateServer = async () => {
    await createLLMServer(serverAddress, serverModel || probeState.models[0] || "");
    setServerAddress("");
    setServerModel("");
    setProbeState({ loading: false, models: [] });
    setIsCreateServerOpen(false);
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-teal-400/10 bg-[#0c1614] p-6 shadow-xl">
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/5 bg-white/5 p-2">
          {(["local", "cloud"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              className={cn(
                "flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                mode === item ? "bg-teal-400 text-[#050e0c]" : "text-gray-300 hover:bg-white/5 hover:text-white"
              )}
            >
              {item === "local" ? <Database className="h-4 w-4" /> : <Cloud className="h-4 w-4" />}
              {item === "local" ? "Local LLM" : "Cloud LLM"}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-3 text-sm text-gray-400">
            <label className="flex items-center gap-2 rounded-xl border border-white/5 px-4 py-3">
              <input type="checkbox" checked={keepContext} onChange={(event) => setKeepContext(event.target.checked)} className="h-4 w-4 accent-teal-400" />
              Keep context
            </label>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-white/5 bg-white/5 p-5">
            <div>
              <h2 className="text-xl font-heading font-bold text-white">Cloud settings</h2>
              <p className="text-sm text-gray-400">Choose a supported cloud model and billing mode for hosted requests.</p>
            </div>
            <div className="space-y-3">
              <label className="block text-sm text-gray-300">Model</label>
              <div className="flex flex-wrap gap-2">
                {cloudModels.map((item) => (
                  <button key={item} type="button" onClick={() => setCloudModel(item)} className={cn("rounded-full border px-4 py-2 text-sm transition-colors", cloudModel === item ? "border-teal-400 bg-teal-400 text-[#050e0c]" : "border-white/10 text-gray-300 hover:border-teal-400/40")}>{item}</button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <label className="block text-sm text-gray-300">Billing</label>
              <div className="flex flex-wrap gap-2">
                {(["payg", "credits"] as const).map((item) => (
                  <button key={item} type="button" onClick={() => setCloudBilling(item)} className={cn("rounded-full border px-4 py-2 text-sm transition-colors", cloudBilling === item ? "border-teal-400 bg-teal-400 text-[#050e0c]" : "border-white/10 text-gray-300 hover:border-teal-400/40")}>{item === "payg" ? "Pay as you go" : "Credit system"}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-white/5 bg-white/5 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-heading font-bold text-white">Local servers</h2>
                <p className="text-sm text-gray-400">Register Ollama endpoints and pick the model that is available on each host.</p>
              </div>
              <Dialog open={isCreateServerOpen} onOpenChange={setIsCreateServerOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-teal-400 text-[#050e0c] hover:bg-teal-500">
                    <Plus className="mr-2 h-4 w-4" />
                    Server
                  </Button>
                </DialogTrigger>
                <DialogContent className="border-teal-400/10 bg-[#0c1614] text-white">
                  <DialogHeader>
                    <DialogTitle>Add server</DialogTitle>
                    <DialogDescription>
                      If the app runs in Docker and Ollama runs on your host machine, use http://host.docker.internal:11434.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input value={serverAddress} onChange={(event) => setServerAddress(event.target.value)} placeholder="http://host.docker.internal:11434" className="border-teal-400/10 bg-[#101f1c]" />
                    <div className="flex gap-3">
                      <Button type="button" onClick={handleProbe} className="flex-1 border border-teal-400/20 bg-white/5 text-white hover:bg-white/10" variant="outline">
                        {probeState.loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-2 h-4 w-4" />}
                        Check server
                      </Button>
                      <Button type="button" onClick={handleCreateServer} disabled={!serverAddress || (!serverModel && probeState.models.length === 0)} className="flex-1 bg-teal-400 text-[#050e0c] hover:bg-teal-500">
                        Save server
                      </Button>
                    </div>
                    {probeState.error && <p className="text-sm text-red-400">{probeState.error}</p>}
                    {!probeState.error && probeState.models.length === 0 && !probeState.loading && serverAddress && <p className="text-sm text-gray-400">No models were returned from this server.</p>}
                    {probeState.models.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm text-gray-400">Available models</p>
                        <div className="flex flex-wrap gap-2">
                          {probeState.models.map((item) => (
                            <button key={item} type="button" onClick={() => setServerModel(item)} className={cn("rounded-full border px-4 py-2 text-sm transition-colors", serverModel === item ? "border-teal-400 bg-teal-400 text-[#050e0c]" : "border-white/10 text-gray-300 hover:border-teal-400/40")}>{item}</button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-3">
              {localServers.map((server) => (
                <div key={server.id} className={cn("rounded-2xl border p-4 transition-colors", selectedServerId === String(server.id) ? "border-teal-400/40 bg-teal-400/10" : "border-white/5 bg-white/5") }>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium text-white">{server.address}</p>
                      <p className="text-sm text-gray-400">Model: {server.model}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedServerId === String(server.id) && <Check className="h-4 w-4 text-teal-400" />}
                      <button type="button" onClick={() => setSelectedServerId(String(server.id))} className="text-sm text-teal-400 hover:text-teal-300">Select</button>
                      <button type="button" onClick={async () => { await deleteLLMServer(server.id); router.refresh(); }} className="text-gray-400 hover:text-red-400">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {localServers.length === 0 && <p className="text-sm italic text-gray-500">No local servers registered yet.</p>}
            </div>
          </div>
        </div>

        {dirty && (
          <div className="mt-6 flex justify-end">
            <Button onClick={handleSave} disabled={isSaving} className="bg-teal-400 text-[#050e0c] hover:bg-teal-500">
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
              Save changes
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}