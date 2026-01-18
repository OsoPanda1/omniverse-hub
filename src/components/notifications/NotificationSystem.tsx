// NotificationSystem.tsx
// Sistema de notificaciones multisensorial NOTITAMV
// Soporta notificaciones push, toasts, badges y sonidos inmersivos

import { useState, useEffect, useCallback, createContext, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, X, Check, AlertCircle, Info, CheckCircle, Gift,
  MessageSquare, Coins, Shield, Star, Volume2, VolumeX
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

// Tipos de notificación
export type NotificationType = 
  | "info" 
  | "success" 
  | "warning" 
  | "error" 
  | "gift" 
  | "message" 
  | "economy" 
  | "security" 
  | "achievement";

export interface TAMVNotification {
  id: string;
  type: NotificationType;
  title: string;
  content?: string;
  category?: string;
  priority?: "low" | "normal" | "high" | "urgent";
  actionUrl?: string;
  imageUrl?: string;
  isRead: boolean;
  createdAt: Date;
  expiresAt?: Date;
  soundId?: string;
}

interface NotificationContextType {
  notifications: TAMVNotification[];
  unreadCount: number;
  isOpen: boolean;
  isMuted: boolean;
  addNotification: (notification: Omit<TAMVNotification, "id" | "isRead" | "createdAt">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  togglePanel: () => void;
  toggleMute: () => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications debe usarse dentro de NotificationProvider");
  }
  return context;
}

// Sonidos por tipo de notificación
const NOTIFICATION_SOUNDS: Record<NotificationType, { freq: number; duration: number }> = {
  info: { freq: 440, duration: 200 },
  success: { freq: 523, duration: 300 },
  warning: { freq: 349, duration: 400 },
  error: { freq: 293, duration: 500 },
  gift: { freq: 659, duration: 400 },
  message: { freq: 587, duration: 250 },
  economy: { freq: 698, duration: 350 },
  security: { freq: 392, duration: 450 },
  achievement: { freq: 784, duration: 500 },
};

// Iconos por tipo
const TYPE_ICONS: Record<NotificationType, React.ComponentType<{ className?: string }>> = {
  info: Info,
  success: CheckCircle,
  warning: AlertCircle,
  error: AlertCircle,
  gift: Gift,
  message: MessageSquare,
  economy: Coins,
  security: Shield,
  achievement: Star,
};

// Colores por tipo
const TYPE_COLORS: Record<NotificationType, string> = {
  info: "border-blue-400/50 bg-blue-500/10",
  success: "border-emerald-400/50 bg-emerald-500/10",
  warning: "border-amber-400/50 bg-amber-500/10",
  error: "border-rose-400/50 bg-rose-500/10",
  gift: "border-pink-400/50 bg-pink-500/10",
  message: "border-cyan-400/50 bg-cyan-500/10",
  economy: "border-yellow-400/50 bg-yellow-500/10",
  security: "border-purple-400/50 bg-purple-500/10",
  achievement: "border-gold/50 bg-gold/10",
};

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<TAMVNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const { user } = useAuth();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Reproducir sonido
  const playSound = useCallback((type: NotificationType) => {
    if (isMuted) return;
    try {
      const { freq, duration } = NOTIFICATION_SOUNDS[type];
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close();
      }, duration);
    } catch { /* ignore */ }
  }, [isMuted]);

  // Cargar notificaciones del usuario
  useEffect(() => {
    if (!user) return;

    const loadNotifications = async () => {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      if (data) {
        setNotifications(data.map(n => ({
          id: n.id,
          type: (n.type as NotificationType) || "info",
          title: n.title,
          content: n.content,
          category: n.category,
          priority: n.priority as "low" | "normal" | "high" | "urgent",
          actionUrl: n.action_url,
          imageUrl: n.image_url,
          isRead: n.is_read,
          createdAt: new Date(n.created_at),
          expiresAt: n.expires_at ? new Date(n.expires_at) : undefined,
        })));
      }
    };

    loadNotifications();

    // Suscribirse a nuevas notificaciones en tiempo real
    const channel = supabase
      .channel("notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const n = payload.new as any;
          const newNotification: TAMVNotification = {
            id: n.id,
            type: (n.type as NotificationType) || "info",
            title: n.title,
            content: n.content,
            category: n.category,
            priority: n.priority,
            actionUrl: n.action_url,
            imageUrl: n.image_url,
            isRead: false,
            createdAt: new Date(n.created_at),
          };
          setNotifications(prev => [newNotification, ...prev]);
          playSound(newNotification.type);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, playSound]);

  const addNotification = useCallback((notification: Omit<TAMVNotification, "id" | "isRead" | "createdAt">) => {
    const newNotification: TAMVNotification = {
      ...notification,
      id: crypto.randomUUID(),
      isRead: false,
      createdAt: new Date(),
    };
    setNotifications(prev => [newNotification, ...prev]);
    playSound(notification.type);
  }, [playSound]);

  const markAsRead = useCallback(async (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
    );
    if (user) {
      await supabase
        .from("notifications")
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq("id", id);
    }
  }, [user]);

  const markAllAsRead = useCallback(async () => {
    const unreadIds = notifications.filter(n => !n.isRead).map(n => n.id);
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    if (user && unreadIds.length > 0) {
      await supabase.rpc("mark_notifications_read", { p_notification_ids: unreadIds });
    }
  }, [notifications, user]);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const togglePanel = useCallback(() => setIsOpen(prev => !prev), []);
  const toggleMute = useCallback(() => setIsMuted(prev => !prev), []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        isOpen,
        isMuted,
        addNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        clearAll,
        togglePanel,
        toggleMute,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

// Componente del botón de campana
export function NotificationBellButton() {
  const { unreadCount, togglePanel, isOpen } = useNotifications();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={togglePanel}
      className="relative"
    >
      <Bell className={cn("w-5 h-5", isOpen && "text-primary")} />
      <AnimatePresence>
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  );
}

