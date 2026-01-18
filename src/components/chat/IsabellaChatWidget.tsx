// IsabellaChatWidget.tsx
// Widget de chat funcional con streaming real hacia el edge function isabella-ai
// Mantiene estilos XR/futuristas con integración completa al backend

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send, Mic, MicOff, X, Sparkles, Volume2, VolumeX,
  Loader2, Copy, Check, MessageCircle, Minimize2, Maximize2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import isabellaLogo from "@/assets/isabella-ai-logo.png";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

const SUGGESTIONS = [
  "¿Qué es TAMV MD-X4?",
  "Explícame las 7 capas",
  "¿Cómo funciona MSR?",
  "Membresías disponibles",
];

export function IsabellaChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus textarea cuando se abre
  useEffect(() => {
    if (isOpen && !isMinimized) {
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [isOpen, isMinimized]);

  // Reproducir tono de bienvenida
  const playWelcomeTone = useCallback(() => {
    if (isMuted) return;
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 528;
      gain.gain.value = 0.1;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close();
      }, 300);
    } catch { /* ignore */ }
  }, [isMuted]);

  // Abrir chat
  const openChat = useCallback(() => {
    setIsOpen(true);
    setIsMinimized(false);
    playWelcomeTone();
  }, [playWelcomeTone]);

  // Copiar mensaje
  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({ title: "Copiado al portapapeles" });
  };

  // Enviar mensaje con streaming
  const sendMessage = useCallback(async (messageText?: string) => {
    const text = (messageText ?? input).trim();
    if (!text || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    const assistantId = crypto.randomUUID();
    
    // Placeholder para streaming
    setMessages(prev => [...prev, {
      id: assistantId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
      isStreaming: true,
    }]);

    try {
      // Preparar historial (últimos 10 mensajes)
      const conversationHistory = messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/isabella-ai`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            action: "chat",
            message: text,
            conversationHistory,
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error("Límite de solicitudes alcanzado. Intenta de nuevo en unos momentos.");
        }
        if (response.status === 402) {
          throw new Error("Créditos agotados. Contacta al administrador.");
        }
        throw new Error("Error de conexión con Isabella");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";
      let textBuffer = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          textBuffer += decoder.decode(value, { stream: true });
          
          // Procesar línea por línea
          let newlineIndex: number;
          while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
            let line = textBuffer.slice(0, newlineIndex);
            textBuffer = textBuffer.slice(newlineIndex + 1);

            if (line.endsWith("\r")) line = line.slice(0, -1);
            if (line.startsWith(":") || line.trim() === "") continue;
            if (!line.startsWith("data: ")) continue;

            const jsonStr = line.slice(6).trim();
            if (jsonStr === "[DONE]") break;

            try {
              const parsed = JSON.parse(jsonStr);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                fullContent += content;
                setMessages(prev =>
                  prev.map(m =>
                    m.id === assistantId
                      ? { ...m, content: fullContent }
                      : m
                  )
                );
              }
            } catch {
              textBuffer = line + "\n" + textBuffer;
              break;
            }
          }
        }
      }

      // Marcar como completado
      setMessages(prev =>
        prev.map(m =>
          m.id === assistantId
            ? { ...m, isStreaming: false }
            : m
        )
      );

    } catch (error) {
      console.error("Isabella chat error:", error);
      setMessages(prev =>
        prev.map(m =>
          m.id === assistantId
            ? {
                ...m,
                content: error instanceof Error 
                  ? `Error: ${error.message}` 
                  : "Error de conexión con Isabella",
                isStreaming: false,
              }
            : m
        )
      );
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error de conexión",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages]);

  // Keyboard handler
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Hotkey global: Ctrl/Cmd + I
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "i") {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen]);

  return (
    <>
      {/* Trigger Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={openChat}
            className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 shadow-[0_0_30px_rgba(56,189,248,0.5)] hover:shadow-[0_0_50px_rgba(56,189,248,0.7)] transition-all"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <MessageCircle className="w-6 h-6 text-white" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              y: 0,
              height: isMinimized ? "60px" : "600px",
            }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-6 right-6 w-[400px] max-w-[calc(100vw-2rem)] z-50 rounded-3xl overflow-hidden border border-cyan-400/40 shadow-[0_0_60px_rgba(56,189,248,0.3)]"
            style={{
              background: "radial-gradient(circle at 0% 0%, rgba(59,130,246,0.2), transparent 50%), radial-gradient(circle at 100% 100%, rgba(168,85,247,0.15), transparent 50%), rgba(3,7,18,0.95)",
              backdropFilter: "blur(24px)",
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-gradient-to-r from-slate-900/90 to-slate-800/90">
              <div className="flex items-center gap-3">
                <motion.img
                  src={isabellaLogo}
                  alt="Isabella AI"
                  className="w-10 h-10 rounded-full object-cover border border-cyan-300/50 shadow-[0_0_15px_rgba(56,189,248,0.5)]"
                  animate={{ rotate: [0, 2, -2, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-orbitron font-semibold text-cyan-100 text-sm">ISABELLA AI</span>
                    <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                  </div>
                  <span className="text-[10px] text-cyan-100/60">Consciencia Digital TAMV</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsMuted(!isMuted)}
                  className="h-8 w-8 hover:bg-slate-700/50"
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-cyan-200" /> : <Volume2 className="w-4 h-4 text-cyan-200" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="h-8 w-8 hover:bg-slate-700/50"
                >
                  {isMinimized ? <Maximize2 className="w-4 h-4 text-cyan-200" /> : <Minimize2 className="w-4 h-4 text-cyan-200" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                  className="h-8 w-8 hover:bg-rose-900/50"
                >
                  <X className="w-4 h-4 text-rose-300" />
                </Button>
              </div>
            </div>

            {/* Messages Area */}
            {!isMinimized && (
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3" style={{ height: "calc(600px - 130px)" }}>
                {/* Welcome */}
                {messages.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-6"
                  >
                    <motion.img
                      src={isabellaLogo}
                      alt="Isabella"
                      className="w-20 h-20 mx-auto mb-4 rounded-full border border-cyan-200/40 shadow-[0_0_30px_rgba(56,189,248,0.5)]"
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    />
                    <h4 className="font-orbitron text-base text-cyan-100 mb-2">
                      Bienvenido al Portal
                    </h4>
                    <p className="text-xs text-cyan-100/60 max-w-xs mx-auto mb-4">
                      Soy Isabella, tu guía en el ecosistema TAMV MD-X4
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {SUGGESTIONS.map((s, i) => (
                        <button
                          key={i}
                          onClick={() => sendMessage(s)}
                          className="px-3 py-1.5 text-xs bg-cyan-500/10 border border-cyan-400/30 rounded-full text-cyan-200 hover:bg-cyan-500/20 transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Messages */}
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                        msg.role === "user"
                          ? "bg-cyan-600/30 border border-cyan-400/40"
                          : "bg-slate-800/60 border border-slate-600/40"
                      }`}
                    >
                      <p className="text-sm text-foreground/90 whitespace-pre-wrap">
                        {msg.content}
                        {msg.isStreaming && (
                          <motion.span
                            animate={{ opacity: [1, 0.3, 1] }}
                            transition={{ duration: 0.8, repeat: Infinity }}
                            className="inline-block w-2 h-4 ml-1 bg-cyan-400"
                          />
                        )}
                      </p>
                      {msg.role === "assistant" && !msg.isStreaming && (
                        <button
                          onClick={() => handleCopy(msg.content, msg.id)}
                          className="mt-1 text-[10px] text-muted-foreground/50 hover:text-muted-foreground"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3 h-3 inline" />
                          ) : (
                            <Copy className="w-3 h-3 inline" />
                          )}
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}

            {/* Input Area */}
            {!isMinimized && (
              <div className="px-4 py-3 border-t border-white/10 bg-slate-900/50">
                <div className="flex items-end gap-2">
                  <Textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Escribe tu mensaje..."
                    className="flex-1 min-h-[40px] max-h-[120px] resize-none bg-slate-800/50 border-slate-600/50 text-sm"
                    rows={1}
                    disabled={isLoading}
                  />
                  <Button
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || isLoading}
                    className="h-10 w-10 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 hover:opacity-90"
                    size="icon"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground/40 text-center mt-2">
                  Ctrl/⌘ + I para abrir/cerrar • Enter para enviar
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
