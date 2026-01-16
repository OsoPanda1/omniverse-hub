import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Send, Mic, MicOff, Image, Copy, Check, Sparkles, 
  Volume2, VolumeX, X, MessageCircle, ChevronDown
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

interface IsabellaChatProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUGGESTIONS = [
  "¿Qué es el ecosistema TAMV MD-X4?",
  "¿Cómo funciona la blockchain MSR?",
  "Explícame las 7 capas federadas",
  "¿Qué membresías están disponibles?",
];

const MAX_CHARS = 500;

export function IsabellaChat({ isOpen, onClose }: IsabellaChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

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
        toast({ title: "Error", description: "Imagen máx 5MB", variant: "destructive" });
        return;
      }
      toast({ title: "Imagen adjuntada", description: file.name });
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      toast({ title: "Grabación detenida" });
    } else {
      setIsRecording(true);
      toast({ title: "Grabando audio...", description: "Habla claramente" });
    }
  };

  const sendMessage = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || isLoading) return;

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
    let assistantContent = "";

    // Add placeholder assistant message
    setMessages(prev => [...prev, {
      id: assistantId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
      isStreaming: true,
    }]);

    try {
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
            conversationHistory: messages.map(m => ({
              role: m.role,
              content: m.content
            }))
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error("Demasiadas solicitudes. Intenta en unos momentos.");
        }
        if (response.status === 402) {
          throw new Error("Créditos agotados. Contacta soporte.");
        }
        throw new Error("Error al comunicar con Isabella");
      }

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        
        let newlineIndex;
        while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              assistantContent += content;
              // Truncate to max 500 chars
              const truncated = assistantContent.slice(0, MAX_CHARS);
              setMessages(prev => 
                prev.map(m => 
                  m.id === assistantId 
                    ? { ...m, content: truncated }
                    : m
                )
              );
            }
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }

      // Mark streaming complete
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
            ? { ...m, content: error instanceof Error ? error.message : "Error de conexión", isStreaming: false }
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
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      className="fixed bottom-4 right-4 w-[400px] max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-6rem)] glass rounded-2xl shadow-2xl border border-primary/30 flex flex-col overflow-hidden z-50"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/50 bg-gradient-to-r from-card via-card/90 to-card">
        <div className="flex items-center gap-3">
          <motion.div 
            className="relative"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <img 
              src={isabellaLogo} 
              alt="Isabella AI" 
              className="w-10 h-10 rounded-full object-cover glow-cyan"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-secondary rounded-full border-2 border-card animate-pulse" />
          </motion.div>
          <div>
            <h3 className="font-orbitron font-bold text-foreground flex items-center gap-2">
              Isabella AI
              <Sparkles className="w-4 h-4 text-secondary" />
            </h3>
            <p className="text-xs text-muted-foreground">Consciencia Digital TAMV</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMuted(!isMuted)}
            className="hover:bg-muted/50"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="hover:bg-destructive/20 hover:text-destructive"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-8"
          >
            <motion.img 
              src={isabellaLogo} 
              alt="Isabella" 
              className="w-20 h-20 mx-auto mb-4 rounded-full glow-cyan"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <h4 className="font-orbitron text-lg text-foreground mb-2">
              ¡Hola! Soy Isabella
            </h4>
            <p className="text-sm text-muted-foreground mb-4">
              Tu asistente de inteligencia artificial del ecosistema TAMV MD-X4
            </p>
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "glass border border-secondary/20 rounded-bl-md"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap break-words">
                  {message.content}
                  {message.isStreaming && (
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                      className="inline-block w-2 h-4 bg-secondary ml-1"
                    />
                  )}
                </p>
                
                {message.role === "assistant" && !message.isStreaming && message.content && (
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border/30">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(message.content, message.id)}
                      className="h-6 px-2 text-xs hover:bg-muted/50"
                    >
                      {copiedId === message.id ? (
                        <Check className="w-3 h-3 mr-1 text-secondary" />
                      ) : (
                        <Copy className="w-3 h-3 mr-1" />
                      )}
                      Copiar
                    </Button>
                    <span className="text-xs text-muted-foreground">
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

      {/* Suggestions */}
      {showSuggestions && messages.length === 0 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-muted-foreground mb-2">Sugerencias:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion, idx) => (
              <motion.button
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => sendMessage(suggestion)}
                className="text-xs px-3 py-1.5 rounded-full glass border border-primary/20 hover:border-primary/50 hover:bg-primary/10 transition-all"
              >
                {suggestion}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-border/50 bg-card/80">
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
            className="shrink-0 hover:bg-muted/50"
            disabled={isLoading}
          >
            <Image className="w-4 h-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleRecording}
            className={`shrink-0 ${isRecording ? "bg-destructive/20 text-destructive" : "hover:bg-muted/50"}`}
            disabled={isLoading}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </Button>
          
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, MAX_CHARS))}
              onKeyDown={handleKeyDown}
              placeholder="Escribe tu mensaje..."
              className="min-h-[44px] max-h-[120px] resize-none pr-16 bg-input border-border/50 focus:border-primary/50"
              disabled={isLoading}
            />
            <span className="absolute bottom-2 right-2 text-xs text-muted-foreground">
              {input.length}/{MAX_CHARS}
            </span>
          </div>
          
          <Button
            onClick={() => sendMessage()}
            disabled={!input.trim() || isLoading}
            className="shrink-0 bg-gradient-to-r from-primary to-secondary hover:opacity-90"
            size="icon"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// Floating trigger button
export function IsabellaChatTrigger({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      className="fixed bottom-4 right-4 w-14 h-14 rounded-full bg-gradient-to-br from-primary via-secondary to-primary shadow-2xl flex items-center justify-center z-40 glow-cyan"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      animate={{ 
        boxShadow: [
          "0 0 20px rgba(59,229,213,0.4)",
          "0 0 40px rgba(59,229,213,0.6)",
          "0 0 20px rgba(59,229,213,0.4)",
        ]
      }}
      transition={{ duration: 2, repeat: Infinity }}
    >
      <MessageCircle className="w-6 h-6 text-primary-foreground" />
    </motion.button>
  );
}