// Panel de notificaciones
export function NotificationPanel() {
  const {
    notifications,
    unreadCount,
    isOpen,
    isMuted,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
    togglePanel,
    toggleMute,
  } = useNotifications();

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      className="fixed top-20 right-4 w-96 max-w-[calc(100vw-2rem)] max-h-[80vh] z-50 rounded-2xl border border-border/50 bg-background/95 backdrop-blur-xl shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/50 bg-muted/30">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary" />
          <span className="font-orbitron font-semibold">Notificaciones</span>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={toggleMute} className="h-8 w-8">
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={togglePanel} className="h-8 w-8">
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Actions */}
      {notifications.length > 0 && (
        <div className="flex items-center justify-between px-4 py-2 border-b border-border/30 text-xs">
          <button onClick={markAllAsRead} className="text-primary hover:underline">
            Marcar todas como leídas
          </button>
          <button onClick={clearAll} className="text-muted-foreground hover:text-foreground">
            Limpiar todo
          </button>
        </div>
      )}

      {/* Notifications List */}
      <div className="overflow-y-auto max-h-[60vh]">
        {notifications.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No tienes notificaciones</p>
          </div>
        ) : (
          <div className="divide-y divide-border/30">
            {notifications.map((notification) => {
              const Icon = TYPE_ICONS[notification.type];
              return (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className={cn(
                    "flex items-start gap-3 px-4 py-3 hover:bg-muted/30 transition-colors cursor-pointer group",
                    !notification.isRead && "bg-primary/5"
                  )}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center border",
                    TYPE_COLORS[notification.type]
                  )}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn(
                        "font-medium text-sm truncate",
                        !notification.isRead && "text-foreground",
                        notification.isRead && "text-muted-foreground"
                      )}>
                        {notification.title}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeNotification(notification.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                      </button>
                    </div>
                    {notification.content && (
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {notification.content}
                      </p>
                    )}
                    <span className="text-[10px] text-muted-foreground/60 mt-1 block">
                      {formatTimeAgo(notification.createdAt)}
                    </span>
                  </div>
                  {!notification.isRead && (
                    <span className="w-2 h-2 bg-primary rounded-full mt-2" />
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Utility para formatear tiempo
function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Ahora";
  if (seconds < 3600) return `Hace ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `Hace ${Math.floor(seconds / 3600)} h`;
  return `Hace ${Math.floor(seconds / 86400)} días`;
}
