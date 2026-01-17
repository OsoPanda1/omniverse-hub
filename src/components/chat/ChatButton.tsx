// ChatButton.tsx
// Punto de entrada del “terminal XRAI” de ISABELLA VILLASEÑOR AI dentro del front TAMV.
// Mantiene la estructura original: estado isOpen + AnimatePresence + IsabellaChat/IsabellaChatTrigger,
// pero incorpora contratos listos para TAMVAI (sesión, memoria, herramientas, XR/3D/4D,
// notificaciones, seguridad híbrida quantum-tradicional y estados de conexión).

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";

// -----------------------------------------------------------------------------
// Tipos base y contratos TAMVAI
// -----------------------------------------------------------------------------

// Estado de conexión alto nivel entre UI e Isabella/TAMVAI
export type IsabellaConnectionState =
  | "disconnected"
  | "connecting"
  | "connected"
  | "degraded";

// Request/response mínimos para el chat
export interface TamvaiChatSendRequest {
  sessionId: string;
  message: string;
}

export interface TamvaiChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  ts: number;
}

export interface TamvaiChatSendResponse {
  message: TamvaiChatMessage;
  xrScene?: any; // definición XR concreta en otro módulo
  audioUrl?: string;
  notifications?: Array<{ id: string; title: string; body: string }>;
}

// Contratos de cliente TAMVAI que se espera existan en la implementación real
export interface TamvaiSessionApi {
  open(): Promise<{ id: string }>;
  close(input: { sessionId: string }): Promise<void>;
  getStatus?(): Promise<IsabellaConnectionState>;
}

export interface TamvaiMemoryApi {
  loadContext(input: { sessionId: string }): Promise<any>;
  saveEvent(input: {
    sessionId: string;
    type: string;
    payload: any;
  }): Promise<void>;
}

export interface TamvaiToolsApi {
  invoke(input: { toolId: string; payload: any }): Promise<any>;
}

export interface TamvaiXrApi {
  startScene(input: { mode: "2d" | "3d" | "4d"; sessionId: string; context: any }): Promise<void>;
  updateScene(input: any): Promise<void>;
  triggerRitual(ritualId: string): Promise<void>;
  stop(): Promise<void>;
}

export interface TamvaiNotificationsApi {
  subscribe(input: { sessionId: string }): Promise<void>;
  unsubscribe(): Promise<void>;
  enqueue?(notifications: Array<{ id: string; title: string; body: string }>): void;
}

export interface TamvaiSecurityApi {
  ensureQuantumSession(): Promise<void>;
  getPostQuantumStatus?(): Promise<"secure" | "warning" | "legacy">;
}

export interface TamvaiTelemetryApi {
  track(eventName: string, payload?: Record<string, any>): void;
}

// Cliente TAMVAI completo (interfaz)
export interface TamvaiClient {
  session: TamvaiSessionApi;
  memory: TamvaiMemoryApi;
  tools: TamvaiToolsApi;
  xr: TamvaiXrApi;
  notifications: TamvaiNotificationsApi;
  security: TamvaiSecurityApi;
  telemetry: TamvaiTelemetryApi;
  chat: {
    send(input: TamvaiChatSendRequest): Promise<TamvaiChatSendResponse>;
  };
}

// -----------------------------------------------------------------------------
// Hooks internos muy simples (XR, audio, notificaciones “stub”)
// En tu proyecto real puedes reemplazarlos por implementaciones completas.
// -----------------------------------------------------------------------------

function useXRPortal(tamvai: TamvaiClient | null) {
  return useMemo(
    () => ({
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
    }),
    [tamvai]
  );
}

