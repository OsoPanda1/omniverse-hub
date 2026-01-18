// ContextualToolbar.tsx
// Barra de herramientas retráctil inteligente que se adapta al contexto de la sección actual
// Soporta 3 posiciones: left, right, bottom con contenido dinámico por sección

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronLeft, ChevronRight, ChevronUp, ChevronDown,
  MessageSquare, Music, Video, Image, Sparkles, Settings,
  Bell, Wallet, Users, Globe, Shield, Brain, Layers, Zap,
  Play, Pause, Volume2, VolumeX, Heart, Share2, Bookmark
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Tipos de contexto/sección
export type SectionContext = 
  | "hero" 
  | "features" 
  | "isabella" 
  | "blockchain" 
  | "membership" 
  | "marketplace"
  | "streams"
  | "messages"
  | "dashboard"
  | "default";

interface ToolbarItem {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  action?: () => void;
  active?: boolean;
}

interface ToolbarConfig {
  items: ToolbarItem[];
  title: string;
  accentColor: string;
}

// Configuración por contexto
const toolbarConfigs: Record<SectionContext, ToolbarConfig> = {
  hero: {
    title: "Portal TAMV",
    accentColor: "cyan",
    items: [
      { id: "explore", icon: Globe, label: "Explorar" },
      { id: "about", icon: Sparkles, label: "Acerca de" },
      { id: "ai", icon: Brain, label: "Isabella AI" },
    ],
  },
  features: {
    title: "Características",
    accentColor: "gold",
    items: [
      { id: "layers", icon: Layers, label: "7 Capas" },
      { id: "security", icon: Shield, label: "Seguridad" },
      { id: "quantum", icon: Zap, label: "Quantum" },
    ],
  },
  isabella: {
    title: "Isabella AI",
    accentColor: "purple",
    items: [
      { id: "chat", icon: MessageSquare, label: "Chat" },
      { id: "voice", icon: Volume2, label: "Voz" },
      { id: "settings", icon: Settings, label: "Configurar" },
    ],
  },
  blockchain: {
    title: "MSR Blockchain",
    accentColor: "emerald",
    items: [
      { id: "wallet", icon: Wallet, label: "Wallet" },
      { id: "transactions", icon: Layers, label: "Transacciones" },
      { id: "audit", icon: Shield, label: "Auditoría" },
    ],
  },
  membership: {
    title: "Membresías",
    accentColor: "gold",
    items: [
      { id: "plans", icon: Sparkles, label: "Planes" },
      { id: "benefits", icon: Heart, label: "Beneficios" },
      { id: "upgrade", icon: Zap, label: "Upgrade" },
    ],
  },
  marketplace: {
    title: "Marketplace",
    accentColor: "rose",
    items: [
      { id: "browse", icon: Globe, label: "Explorar" },
      { id: "favorites", icon: Heart, label: "Favoritos" },
      { id: "cart", icon: Bookmark, label: "Guardados" },
    ],
  },
  streams: {
    title: "Streams XR",
    accentColor: "cyan",
    items: [
      { id: "live", icon: Video, label: "En vivo" },
      { id: "music", icon: Music, label: "Música" },
      { id: "share", icon: Share2, label: "Compartir" },
    ],
  },
  messages: {
    title: "Mensajes",
    accentColor: "blue",
    items: [
      { id: "chats", icon: MessageSquare, label: "Chats" },
      { id: "groups", icon: Users, label: "Grupos" },
      { id: "notifications", icon: Bell, label: "Alertas" },
    ],
  },
  dashboard: {
    title: "Dashboard",
    accentColor: "emerald",
    items: [
      { id: "metrics", icon: Layers, label: "Métricas" },
      { id: "settings", icon: Settings, label: "Ajustes" },
      { id: "security", icon: Shield, label: "Seguridad" },
    ],
  },
  default: {
    title: "TAMV Tools",
    accentColor: "cyan",
    items: [
      { id: "home", icon: Globe, label: "Inicio" },
      { id: "ai", icon: Brain, label: "Isabella" },
      { id: "help", icon: MessageSquare, label: "Ayuda" },
    ],
  },
};

interface ContextualToolbarProps {
  position: "left" | "right" | "bottom";
  currentSection?: SectionContext;
  onItemClick?: (itemId: string) => void;
  className?: string;
}

