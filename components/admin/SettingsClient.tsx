"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { addQuestion, addRule, deleteQuestion, deleteRule, saveLLMMode } from "@/app/admin/settings/actions";
import { Plus, Trash2, ArrowRight, Lightbulb, ShieldCheck, ShieldOff, Cloud, Database, Check, Loader2 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type QuestionItem = {
  id: number;
  text: string;
};

type RuleItem = {
  id: number;
  text: string;
  type: "DO" | "DONT";
};

type LocalServer = {
  id: number;
  address: string;
  model: string;
};

export default function SettingsClient({
  questions,
  rules,
  initialLlmMode = "local",
  localServers = [],
  initialSelectedServerId = "",
  initialCloudModel = "deepseek-chat",
}: {
  questions: QuestionItem[];
  rules: RuleItem[];
  initialLlmMode?: "local" | "cloud";
  localServers?: LocalServer[];
  initialSelectedServerId?: string;
  initialCloudModel?: string;
}) {
  const router = useRouter();
  const [questionText, setQuestionText] = useState("");
  const [doText, setDoText] = useState("");
  const [dontText, setDontText] = useState("");
  const [isQuestionOpen, setIsQuestionOpen] = useState(false);
  const [isDoOpen, setIsDoOpen] = useState(false);
  const [isDontOpen, setIsDontOpen] = useState(false);

  // LLM Mode state
  const [llmMode, setLlmMode] = useState<"local" | "cloud">(initialLlmMode);
  const [selectedServerId, setSelectedServerId] = useState(initialSelectedServerId);
  const [cloudModel, setCloudModel] = useState(initialCloudModel);
  const [isSavingLLM, setIsSavingLLM] = useState(false);

  const cloudModels = ["deepseek-chat", "gpt-4.1-mini", "gpt-4o-mini"];

  const doRules = useMemo(() => rules.filter((rule) => rule.type === "DO"), [rules]);
  const dontRules = useMemo(() => rules.filter((rule) => rule.type === "DONT"), [rules]);

  const handleQuestionAdd = async (event: FormEvent) => {
    event.preventDefault();
    await addQuestion(questionText);
    setQuestionText("");
    setIsQuestionOpen(false);
    router.refresh();
  };

  const handleDoAdd = async (event: FormEvent) => {
    event.preventDefault();
    await addRule("DO", doText);
    setDoText("");
    setIsDoOpen(false);
    router.refresh();
  };

  const handleDontAdd = async (event: FormEvent) => {
    event.preventDefault();
    await addRule("DONT", dontText);
    setDontText("");
    setIsDontOpen(false);
    router.refresh();
  };

  const handleSaveLLMMode = async () => {
    setIsSavingLLM(true);
    await saveLLMMode({
      llmMode,
      selectedServerId,
      cloudModel,
    });
    setIsSavingLLM(false);
    router.refresh();
  };

  return (
    <div className="space-y-8">
      {/* LLM Mode Selection Section */}
      <div className="rounded-2xl border border-teal-400/10 bg-[#0c1614] p-6 space-y-4">
        <div>
          <h2 className="text-xl font-heading font-bold text-white">LLM Configuration</h2>
          <p className="text-sm text-gray-400">Select the model type to use for chat instances.</p>
        </div>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 rounded-xl border border-white/5 bg-white/5 p-2">
            {(["local", "cloud"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setLlmMode(mode)}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
                  llmMode === mode ? "bg-teal-400 text-[#050e0c]" : "text-gray-300 hover:bg-white/5 hover:text-white"
                )}
              >
                {mode === "local" ? <Database className="h-4 w-4" /> : <Cloud className="h-4 w-4" />}
                {mode === "local" ? "Local LLM" : "Cloud LLM"}
              </button>
            ))}
          </div>

          {llmMode === "cloud" && (
            <div className="space-y-3">
              <label className="block text-sm text-gray-300">Cloud Model</label>
              <div className="flex flex-wrap gap-2">
                {cloudModels.map((model) => (
                  <button
                    key={model}
                    type="button"
                    onClick={() => setCloudModel(model)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-sm transition-colors",
                      cloudModel === model ? "border-teal-400 bg-teal-400 text-[#050e0c]" : "border-white/10 text-gray-300 hover:border-teal-400/40"
                    )}
                  >
                    {model}
                  </button>
                ))}
              </div>
            </div>
          )}

          {llmMode === "local" && (
            <div className="space-y-3">
              <label className="block text-sm text-gray-300">Local Server</label>
              <div className="space-y-2">
                {localServers.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">No local servers configured. Add servers in LLM Settings.</p>
                ) : (
                  <div className="space-y-2">
                    {localServers.map((server) => (
                      <button
                        key={server.id}
                        type="button"
                        onClick={() => setSelectedServerId(String(server.id))}
                        className={cn(
                          "w-full text-left rounded-lg border p-3 transition-colors",
                          selectedServerId === String(server.id) ? "border-teal-400/40 bg-teal-400/10" : "border-white/5 bg-white/5 hover:border-white/10"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-white">{server.address}</p>
                            <p className="text-sm text-gray-400">Model: {server.model}</p>
                          </div>
                          {selectedServerId === String(server.id) && <Check className="h-4 w-4 text-teal-400" />}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <Link href="/admin/llm-settings">
                <Button variant="outline" className="w-full border-teal-400/20 text-teal-400 hover:bg-teal-400/10">
                  Manage Servers
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}

          <div className="flex justify-end pt-4">
            <Button onClick={handleSaveLLMMode} disabled={isSavingLLM} className="bg-teal-400 text-[#050e0c] hover:bg-teal-500">
              {isSavingLLM ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
              Save LLM Config
            </Button>
          </div>
        </div>
      </div>

      {/* Questions, Rules Sections */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-teal-400/10 bg-[#0c1614] p-5">
              <p className="text-sm text-gray-400">Questions</p>
              <p className="mt-2 text-3xl font-heading font-bold text-white">{questions.length}</p>
            </div>
            <div className="rounded-2xl border border-teal-400/10 bg-[#0c1614] p-5">
              <p className="text-sm text-gray-400">Dos</p>
              <p className="mt-2 text-3xl font-heading font-bold text-white">{doRules.length}</p>
            </div>
            <div className="rounded-2xl border border-teal-400/10 bg-[#0c1614] p-5">
              <p className="text-sm text-gray-400">Donts</p>
              <p className="mt-2 text-3xl font-heading font-bold text-white">{dontRules.length}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-teal-400/10 bg-[#0c1614] p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-heading font-bold text-white">Questions</h2>
                <p className="text-sm text-gray-400">Add the prompts your assistant should ask before the session starts.</p>
              </div>
              <Dialog open={isQuestionOpen} onOpenChange={setIsQuestionOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-teal-400 text-[#050e0c] hover:bg-teal-500">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Question
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#0c1614] text-white border-teal-400/10">
                  <DialogHeader>
                    <DialogTitle>Add question</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleQuestionAdd} className="space-y-4">
                    <Input value={questionText} onChange={(event) => setQuestionText(event.target.value)} placeholder="What is your preferred topic?" className="bg-[#101f1c] border-teal-400/10" />
                    <Button type="submit" className="w-full bg-teal-400 text-[#050e0c] hover:bg-teal-500">Save question</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-3">
              {questions.map((question) => (
                <div key={question.id} className="flex items-start justify-between gap-4 rounded-xl border border-white/5 bg-white/5 p-4">
                  <p className="text-sm text-gray-200">{question.text}</p>
                  <button onClick={async () => { await deleteQuestion(question.id); router.refresh(); }} className="text-gray-400 hover:text-red-400 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {questions.length === 0 && <p className="text-sm italic text-gray-500">No questions yet.</p>}
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-teal-400/10 bg-[#0c1614] p-6 space-y-4">
            <div className="flex items-center gap-2 text-teal-400">
              <Lightbulb className="h-4 w-4" />
              <h3 className="font-heading font-bold text-white">LLM Management</h3>
            </div>
            <p className="text-sm text-gray-400">Configure servers, models, and other settings in the dedicated LLM settings area.</p>
            <Link href="/admin/llm-settings">
              <Button className="w-full bg-teal-400 text-[#050e0c] hover:bg-teal-500">
                LLM Settings
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="rounded-2xl border border-teal-400/10 bg-[#0c1614] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-white">Dos</h3>
              <Dialog open={isDoOpen} onOpenChange={setIsDoOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="border-teal-400/10 text-teal-400 hover:bg-teal-400/10">
                    <Plus className="mr-2 h-4 w-4" />
                    Add
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#0c1614] text-white border-teal-400/10">
                  <DialogHeader>
                    <DialogTitle>Add do</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleDoAdd} className="space-y-4">
                    <Input value={doText} onChange={(event) => setDoText(event.target.value)} placeholder="Keep answers concise" className="bg-[#101f1c] border-teal-400/10" />
                    <Button type="submit" className="w-full bg-teal-400 text-[#050e0c] hover:bg-teal-500">Save do</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
            <div className="space-y-2">
              {doRules.map((rule) => (
                <div key={rule.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/5 bg-white/5 p-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-teal-400" />
                    <p className="text-sm text-gray-200">{rule.text}</p>
                  </div>
                  <button onClick={async () => { await deleteRule(rule.id); router.refresh(); }} className="text-gray-400 hover:text-red-400 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {doRules.length === 0 && <p className="text-sm italic text-gray-500">No dos yet.</p>}
            </div>
          </div>

          <div className="rounded-2xl border border-teal-400/10 bg-[#0c1614] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-white">Donts</h3>
              <Dialog open={isDontOpen} onOpenChange={setIsDontOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="border-teal-400/10 text-teal-400 hover:bg-teal-400/10">
                    <Plus className="mr-2 h-4 w-4" />
                    Add
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#0c1614] text-white border-teal-400/10">
                  <DialogHeader>
                    <DialogTitle>Add dont</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleDontAdd} className="space-y-4">
                    <Input value={dontText} onChange={(event) => setDontText(event.target.value)} placeholder="Do not reveal the answer key" className="bg-[#101f1c] border-teal-400/10" />
                    <Button type="submit" className="w-full bg-teal-400 text-[#050e0c] hover:bg-teal-500">Save dont</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
            <div className="space-y-2">
              {dontRules.map((rule) => (
                <div key={rule.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/5 bg-white/5 p-3">
                  <div className="flex items-center gap-2">
                    <ShieldOff className="h-4 w-4 text-orange-400" />
                    <p className="text-sm text-gray-200">{rule.text}</p>
                  </div>
                  <button onClick={async () => { await deleteRule(rule.id); router.refresh(); }} className="text-gray-400 hover:text-red-400 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {dontRules.length === 0 && <p className="text-sm italic text-gray-500">No donts yet.</p>}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}