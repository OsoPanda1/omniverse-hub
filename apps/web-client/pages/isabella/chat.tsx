// /apps/web-client/pages/isabella/chat.tsx
import React, { useState, useEffect, useRef, useCallback } from "react";

type PlanTier = "free" | "plus" | "premium" | "council";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
}

interface UsageStats {
  tokensUsed: number;
  tokensLimit: number;
  plan: PlanTier;
}

interface IsabellaChatProps {
  userId: string;
  apiBaseUrl?: string;
}

function UsageBar({ usage }: { usage: UsageStats | null }) {
  if (!usage) return null;
  const ratio = Math.min(
    1,
    usage.tokensUsed / (usage.tokensLimit || usage.tokensUsed || 1),
  );
  const pct = Math.round(ratio * 100);
  return (
    <div className="mt-2">
      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
        <span className="uppercase tracking-wide font-rajdhani">
          Plan: {usage.plan.toUpperCase()}
        </span>
        <span>
          {usage.tokensUsed.toLocaleString()} /{" "}
          {usage.tokensLimit.toLocaleString()} tokens
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
        <div
          className={`h-full rounded-full ${
            ratio > 0.85 ? "bg-red-500" : ratio > 0.6 ? "bg-amber-400" : "bg-cyan-400"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={`flex ${
        isUser ? "justify-end" : "justify-start"
      } text-sm mb-2`}
    >
      <div
        className={`max-w-[80%] rounded-lg px-3 py-2 shadow-sm ${
          isUser
            ? "bg-cyan-500/20 border border-cyan-500/60 text-cyan-100"
            : isAssistant
            ? "bg-cosmic/80 border border-border/70 text-foreground"
            : "bg-border/20 text-xs text-muted-foreground"
        }`}
      >
        <p className="whitespace-pre-wrap font-space">{message.content}</p>
        <span className="block mt-1 text-[9px] opacity-60 font-mono">
          {new Date(message.createdAt).toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}

export default function IsabellaChatPage(props: IsabellaChatProps) {
  const { userId, apiBaseUrl = "http://localhost:4401" } = props;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "sys-1",
      role: "system",
      content:
        "Bienvenido al núcleo Isabella Premium. Este canal está optimizado para rituales cognitivos, diseño de DreamSpaces y coordinación con la MSR.",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [usage, setUsage] = useState<UsageStats | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, isStreaming]);

  const handleSend = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      const content = input.trim();
      if (!content || isStreaming) return;

      const userMsg: ChatMessage = {
        id: `user-${Date.now().toString(36)}`,
        role: "user",
        content,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch(`${apiBaseUrl}/isabella/chat/stream`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            messages: [...messages, userMsg].map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          console.error("Stream failed", await res.text());
          setIsStreaming(false);
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder("utf-8");

        let assistantId = `asst-${Date.now().toString(36)}`;
        let assistantContent = "";

        setMessages((prev) => [
          ...prev,
          {
            id: assistantId,
            role: "assistant",
            content: "",
            createdAt: new Date().toISOString(),
          },
        ]);

        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });

          // Stream estilo SSE: líneas con "data: {json}"
          const lines = chunk
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);

          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            const payloadStr = line.slice(5).trim();
            if (payloadStr === "[DONE]") {
              break;
            }
            try {
              const payload = JSON.parse(payloadStr) as {
                contentDelta?: string;
                usage?: UsageStats;
              };
              if (payload.contentDelta) {
                assistantContent += payload.contentDelta;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? { ...m, content: assistantContent }
                      : m,
                  ),
                );
              }
              if (payload.usage) {
                setUsage(payload.usage);
              }
            } catch {
              // ignorar
            }
          }
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("Stream error", err);
        }
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [apiBaseUrl, input, isStreaming, messages, userId],
  );

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-hero text-foreground flex flex-col">
      <header className="border-b border-border/60 backdrop-blur-sm bg-background/70">
        <div className="container flex items-center justify-between py-3">
          <div className="flex flex-col">
            <span className="font-orbitron text-xs tracking-[0.3em] uppercase text-cyan-300">
              Isabella Premium
            </span>
            <span className="font-space text-sm text-muted-foreground">
              Núcleo federado · IA contextual para TAMV
            </span>
          </div>
          <div className="flex flex-col items-end text-[10px] font-rajdhani">
            <span className="px-2 py-1 rounded-full bg-cosmic/80 border border-border/60">
              UID: {userId}
            </span>
            <span className="text-muted-foreground mt-0.5">
              Canal: /isabella/chat
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 container py-4 grid gap-4 lg:grid-cols-[minmax(0,2.2fr)_minmax(260px,0.8fr)]">
        <section className="flex flex-col rounded-xl border border-border/70 bg-background/80 backdrop-blur">
          <div
            ref={listRef}
            className="flex-1 overflow-y-auto px-3 py-3 space-y-1 custom-scrollbar"
          >
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
            {isStreaming && (
              <div className="flex items-center gap-2 text-[10px] text-cyan-300 mt-1">
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                <span>Isabella está respondiendo…</span>
              </div>
            )}
          </div>
          <form
            onSubmit={handleSend}
            className="border-t border-border/60 px-3 py-2 flex items-end gap-2 bg-background/80"
          >
            <textarea
              className="flex-1 resize-none bg-cosmic/70 border border-border/60 rounded-lg px-3 py-2 text-sm font-space focus:outline-none focus:ring-1 focus:ring-cyan-400"
              rows={2}
              placeholder="Describe un ritual XR, un flujo de gobernanza o una escena DreamSpace que quieras diseñar con Isabella…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <div className="flex flex-col gap-1">
              <button
                type="submit"
                disabled={!input.trim() || isStreaming}
                className="px-3 py-1.5 rounded-md text-xs font-rajdhani uppercase tracking-wide bg-cyan-500/90 hover:bg-cyan-400 text-cosmic shadow-[0_0_12px_rgba(34,211,238,0.8)] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Enviar
              </button>
              {isStreaming && (
                <button
                  type="button"
                  onClick={handleStop}
                  className="px-3 py-1 rounded-md text-[10px] font-rajdhani uppercase tracking-wide border border-border/80 bg-background/60 hover:bg-border/40"
                >
                  Detener
                </button>
              )}
            </div>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl border border-border/70 bg-background/80 p-3 backdrop-blur">
            <h2 className="font-orbitron text-xs tracking-[0.25em] uppercase text-cyan-300 mb-2">
              Uso & Plan
            </h2>
            <UsageBar usage={usage} />
            <p className="mt-2 text-[11px] text-muted-foreground font-space">
              Isabella ajusta profundidad, contexto y latencia según tu plan. Los
              planes superiores desbloquean memorias extendidas, integración MSR
              y coordinación directa con DreamSpaces y Streams.
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-background/70 p-3 text-[11px] font-space">
            <h3 className="font-rajdhani uppercase tracking-wide text-muted-foreground mb-1">
              Canal Federado
            </h3>
            <p className="text-muted-foreground/90">
              Este canal puede invocar rituales XR, coordinar la economía MSR y
              diseñar escenas para DreamSpaces. La MSR registra interacciones
              críticas como anclas inmutables.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}

// Para uso directo en Next/Vite
(IsabellaChatPage as any).defaultProps = {
  userId: "demo-user",
};