export function ContextualToolbar({ 
  position, 
  currentSection = "default",
  onItemClick,
  className 
}: ContextualToolbarProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const config = toolbarConfigs[currentSection] || toolbarConfigs.default;

  const handleItemClick = useCallback((itemId: string) => {
    onItemClick?.(itemId);
  }, [onItemClick]);

  // Auto-collapse después de inactividad
  useEffect(() => {
    if (isExpanded && !isHovered) {
      const timer = setTimeout(() => setIsExpanded(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isExpanded, isHovered]);

  const getPositionClasses = () => {
    switch (position) {
      case "left":
        return "fixed left-0 top-1/2 -translate-y-1/2 z-40";
      case "right":
        return "fixed right-0 top-1/2 -translate-y-1/2 z-40";
      case "bottom":
        return "fixed bottom-20 left-1/2 -translate-x-1/2 z-40";
    }
  };

  const getExpandDirection = () => {
    switch (position) {
      case "left": return { x: isExpanded ? 0 : -200 };
      case "right": return { x: isExpanded ? 0 : 200 };
      case "bottom": return { y: isExpanded ? 0 : 100 };
    }
  };

  const getToggleIcon = () => {
    if (position === "left") return isExpanded ? ChevronLeft : ChevronRight;
    if (position === "right") return isExpanded ? ChevronRight : ChevronLeft;
    return isExpanded ? ChevronDown : ChevronUp;
  };

  const ToggleIcon = getToggleIcon();

  const accentClasses: Record<string, string> = {
    cyan: "from-cyan-500/20 to-cyan-400/10 border-cyan-400/40 shadow-cyan-500/20",
    gold: "from-amber-500/20 to-yellow-400/10 border-amber-400/40 shadow-amber-500/20",
    purple: "from-purple-500/20 to-violet-400/10 border-purple-400/40 shadow-purple-500/20",
    emerald: "from-emerald-500/20 to-green-400/10 border-emerald-400/40 shadow-emerald-500/20",
    rose: "from-rose-500/20 to-pink-400/10 border-rose-400/40 shadow-rose-500/20",
    blue: "from-blue-500/20 to-sky-400/10 border-blue-400/40 shadow-blue-500/20",
  };

  const isVertical = position === "left" || position === "right";

  return (
    <div className={cn(getPositionClasses(), className)}>
      {/* Toggle button */}
      <motion.button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          "p-2 rounded-full bg-background/80 backdrop-blur-xl border shadow-lg",
          accentClasses[config.accentColor] || accentClasses.cyan,
          position === "left" && "absolute -right-4 top-1/2 -translate-y-1/2",
          position === "right" && "absolute -left-4 top-1/2 -translate-y-1/2",
          position === "bottom" && "absolute -top-4 left-1/2 -translate-x-1/2"
        )}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <ToggleIcon className="w-4 h-4 text-foreground/80" />
      </motion.button>

      {/* Toolbar panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={getExpandDirection()}
            animate={{ x: 0, y: 0 }}
            exit={getExpandDirection()}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={cn(
              "bg-gradient-to-br backdrop-blur-2xl border rounded-2xl shadow-2xl p-3",
              accentClasses[config.accentColor] || accentClasses.cyan,
              isVertical ? "w-16" : "h-16"
            )}
          >
            {/* Title */}
            <div className={cn(
              "text-[10px] font-orbitron text-foreground/60 uppercase tracking-wider mb-2 text-center",
              !isVertical && "hidden"
            )}>
              {config.title}
            </div>

            {/* Items */}
            <div className={cn(
              "flex gap-1",
              isVertical ? "flex-col" : "flex-row items-center"
            )}>
              {config.items.map((item) => (
                <motion.button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={cn(
                    "group flex items-center justify-center p-2.5 rounded-xl transition-all",
                    "hover:bg-foreground/10 hover:shadow-lg",
                    item.active && "bg-foreground/15"
                  )}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title={item.label}
                >
                  <item.icon className="w-5 h-5 text-foreground/70 group-hover:text-foreground transition-colors" />
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Hook para detectar la sección actual basándose en el scroll
export function useCurrentSection(): SectionContext {
  const [section, setSection] = useState<SectionContext>("hero");

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      
      // Detectar sección basándose en la posición del scroll
      const sections: { id: SectionContext; threshold: number }[] = [
        { id: "hero", threshold: 0 },
        { id: "features", threshold: windowHeight * 0.8 },
        { id: "isabella", threshold: windowHeight * 1.6 },
        { id: "blockchain", threshold: windowHeight * 2.4 },
        { id: "membership", threshold: windowHeight * 3.2 },
      ];

      for (let i = sections.length - 1; i >= 0; i--) {
        if (scrollY >= sections[i].threshold) {
          setSection(sections[i].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return section;
}

// Contenedor de las 3 barras
export function ToolbarContainer() {
  const currentSection = useCurrentSection();

  const handleToolbarClick = useCallback((itemId: string) => {
    console.log("Toolbar item clicked:", itemId);
    // Aquí se pueden agregar acciones específicas por item
  }, []);

  return (
    <>
      <ContextualToolbar 
        position="left" 
        currentSection={currentSection}
        onItemClick={handleToolbarClick}
      />
      <ContextualToolbar 
        position="right" 
        currentSection={currentSection}
        onItemClick={handleToolbarClick}
      />
      <ContextualToolbar 
        position="bottom" 
        currentSection={currentSection}
        onItemClick={handleToolbarClick}
      />
    </>
  );
}