function useSystemAudio() {
  return {
    playWelcomeTone: () => {
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = 528; // tono suave “sanador”
        osc.connect(ctx.destination);
        osc.start();
        setTimeout(() => {
          osc.stop();
          ctx.close();
        }, 400);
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
  return useMemo(
    () => ({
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
    }),
    [tamvai]
  );
}

// -----------------------------------------------------------------------------
// Componentes de UI mínimos: IsabellaChatTrigger + IsabellaChat
// -----------------------------------------------------------------------------

type IsabellaChatTriggerProps = {
  onClick: () => void;
  "aria-label"?: string;
  connectionState: IsabellaConnectionState;
};

export function IsabellaChatTrigger({
  onClick,
  connectionState,
  ...rest
}: IsabellaChatTriggerProps) {
  const labelByState: Record<IsabellaConnectionState, string> = {
    disconnected: "Desconectada",
    connecting: "Conectando…",
    connected: "Conectada",
    degraded: "Conectada (modo seguro)",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="isabella-trigger-button"
      {...rest}
    >
      <span className="isabella-trigger-orb" data-state={connectionState} />
      <span className="isabella-trigger-text">ISABELLA VILLASEÑOR AI</span>
      <span className="isabella-trigger-status">{labelByState[connectionState]}</span>
    </button>
  );
}

type IsabellaChatProps = {
  isOpen: boolean;
  onClose: () => void;
  connectionState: IsabellaConnectionState;
  onConnectionStateChange: (s: IsabellaConnectionState) => void;
  tamvai: TamvaiClient | null;
} & React.HTMLAttributes<HTMLDivElement>;

export function IsabellaChat({
  isOpen,
  onClose,
  connectionState,
  onConnectionStateChange,
  tamvai,
  ...rest
}: IsabellaChatProps) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRitualPlayed, setIsRitualPlayed] = useState(false);
  const [messages, setMessages] = useState<TamvaiChatMessage[]>([]);
  const [pendingMessage, setPendingMessage] = useState("");

  const xrPortal = useXRPortal(tamvai);
  const audio = useSystemAudio();
  const notifications = useNotifications(tamvai);

  // Bootstrap de sesión + seguridad + memoria + XR + notificaciones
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

        await xrPortal.start({ mode: "2d", sessionId: session.id, context });

        if (!isRitualPlayed) {
          await xrPortal.triggerRitual("welcome_portal_v1");
          audio.playWelcomeTone();
          setIsRitualPlayed(true);
        }

        onConnectionStateChange("connected");
      } catch (err) {
        console.error("Error iniciando IsabellaChat:", err);
        onConnectionStateChange("degraded");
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
    };
  }, [
    isOpen,
    tamvai,
    xrPortal,
    notifications,
    audio,
    sessionId,
    isRitualPlayed,
    onConnectionStateChange,
  ]);

  const handleSend = useCallback(
    async (content: string) => {
      if (!tamvai || !sessionId || !content.trim()) return;

      const userMessage: TamvaiChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content,
        ts: Date.now(),
      };

      setMessages(prev => [...prev, userMessage]);
      setPendingMessage("");

      const response = await tamvai.chat.send({
        sessionId,
        message: content,
      });

      await tamvai.memory.saveEvent({
        sessionId,
        type: "chat_message",
        payload: { content },
      });

      setMessages(prev => [...prev, userMessage, response.message]);

      if (response.xrScene) {
        xrPortal.updateScene(response.xrScene).catch(() => undefined);
      }
      if (response.audioUrl) {
        audio.playStream(response.audioUrl);
      }
      if (response.notifications && response.notifications.length > 0) {
        notifications.enqueue(response.notifications);
      }
    },
    [tamvai, sessionId, xrPortal, audio, notifications]
  );

  const handleKeyDownInput = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend(pendingMessage);
    }
  };

  return (
    <motion.div
      {...rest}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      className="isabella-chat-container"
      aria-label="Ventana de chat de ISABELLA VILLASEÑOR AI"
      role="dialog"
      aria-modal="true"
    >
      <header className="isabella-chat-header">
        <div className="status-dot" data-state={connectionState} />
        <span className="title">ISABELLA VILLASEÑOR AI</span>
        <button onClick={onClose} aria-label="Cerrar chat">
          ×
        </button>
      </header>

      <section className="isabella-chat-messages">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`msg msg-${msg.role}`}
          >
            <div className="msg-content">{msg.content}</div>
          </div>
        ))}
      </section>

      <footer className="isabella-chat-input">
        <textarea
          value={pendingMessage}
          onChange={e => setPendingMessage(e.target.value)}
          onKeyDown={handleKeyDownInput}
          placeholder="Habla con ISABELLA VILLASEÑOR AI…"
          rows={2}
        />
        <button
          type="button"
          onClick={() => void handleSend(pendingMessage)}
          disabled={!pendingMessage.trim()}
        >
          Enviar
        </button>
      </footer>
    </motion.div>
  );
}

// -----------------------------------------------------------------------------
// ChatButton – Componente raíz que conserva la estructura original
// -----------------------------------------------------------------------------

// NOTA: en tu app real, importa aquí el tamvaiClient concreto desde tu capa de infraestructura.
// Por ahora se deja como null y el contrato está definido para integrarlo después.
const tamvaiClient: TamvaiClient | null = null;

const STORAGE_KEY = "isabella-chat-open";

export function ChatButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [connectionState, setConnectionState] =
    useState<IsabellaConnectionState>("disconnected");

  // Restaurar estado previo desde localStorage
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "true") setIsOpen(true);
    } catch {
      // ignore
    }
  }, []);

  const updateOpen = useCallback((value: boolean) => {
    setIsOpen(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, value ? "true" : "false");
    } catch {
      // ignore
    }

    if (tamvaiClient) {
      tamvaiClient.telemetry.track("isabella_chat_toggle", {
        open: value,
        ts: Date.now(),
      });
    }
  }, []);

  // Atajos de teclado: Ctrl/Cmd+I para toggle, ESC para cerrar
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      if (isCmdOrCtrl && e.key.toLowerCase() === "i") {
        e.preventDefault();
        updateOpen(prev => !prev);
      }

      if (e.key === "Escape") {
        updateOpen(false);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [updateOpen]);

  const handleConnectionChange = useCallback((state: IsabellaConnectionState) => {
    setConnectionState(state);
  }, []);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <IsabellaChat
            isOpen={isOpen}
            onClose={() => updateOpen(false)}
            connectionState={connectionState}
            onConnectionStateChange={handleConnectionChange}
            tamvai={tamvaiClient}
          />
        )}
      </AnimatePresence>

      {!isOpen && (
        <IsabellaChatTrigger
          onClick={() => updateOpen(true)}
          aria-label="Abrir chat de ISABELLA VILLASEÑOR AI"
          connectionState={connectionState}
        />
      )}
    </>
  );
}
