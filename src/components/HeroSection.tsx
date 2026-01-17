// HeroSection.tsx
// HERO XR / QUANTUM PORTAL – TAMV MD-X4
// 7 capas visuales, portal cuántico, Anubis centinela, MSR y metaverso mexicano.
// Requiere: framer-motion, Tailwind (o clases equivalentes), Button, Badge, assets.

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Sparkles,
  Shield,
  Globe,
  Brain,
  Layers,
  Infinity as InfinityIcon,
} from "lucide-react";
import heroBackground from "@/assets/hero-background.jpg";
import anubisHero from "@/assets/anubis-hero.png";

export function HeroSection() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Parallax suave para distintas capas
  const nebulaY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const starsY = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const circuitsY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black"
    >
      {/* =============================================================== */}
      {/* CAPA 0 – Textura base / cielo */}
      {/* =============================================================== */}
      <motion.div
        className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-55"
        style={{
          backgroundImage: `url(${heroBackground})`,
          y: nebulaY,
        }}
      />

      {/* =============================================================== */}
      {/* CAPA 1 – Nebulosas cuánticas */}
      {/* =============================================================== */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ y: nebulaY }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              radial-gradient(circle at 5% 0%, rgba(59,130,246,0.26), transparent 55%),
              radial-gradient(circle at 95% 100%, rgba(236,72,153,0.26), transparent 55%),
              radial-gradient(circle at 50% 50%, rgba(15,23,42,1), rgba(0,0,0,1))
            `,
          }}
        />
        <motion.div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(148,163,184,0.4) 0, transparent 55%)",
          }}
          animate={{ backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"] }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 120%, rgba(56,189,248,0.55) 0, transparent 60%)",
          }}
          animate={{ opacity: [0.25, 0.7, 0.25] }}
          transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>

      {/* =============================================================== */}
      {/* CAPA 2 – Estrellas / partículas en parallax */}
      {/* =============================================================== */}
      <motion.div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ y: starsY }}
      >
        {Array.from({ length: 55 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute w-[1.5px] h-[1.5px] rounded-full bg-cyan-300/85"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -160, 0],
              opacity: [0, 1, 0],
              scale: [0.3, 1, 0.3],
            }}
            transition={{
              duration: 8 + Math.random() * 6,
              repeat: Infinity,
              delay: Math.random() * 5,
              ease: "easeInOut",
            }}
          />
        ))}
      </motion.div>

      {/* =============================================================== */}
      {/* CAPA 3 – Circuitos MSR / suelo tecnológico */}
      {/* =============================================================== */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 opacity-45"
        style={{ y: circuitsY }}
      >
        <motion.div
          className="absolute inset-x-8 bottom-0 h-[1px] bg-gradient-to-r from-cyan-500/70 via-emerald-400/50 to-cyan-500/70"
          animate={{ opacity: [0.2, 0.85, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        {Array.from({ length: 11 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-[1px] bg-gradient-to-t from-cyan-500/80 to-transparent"
            style={{
              left: `${10 + i * 8}%`,
              bottom: 0,
              height: `${40 + (i % 3) * 16}px`,
            }}
            animate={{
              opacity: [0.15, 0.7, 0.15],
              y: [0, -14, 0],
            }}
            transition={{
              duration: 9 + (i % 3),
              repeat: Infinity,
              delay: i * 0.4,
              ease: "easeInOut",
            }}
          />
        ))}
      </motion.div>

      {/* =============================================================== */}
      {/* CAPA 4 – Contenido principal (texto + portal) */}
      {/* =============================================================== */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)] gap-12 items-center">
          <LeftColumn />
          <RightPortal />
        </div>
      </div>

      {/* =============================================================== */}
      {/* CAPA 5 – Indicador scroll cápsula */}
      {/* =============================================================== */}
      <ScrollIndicator />

      {/* =============================================================== */}
      {/* CAPA 6 – Cinta inferior 7 capas federadas */}
      {/* =============================================================== */}
      <SevenLayersStrip />
    </section>
  );
}

/* ==========================================================================
   COLUMNA IZQUIERDA – Mantra mínimo + CTA + micro contextos
   ========================================================================== */

function LeftColumn() {
  return (
    <motion.div
      initial={{ opacity: 0, x: -60 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.9, ease: "easeOut" }}
      className="text-center lg:text-left space-y-7"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Badge className="text-[11px] px-4 py-1.5 tracking-[0.2em] uppercase bg-slate-950/80 border border-cyan-400/60 text-cyan-200 flex items-center gap-2 rounded-full backdrop-blur-lg shadow-[0_0_20px_rgba(56,189,248,0.5)]">
          <Sparkles className="w-3 h-3" />
          Metaverso Quantum • México
        </Badge>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="font-orbitron text-4xl md:text-5xl lg:text-7xl font-bold leading-tight"
      >
        <span className="text-gradient-gold glow-text-gold">TAMV</span>
        <br />
        <span className="text-foreground">MD-X4</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="font-rajdhani text-sm md:text-base text-muted-foreground/80 max-w-sm mx-auto lg:mx-0"
      >
        Portal soberano al metaverso mexicano.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex flex-wrap justify-center lg:justify-start gap-4"
      >
        <Button variant="hero" size="xl">
          Entrar al portal
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
        <Button variant="heroOutline" size="xl">
          Ver blueprint
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0 pt-4"
      >
        <MiniPill
          icon={Layers}
          label="7 capas"
          sub="Federadas"
        />
        <MiniPill
          icon={Shield}
          label="MSR"
          sub="Antifraude"
        />
        <MiniPill
          icon={Brain}
          label="Isabella"
          sub="Consciencia XR"
        />
      </motion.div>
    </motion.div>
  );
}

/* ==========================================================================
   COLUMNA DERECHA – Portal cuántico, Anubis XR y MSR
   ========================================================================== */

function RightPortal() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, x: 60 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      transition={{ duration: 1.1, delay: 0.3 }}
      className="relative hidden lg:flex items-center justify-center min-h-[660px]"
      style={{ perspective: "1600px" }}
    >
      {/* Anillos externos del portal */}
      <motion.div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.div
          className="absolute w-[640px] h-[640px] rounded-full border border-cyan-300/45"
          style={{
            boxShadow:
              "0 0 60px rgba(56,189,248,0.7), 0 0 140px rgba(129,140,248,0.45)",
          }}
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute w-[560px] h-[560px] rounded-full border border-purple-400/35"
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute w-[490px] h-[490px] rounded-full border border-emerald-300/35"
          animate={{
            scale: [1.04, 0.98, 1.04],
            opacity: [0.4, 0.9, 0.4],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>

      {/* Columna de luz (teletransportación) */}
      <motion.div
        className="absolute left-1/2 top-[-18%] w-[32%] h-[150%] -translate-x-1/2 bg-gradient-to-b from-cyan-300/50 via-sky-300/10 to-transparent rounded-full blur-3xl"
        animate={{
          opacity: [0.25, 0.85, 0.25],
          scaleY: [1.08, 1, 1.08],
        }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Portal principal (plano XR con 3D) */}
      <motion.div
        className="relative z-10 w-[340px] h-[460px] rounded-[2.75rem] overflow-hidden border border-cyan-200/45 bg-gradient-to-br from-slate-950/95 via-slate-900/80 to-slate-950/95 shadow-[0_0_90px_rgba(15,23,42,1)]"
        style={{ transformStyle: "preserve-3d" }}
        animate={{
          rotateX: [-14, -6, -14],
          rotateY: [18, 6, 18],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      >
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 0%, rgba(56,189,248,0.35), transparent 55%), radial-gradient(circle at 80% 100%, rgba(236,72,153,0.35), transparent 55%)",
          }}
          animate={{ opacity: [0.45, 0.9, 0.45] }}
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        />

        <motion.img
          src={anubisHero}
          alt="Anubis - Guardián Quantum TAMV"
          className="relative w-full h-full object-contain mix-blend-screen"
          initial={{ y: 22, opacity: 0.88 }}
          animate={{
            y: [22, 8, 22],
            opacity: [0.93, 1, 0.93],
          }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          style={{ transform: "translateZ(70px)" }}
        />

        <motion.div
          className="absolute bottom-3 inset-x-4 flex items-center justify-between text-[10px] text-cyan-100/70 font-mono"
          animate={{ opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        >
          <span>ANUBIS·SNTL • QUANTUM GATE</span>
          <span>MSR • QPODS • 7 LAYERS</span>
        </motion.div>
      </motion.div>

      {/* Partículas en la base del portal */}
      <motion.div
        className="absolute inset-x-[18%] bottom-0 h-32"
        animate={{ opacity: [0.35, 0.8, 0.35] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      >
        {Array.from({ length: 18 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute bottom-0 w-[2px] h-10 bg-gradient-to-t from-cyan-400/80 to-transparent rounded-full"
            style={{ left: `${8 + i * (84 / 17)}%` }}
            animate={{
              y: [0, -50, 0],
              opacity: [0, 1, 0],
              scaleY: [0.7, 1.15, 0.7],
            }}
            transition={{
              duration: 3.4 + (i % 4),
              repeat: Infinity,
              delay: i * 0.18,
              ease: "easeInOut",
            }}
          />
        ))}
      </motion.div>

      {/* Tarjetas flotantes MSR y Metaverso 4D */}
      <FloatingCard
        position="left"
        icon={Shield}
        title="MSR Blockchain"
        subtitle="Antifraude • Prueba de valor"
      />
      <FloatingCard
        position="right"
        icon={Globe}
        title="Metaverso 4D"
        subtitle="XR inmersivo • DreamSpaces"
      />

      {/* Cinta XR alrededor del portal */}
      <motion.div
        className="pointer-events-none absolute w-[520px] h-[520px] rounded-full border border-cyan-200/10"
        animate={{ rotateZ: [0, 360] }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      >
        <motion.div
          className="absolute inset-[20%] rounded-full border border-cyan-300/30"
          animate={{
            opacity: [0.2, 0.7, 0.2],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>

      {/* Chispas cercanas al portal */}
      {Array.from({ length: 9 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute w-[3px] h-[3px] rounded-full bg-cyan-300/90"
          style={{
            left: `${40 + Math.random() * 20}%`,
            top: `${35 + Math.random() * 30}%`,
          }}
          animate={{
            y: [0, -16, 0],
            opacity: [0, 1, 0],
            scale: [0.3, 1, 0.3],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: i * 0.4,
            ease: "easeInOut",
          }}
        />
      ))}
    </motion.div>
  );
}

/* ==========================================================================
   MINI COMPONENTES
   ========================================================================== */

type MiniPillProps = {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  label: string;
  sub: string;
};

function MiniPill({ icon: Icon, label, sub }: MiniPillProps) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-cyan-400/35 bg-slate-950/80 backdrop-blur-xl px-3 py-2 shadow-[0_0_20px_rgba(15,23,42,0.9)]">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500/40 to-emerald-400/30 flex items-center justify-center">
          <Icon className="w-3.5 h-3.5 text-cyan-100" />
        </div>
        <span className="font-orbitron text-[11px] text-cyan-100/90">
          {label}
        </span>
      </div>
      <span className="font-rajdhani text-[10px] text-muted-foreground/80 pl-9">
        {sub}
      </span>
    </div>
  );
}

type FloatingCardProps = {
  position: "left" | "right";
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  title: string;
  subtitle: string;
};

function FloatingCard({ position, icon: Icon, title, subtitle }: FloatingCardProps) {
  const baseClasses =
    "glass rounded-xl p-3 shadow-2xl border bg-slate-950/90 backdrop-blur-2xl";
  const posClasses =
    position === "left"
      ? "absolute top-10 left-0 border-primary/35"
      : "absolute bottom-20 right-0 border-secondary/35";

  const initial =
    position === "left"
      ? { opacity: 0, x: -60, y: -30 }
      : { opacity: 0, x: 60, y: 20 };

  return (
    <motion.div
      initial={initial}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ delay: position === "left" ? 1 : 1.2 }}
      className={`${baseClasses} ${posClasses}`}
      style={{ transform: "translateZ(120px)" }}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div>
          <div className="font-orbitron text-sm font-semibold text-foreground">
            {title}
          </div>
          <div className="text-xs text-muted-foreground">{subtitle}</div>
        </div>
      </div>
    </motion.div>
  );
}

/* ==========================================================================
   INDICADOR SCROLL
   ========================================================================== */

function ScrollIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.9 }}
      transition={{ delay: 1.7 }}
      className="absolute bottom-8 left-1/2 -translate-x-1/2"
    >
      <motion.div
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        className="w-7 h-12 rounded-full border-2 border-primary/60 flex justify-center pt-2"
      >
        <div className="w-1.5 h-3 rounded-full bg-primary" />
      </motion.div>
    </motion.div>
  );
}

/* ==========================================================================
   CINTA INFERIOR – 7 CAPAS FEDERADAS
   ========================================================================== */

function SevenLayersStrip() {
  const layers = [
    "Capa 1 • Identidad",
    "Capa 2 • Economía",
    "Capa 3 • Creatividad",
    "Capa 4 • XR / 4D",
    "Capa 5 • Gobernanza",
    "Capa 6 • Memoria",
    "Capa 7 • MSR Core",
  ];

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 pb-2">
      <div className="max-w-5xl mx-auto px-4">
        <motion.div
          className="flex flex-nowrap gap-4 overflow-hidden text-[10px] font-mono text-cyan-200/70 uppercase tracking-[0.25em]"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        >
          {[...layers, ...layers].map((layer, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 whitespace-nowrap"
            >
              <span className="w-1 h-1 rounded-full bg-cyan-400" />
              <span>{layer}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
