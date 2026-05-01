"use client";
import { useState, useRef, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Send, Sparkles, X, ShieldCheck, ShieldOff } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";

type ChatInterfaceProps = {
  onMenuClick: () => void;
};

type Rule = {
  id: number;
  text: string;
  type: "DO" | "DONT";
};

type Message = {
  id: string;
  role: string;
  content: string;
};

export default function ChatInterface({ onMenuClick }: ChatInterfaceProps) {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  let chatId = searchParams.get("id");
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(!!chatId);
  const [model, setModel] = useState<"ollama" | "deepseek">("ollama");
  const [runtime, setRuntime] = useState<{ keepContext: boolean; llmMode: "local" | "cloud" }>({ keepContext: true, llmMode: "local" });
  const [showWarning, setShowWarning] = useState(true);
  const [rules, setRules] = useState<{ dos: Rule[]; donts: Rule[] }>({ dos: [], donts: [] });
  const runtimeLabel = runtime.llmMode === "local" ? "Local LLM" : "Cloud LLM";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load chat messages if chatId exists
  useEffect(() => {
    if (!chatId) {
      setIsLoadingMessages(false);
      return;
    }

    const loadMessages = async () => {
      try {
        const response = await fetch(`/api/chat/messages?chatId=${chatId}`);
        if (response.ok) {
          const data = await response.json();
          setMessages(data.messages || []);
        }
      } catch (error) {
        console.error("Failed to load messages:", error);
      } finally {
        setIsLoadingMessages(false);
      }
    };

    loadMessages();
  }, [chatId]);

  // Load config and rules
  useEffect(() => {
    let active = true;

    Promise.all([
      fetch("/api/chat/config").then((response) => response.json()),
      fetch("/api/chat/rules").then((response) => response.json()),
    ])
      .then(([configData, rulesData]) => {
        if (!active) {
          return;
        }

        const nextRuntime = {
          keepContext: Boolean(configData.keepContext ?? true),
          llmMode: (configData.llmMode === "cloud" ? "cloud" : "local") as "local" | "cloud",
        };

        setRuntime(nextRuntime);
        setModel(nextRuntime.llmMode === "cloud" ? "deepseek" : "ollama");
        setRules(rulesData);
      })
      .catch(() => {
        if (active) {
          setRuntime({ keepContext: true, llmMode: "local" });
          setRules({ dos: [], donts: [] });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    // If no chatId, create chat on first message
    if (!chatId) {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input, chatId: null, model }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.chatId) {
          window.history.replaceState(null, '', `?id=${data.chatId}`);
          chatId = data.chatId;
        }
      }
    }

    const userMessage: Message = { id: Date.now().toString(), role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    const assistantMessageId = (Date.now() + 1).toString();
    setMessages((prev) => [...prev, { id: assistantMessageId, role: "assistant", content: "" }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input, chatId, model }),
      });

      if (!response.ok) throw new Error("Failed to fetch");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          assistantContent += chunk;

          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId ? { ...msg, content: assistantContent } : msg
            )
          );
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? { ...msg, content: "Sorry, something went wrong. Please try again." }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const userName = session?.user?.name || "You";

  if (isLoadingMessages) {
    return (
      <section className="relative z-10 flex min-h-0 flex-1 flex-col bg-transparent">
        <header className="flex min-h-18 flex-col justify-between gap-3 border-b border-white/5 bg-[#070e0d]/50 px-4 py-4 backdrop-blur-md shrink-0 md:h-18 md:flex-row md:items-center md:px-8 md:py-0">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onMenuClick}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition-colors hover:bg-white/10 md:hidden"
              aria-label="Open chat sidebar"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h16" />
              </svg>
            </button>
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-[#7aa49c]">Loading conversation...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative z-10 flex min-h-0 flex-1 flex-col bg-transparent">
      <header className="flex min-h-19 flex-col justify-between gap-3 border-b border-white/5 bg-[#070e0d]/65 px-4 py-4 backdrop-blur-xl shrink-0 md:h-19 md:flex-row md:items-center md:px-8 md:py-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition-colors hover:bg-white/10 md:hidden"
            aria-label="Open chat sidebar"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
              <path d="M4 6h16" />
              <path d="M4 12h16" />
              <path d="M4 18h16" />
            </svg>
          </button>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-lg font-extrabold leading-tight tracking-tight text-white sm:text-xl">
                Chat Instance
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {runtimeLabel}
              </span>
            </div>
            <span className="text-[0.72rem] font-medium text-[#7aa49c] opacity-70">
              {chatId ? "Loaded conversation history" : "Start a fresh conversation"}
            </span>
          </div>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white">
              View Rules
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[70vh] max-w-2xl border-teal-400/10 bg-[#0c1614] text-white">
            <DialogHeader>
              <DialogTitle>Chat Rules & Guidelines</DialogTitle>
            </DialogHeader>
            <ScrollArea className="h-full pr-4">
              <div className="space-y-6 py-4">
                {rules.dos.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-teal-400 mb-3 flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4" /> Dos
                    </h3>
                    <div className="space-y-2">
                      {rules.dos.map((rule) => (
                        <div key={rule.id} className="flex gap-3 rounded-lg border border-white/5 bg-white/5 p-3">
                          <div className="shrink-0 mt-0.5">
                            <div className="h-2 w-2 rounded-full bg-teal-400 mt-1" />
                          </div>
                          <p className="text-sm text-gray-200">{rule.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {rules.donts.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-orange-400 mb-3 flex items-center gap-2">
                      <ShieldOff className="h-4 w-4" /> Don'ts
                    </h3>
                    <div className="space-y-2">
                      {rules.donts.map((rule) => (
                        <div key={rule.id} className="flex gap-3 rounded-lg border border-white/5 bg-white/5 p-3">
                          <div className="shrink-0 mt-0.5">
                            <div className="h-2 w-2 rounded-full bg-orange-400 mt-1" />
                          </div>
                          <p className="text-sm text-gray-200">{rule.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {rules.dos.length === 0 && rules.donts.length === 0 && (
                  <p className="text-center text-gray-400 py-8">No rules configured yet.</p>
                )}
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </header>

      {!runtime.keepContext && showWarning && (
        <div className="mx-4 mt-4 flex items-start justify-between gap-4 rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-100 md:mx-8 md:items-center">
          <span className="leading-relaxed">Context is disabled for this chat instance, so each turn is treated independently.</span>
          <button type="button" onClick={() => setShowWarning(false)} className="rounded-full p-1 text-amber-100 hover:bg-amber-400/20">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <ScrollArea className="flex-1 min-h-0">
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 pb-8 md:space-y-8 md:px-8 md:py-8 md:pb-12">
          {messages.length === 0 && (
            <div className="py-16 text-center opacity-40 md:py-20">
              <Sparkles size={40} className="mx-auto mb-4 text-primary md:size-12" />
              <p className="text-base font-medium text-white md:text-lg">How can I help you today?</p>
            </div>
          )}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex flex-col gap-3 animate-fadeUp",
                msg.role === "user" ? "items-end" : "items-start"
              )}
            >
              <div className="flex items-center gap-2 px-1">
                <span className="text-[0.65rem] font-bold text-[#7aa49c] uppercase tracking-widest">
                  {msg.role === "user" ? userName : "Assistant"}
                </span>
                {msg.role === "assistant" && <Sparkles size={12} className="text-primary" />}
              </div>
              <div
                className={cn(
                  "max-w-[92%] rounded-3xl px-4 py-3 text-[0.95rem] leading-relaxed transition-all duration-300 md:max-w-[90%] md:px-6 md:py-4",
                  msg.role === "user"
                    ? "bg-primary text-[#050e0c] font-medium shadow-[0_4px_20px_rgba(0,229,192,0.15)] rounded-tr-none"
                    : "bg-[#101f1c] text-[#e8f5f2] border border-white/5 rounded-tl-none shadow-xl"
                )}
              >
                <div className={cn(
                  "prose prose-sm max-w-none",
                  msg.role === "user" ? "prose-p:text-[#050e0c] prose-strong:text-[#050e0c] prose-code:text-[#050e0c] prose-code:bg-black/10" : "prose-invert prose-p:text-[#e8f5f2] prose-strong:text-primary prose-code:text-primary prose-code:bg-white/5"
                )}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      <div className="shrink-0 border-t border-white/5 bg-[#070e0d]/75 px-4 pb-4 pt-3 backdrop-blur-xl md:px-8 md:pb-8 md:pt-4">
        <form onSubmit={handleSubmit} className="relative mx-auto max-w-3xl group">
          <div className="absolute inset-0 -z-10 rounded-3xl bg-primary/20 blur-3xl opacity-0 transition-opacity duration-500 group-focus-within:opacity-30" />
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#0c1614]/95 p-2 shadow-[0_20px_60px_rgba(0,0,0,0.4)] transition-all duration-300 focus-within:border-primary/40">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${model === 'ollama' ? 'Ollama' : 'DeepSeek'} anything...`}
              disabled={isLoading}
              className="h-auto border-none bg-transparent py-4 text-base text-white placeholder:text-[#7aa49c]/40 focus-visible:ring-0 md:py-5 md:text-lg"
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="h-11 w-11 shrink-0 rounded-xl bg-primary p-0 text-[#050e0c] shadow-lg transition-transform hover:scale-105 hover:bg-primary/90 active:scale-95 md:h-12 md:w-12"
            >
              <Send size={20} className={isLoading ? "animate-pulse" : ""} />
            </Button>
          </div>
          <div className="mt-3 text-center text-[0.65rem] font-medium tracking-wide text-[#7aa49c] opacity-60">
            {isLoading ? "AI is thinking..." : "AI can make mistakes. Check important information."}
          </div>
        </form>
      </div>
    </section>
  );
}