// IsabellaChat.tsx
// Terminal XRAI de ISABELLA VILLASEÑOR AI dentro de la cápsula futurista TAMV.
// Alineado con ChatButton.tsx: sesión TAMVAI, memoria, XR, audio, notificaciones,
// seguridad híbrida y estados de conexión, con UI inmersiva 3D/4D sutil.

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Mic,
  MicOff,
  Image as ImageIcon,
  Copy,
  Check,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import isabellaLogo from "@/assets/isabella-ai-logo.png";
import {
  type IsabellaConnectionState,
  type TamvaiClient,
  type TamvaiChatMessage,
} from "./ChatButton"; // importa los tipos del nuevo ChatButton

// -----------------------------------------------------------------------------
// Tipos locales
// -----------------------------------------------------------------------------

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

interface IsabellaChatProps {
  isOpen: boolean;
  onClose: () => void;
  connectionState: IsabellaConnectionState;
  onConnectionStateChange: (s: IsabellaConnectionState) => void;
  tamvai: TamvaiClient | null;
}

const SUGGESTIONS = [
  "¿Qué es el ecosistema TAMV MD-X4?",
  "¿Cómo funciona la blockchain MSR?",
  "Explícame las 7 capas federadas",
  "¿Qué membresías están disponibles?",
];

const MAX_CHARS = 500;

// -----------------------------------------------------------------------------
// Hooks auxiliares (XR, audio, notificaciones) — coherentes con ChatButton.tsx
// -----------------------------------------------------------------------------

function useXRPortal(tamvai: TamvaiClient | null) {
  return {
    start: async (opts: { mode: "2d" | "3d" | "4d"; sessionId: string; context: any }) => {
      if (!tamvai) return;
      await tamvai.xr.startScene(opts);
    },
    updateScene: async (scene: any) => {
      if (!tamvai) return;
      await tamvai.xr.updateScene(scene);
    },
    stop: async () => {
      if (!tamvai) return;
      await tamvai.xr.stop();
    },
    triggerRitual: async (id: string) => {
      if (!tamvai) return;
      await tamvai.xr.triggerRitual(id);
    },
  };
}

function useSystemAudio() {
  return {
    playWelcomeTone: () => {
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = 528;
        osc.connect(ctx.destination);
        osc.start();
        setTimeout(() => {
          osc.stop();
          ctx.close();
        }, 420);
      } catch {
        // ignore
      }
    },
    playStream: (url: string) => {
      const audio = new Audio(url);
      audio.play().catch(() => undefined);
    },
  };
}

function useNotifications(tamvai: TamvaiClient | null) {
  return {
    subscribe: async (opts: { sessionId: string }) => {
      if (!tamvai) return;
      await tamvai.notifications.subscribe(opts);
    },
    unsubscribe: async () => {
      if (!tamvai) return;
      await tamvai.notifications.unsubscribe();
    },
    enqueue: (notifications: Array<{ id: string; title: string; body: string }>) => {
      if (!tamvai || !tamvai.notifications.enqueue) return;
      tamvai.notifications.enqueue(notifications);
    },
  };
}

// -----------------------------------------------------------------------------
// Componente principal IsabellaChat
// -----------------------------------------------------------------------------

export function IsabellaChat({
  isOpen,
  onClose,
  connectionState,
  onConnectionStateChange,
  tamvai,
}: IsabellaChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRitualPlayed, setIsRitualPlayed] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const xrPortal = useXRPortal(tamvai);
  const audio = useSystemAudio();
  const notifications = useNotifications(tamvai);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Bootstrap de sesión TAMVAI + memoria + XR + ritual de bienvenida
  useEffect(() => {
    if (!isOpen || !tamvai) return;

    let cancelled = false;

    const bootstrap = async () => {
      try {
        onConnectionStateChange("connecting");

        await tamvai.security.ensureQuantumSession();

        const session = await tamvai.session.open();
        if (cancelled) return;

        setSessionId(session.id);

        const context = await tamvai.memory.loadContext({ sessionId: session.id });

        await notifications.subscribe({ sessionId: session.id });

        await xrPortal.start({
          mode: "2d",
          sessionId: session.id,
          context,
        });

        if (!isRitualPlayed) {
          await xrPortal.triggerRitual("welcome_portal_v1");
          if (!isMuted) audio.playWelcomeTone();
          setIsRitualPlayed(true);
        }

        onConnectionStateChange("connected");
      } catch (err) {
        console.error("Isabella bootstrap error:", err);
        onConnectionStateChange("degraded");
        toast({
          title: "Conexión en modo seguro",
          description: "Isabella ha activado un modo protegido. Puedes seguir conversando.",
          variant: "default",
        });
      }
    };

    bootstrap();

    return () => {
      cancelled = true;
      if (sessionId && tamvai) {
        tamvai.session.close({ sessionId }).catch(() => undefined);
      }
      notifications.unsubscribe().catch(() => undefined);
      xrPortal.stop().catch(() => undefined);
      onConnectionStateChange("disconnected");
      setSessionId(null);
    };
  }, [
    isOpen,
    tamvai,
    xrPortal,
    notifications,
    audio,
    isMuted,
    sessionId,
    isRitualPlayed,
    onConnectionStateChange,
  ]);

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({ title: "Copiado al portapapeles" });
  };

  const handleImageUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Error",
          description: "Imagen máx 5MB",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Imagen adjuntada",
        description: file.name,
      });
      // Futuro: tamvai.tools.invoke({ toolId: "vision", payload: { file } })
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      toast({ title: "Grabación detenida" });
    } else {
      setIsRecording(true);
      toast({
        title: "Grabando audio...",
        description: "Habla claramente, Isabella te escucha.",
      });
      // Futuro: integración Web Speech/STT → tamvai.tools.invoke("stt", ...)
    }
  };

  const sendMessage = useCallback(
    async (messageText?: string) => {
      const text = (messageText ?? input).trim();
      if (!text || isLoading || !tamvai || !sessionId) return;

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, userMessage]);
      setInput("");
      setShowSuggestions(false);
      setIsLoading(true);

      const assistantId = crypto.randomUUID();

      // placeholder de respuesta
      setMessages(prev => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          timestamp: new Date(),
          isStreaming: true,
        },
      ]);

      try {
        const response = await tamvai.chat.send({
          sessionId,
          message: text,
        });

        await tamvai.memory.saveEvent({
          sessionId,
          type: "chat_message",
          payload: { content: text },
        });

        const raw = response.message as TamvaiChatMessage;
        const assistantContent = (raw.content ?? "").slice(0, MAX_CHARS);

        setMessages(prev =>
          prev.map(m =>
            m.id === assistantId
              ? {
                  ...m,
                  content: assistantContent,
                  isStreaming: false,
                  timestamp: new Date(raw.ts ?? Date.now()),
                }
              : m
          )
        );

        if (response.xrScene) {
          xrPortal.updateScene(response.xrScene).catch(() => undefined);
        }
        if (response.audioUrl && !isMuted) {
          audio.playStream(response.audioUrl);
        }
        if (response.notifications && response.notifications.length > 0) {
          notifications.enqueue(response.notifications);
        }
      } catch (error) {
        console.error("Isabella chat error:", error);
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantId
              ? {
                  ...m,
                  content:
                    error instanceof Error
                      ? error.message
                      : "Error de conexión con Isabella",
                  isStreaming: false,
                }
              : m
          )
        );
        toast({
          title: "Error",
          description:
            error instanceof Error ? error.message : "Error de conexión con Isabella",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [input, isLoading, tamvai, sessionId, xrPortal, audio, notifications, isMuted]
  );

  const handleKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 30, rotateX: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: 30, rotateX: 4 }}
      transition={{ type: "spring", stiffness: 120, damping: 18 }}
      className="fixed bottom-4 right-4 w-[400px] max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-6rem)] rounded-3xl shadow-[0_0_40px_rgba(56,189,248,0.35)] border border-cyan-400/40 flex flex-col overflow-hidden z-50"
      style={{
        background:
          "radial-gradient(circle at 0% 0%, rgba(59,130,246,0.25), transparent 55%), radial-gradient(circle at 100% 100%, rgba(236,72,153,0.18), transparent 55%), rgba(3,7,18,0.86)",
        backdropFilter: "blur(22px)",
      }}
      aria-label="Cápsula de diálogo de ISABELLA VILLASEÑOR AI"
      role="dialog"
      aria-modal="true"
    >
      {/* Halo 4D sutil */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(56,189,248,0.25),transparent_60%),radial-gradient(circle_at_10%_120%,rgba(236,72,153,0.22),transparent_65%)] opacity-70" />

      {/* Header */}
      <div className="relative flex items-center justify-between px-4 py-3 border-b border-white/10 bg-gradient-to-r from-slate-900/80 via-slate-900/30 to-slate-900/80">
        <div className="flex items-center gap-3">
          <motion.div
            className="relative"
            animate={{ rotate: [0, 2, -2, 0], scale: [1, 1.03, 1] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <img
              src={isabellaLogo}
              alt="Isabella AI"
              className="w-10 h-10 rounded-full object-cover border border-cyan-300/60 shadow-[0_0_18px_rgba(56,189,248,0.7)]"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border border-slate-900 bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
          </motion.div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-orbitron font-semibold text-cyan-100 text-sm">
                ISABELLA VILLASEÑOR AI
              </h3>
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            </div>
            <p className="text-[11px] text-cyan-100/70">
              Portal guiado del TAMV • Cápsula de tiempo ancestral‑futurista
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMuted(v => !v)}
            className="hover:bg-slate-800/70 border border-white/10 rounded-full"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-cyan-200" />
            ) : (
              <Volume2 className="w-4 h-4 text-cyan-200" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="hover:bg-rose-900/50 hover:text-rose-200 rounded-full border border-rose-500/40"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="relative flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Parallax sutil de fondo */}
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 0%, rgba(59,130,246,0.25), transparent 55%), radial-gradient(circle at 80% 100%, rgba(236,72,153,0.25), transparent 55%)",
          }}
          animate={{ backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"] }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
        />

        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative text-center py-10"
          >
            <motion.div
              className="w-24 h-24 mx-auto mb-4 rounded-full border border-cyan-200/40 shadow-[0_0_32px_rgba(56,189,248,0.7)] overflow-hidden"
              animate={{ y: [0, -6, 0], boxShadow: [
                "0 0 22px rgba(56,189,248,0.55)",
                "0 0 38px rgba(236,72,153,0.45)",
                "0 0 22px rgba(56,189,248,0.55)",
              ] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <img
                src={isabellaLogo}
                alt="Isabella"
                className="w-full h-full object-cover"
              />
            </motion.div>
            <h4 className="font-orbitron text-base text-cyan-100 mb-2">
              Bienvenido al portal de Isabella
            </h4>
            <p className="text-xs text-cyan-100/70 max-w-xs mx-auto">
              Estás entrando en una cápsula de tiempo donde el metaverso mexicano y la
              memoria ancestral convergen. Pregunta, diseña y decide tu próximo paso
              con guía segura y transparente.
            </p>
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map(message => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.18 }}
              className={`relative flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`relative max-w-[85%] rounded-2xl px-4 py-3 ${
                  message.role === "user"
                    ? "bg-gradient-to-br from-cyan-500/90 via-sky-500/90 to-emerald-400/90 text-slate-950 rounded-br-md shadow-[0_0_24px_rgba(56,189,248,0.7)]"
                    : "bg-slate-900/80 border border-cyan-300/30 rounded-bl-md shadow-[0_0_20px_rgba(15,23,42,0.9)]"
                }`}
                style={{
                  backdropFilter: "blur(18px)",
                }}
              >
                {message.role === "assistant" && (
                  <div className="absolute -top-2 -left-2 w-3 h-3 rounded-full bg-cyan-400/90 shadow-[0_0_14px_rgba(56,189,248,0.9)]" />
                )}
                <p className="text-xs whitespace-pre-wrap break-words text-cyan-50">
                  {message.content}
                  {message.isStreaming && (
                    <motion.span
                      animate={{ opacity: [1, 0.2, 1] }}
                      transition={{ duration: 0.7, repeat: Infinity }}
                      className="inline-block w-2 h-4 bg-cyan-300 ml-1 rounded-sm"
                    />
                  )}
                </p>

                {message.role === "assistant" &&
                  !message.isStreaming &&
                  message.content && (
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/10">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(message.content, message.id)}
                        className="h-6 px-2 text-[10px] text-cyan-100/80 hover:bg-cyan-500/10 rounded-full"
                      >
                        {copiedId === message.id ? (
                          <Check className="w-3 h-3 mr-1 text-emerald-300" />
                        ) : (
                          <Copy className="w-3 h-3 mr-1" />
                        )}
                        Copiar
                      </Button>
                      <span className="text-[10px] text-cyan-200/60">
                        {message.content.length}/{MAX_CHARS}
                      </span>
                    </div>
                  )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Sugerencias iniciales */}
      {showSuggestions && messages.length === 0 && (
        <div className="relative px-4 pb-3">
          <p className="text-[11px] text-cyan-100/70 mb-1.5">
            Puertas rápidas al metaverso:
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion, idx) => (
              <motion.button
                key={idx}
                initial={{ opacity: 0, scale: 0.9, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                onClick={() => void sendMessage(suggestion)}
                className="text-[11px] px-3 py-1.5 rounded-full border border-cyan-400/40 bg-slate-900/70 hover:bg-cyan-500/10 hover:border-cyan-300/80 text-cyan-100/90 shadow-[0_0_12px_rgba(56,189,248,0.4)] transition-all"
              >
                {suggestion}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="relative px-4 py-3 border-t border-white/10 bg-slate-950/80">
        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          <Button
            variant="ghost"
            size="icon"
            onClick={handleImageUpload}
            className="shrink-0 hover:bg-slate-800/70 border border-white/10 rounded-full"
            disabled={isLoading}
          >
            <ImageIcon className="w-4 h-4 text-cyan-200" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleRecording}
            className={`shrink-0 rounded-full border ${
              isRecording
                ? "bg-rose-900/40 text-rose-200 border-rose-500/60"
                : "hover:bg-slate-800/70 border-white/10"
            }`}
            disabled={isLoading}
          >
            {isRecording ? (
              <MicOff className="w-4 h-4" />
            ) : (
              <Mic className="w-4 h-4 text-cyan-200" />
            )}
          </Button>

          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value.slice(0, MAX_CHARS))}
              onKeyDown={handleKeyDown}
              placeholder="Describe lo que quieres explorar en este portal..."
              className="min-h-[44px] max-h-[120px] resize-none pr-16 bg-slate-900/80 border border-cyan-300/30 focus:border-cyan-300/70 text-xs text-cyan-50 rounded-2xl"
              disabled={isLoading}
            />
            <span className="absolute bottom-1.5 right-3 text-[10px] text-cyan-200/70">
              {input.length}/{MAX_CHARS}
            </span>
          </div>

          <Button
            onClick={() => void sendMessage()}
            disabled={!input.trim() || isLoading || !sessionId || !tamvai}
            className="shrink-0 rounded-full bg-gradient-to-br from-cyan-500 via-sky-500 to-emerald-400 hover:opacity-90 shadow-[0_0_22px_rgba(56,189,248,0.8)]"
            size="icon"
          >
            <Send className="w-4 h-4 text-slate-950" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// Trigger flotante, coherente con la cápsula
export function IsabellaChatTrigger({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      className="fixed bottom-4 right-4 w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500 via-sky-500 to-emerald-400 shadow-[0_0_32px_rgba(56,189,248,0.7)] flex items-center justify-center z-40 border border-cyan-200/70"
      whileHover={{ scale: 1.08, rotateZ: -3 }}
      whileTap={{ scale: 0.96, rotateZ: 0 }}
      animate={{
        boxShadow: [
          "0 0 22px rgba(56,189,248,0.6)",
          "0 0 36px rgba(236,72,153,0.5)",
          "0 0 22px rgba(56,189,248,0.6)",
        ],
        y: [0, -4, 0],
      }}
      transition={{
        boxShadow: { duration: 5, repeat: Infinity, ease: "easeInOut" },
        y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
      }}
    >
      <MessageCircle className="w-6 h-6 text-slate-950" />
    </motion.button>
  );
}
