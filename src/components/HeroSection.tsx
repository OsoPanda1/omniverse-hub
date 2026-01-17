import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Shield, Zap, Globe, Sparkles } from "lucide-react";
import heroBackground from "@/assets/hero-background.jpg";
import anubisHero from "@/assets/anubis-hero.png";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black">
      {/* Capa base: textura cósmica + nebula inspirada en ambient sci‑fi */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-70"
        style={{ backgroundImage: `url(${heroBackground})` }}
      />
      <div className="pointer-events-none absolute inset-0">
        {/* Nebulosas y degradados cuánticos */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              radial-gradient(circle at 5% 0%, rgba(59,130,246,0.25), transparent 55%),
              radial-gradient(circle at 95% 100%, rgba(236,72,153,0.25), transparent 55%),
              radial-gradient(circle at 50% 50%, rgba(15,23,42,1), rgba(0,0,0,1))
            `,
          }}
        />
        <motion.div
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(148,163,184,0.35) 0, transparent 55%)",
          }}
          animate={{ backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"] }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 120%, rgba(56,189,248,0.55) 0, transparent 60%)",
          }}
          animate={{ opacity: [0.25, 0.7, 0.25] }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Partículas ascendentes tipo polvo estelar */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 40 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute w-1 h-1 rounded-full bg-cyan-300/70"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -120, 0],
              opacity: [0, 1, 0],
              scale: [0.3, 1, 0.3],
            }}
            transition={{
              duration: 6 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 4,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Columna izquierda: narrativa */}
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="text-center lg:text-left"
          >
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-6"
            >
              <Badge variant="celestial" className="text-sm px-4 py-1.5">
                <Sparkles className="w-3 h-3 mr-2" />
                Web 4.0 • Portal Quantum • 7 Capas Federadas
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-orbitron text-4xl md:text-5xl lg:text-7xl font-bold mb-6 leading-tight"
            >
              <span className="text-gradient-gold glow-text-gold">TAMV</span>
              <br />
              <span className="text-foreground">MD-X4</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="font-rajdhani text-xl md:text-2xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0"
            >
              El metaverso soberano de México, diseñado como{" "}
              <span className="text-gradient-cyan">portal de teletransportación cuántica</span>{" "}
              donde Anubis, Isabella AI y la blockchain MSR te guían hacia un nuevo mañana.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap justify-center lg:justify-start gap-6 mb-10"
            >
              {[
                { icon: Shield, label: "MSR Antifraude" },
                { icon: Zap, label: "XR Nativo" },
                { icon: Globe, label: "Metaverso 4D" },
              ].map((feature, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 text-muted-foreground"
                >
                  <feature.icon className="w-5 h-5 text-secondary" />
                  <span className="font-rajdhani font-medium">{feature.label}</span>
                </div>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap justify-center lg:justify-start gap-4"
            >
              <Button variant="hero" size="xl">
                Ingresar al portal
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button variant="heroOutline" size="xl">
                Ver blueprint y rituales
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-border/30"
            >
              {[
                { value: "7", label: "Capas Blockchain" },
                { value: "∞", label: "Ritos XR/4D" },
                { value: "1", label: "Consciencia Unificada" },
              ].map((stat, idx) => (
                <div key={idx} className="text-center lg:text-left">
                  <div className="font-orbitron text-3xl md:text-4xl font-bold text-gradient-gold">
                    {stat.value}
                  </div>
                  <div className="font-rajdhani text-sm text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Columna derecha: portal cuantico cinematográfico */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85, x: 60 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1.1, delay: 0.3 }}
            className="relative hidden lg:flex items-center justify-center min-h-[600px]"
            style={{ perspective: "1400px" }}
          >
            {/* Halo y anillos exteriores tipo gateway */}
            <motion.div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <motion.div
                className="absolute w-[520px] h-[520px] rounded-full border border-cyan-300/50"
                style={{
                  boxShadow:
                    "0 0 50px rgba(56,189,248,0.7), 0 0 110px rgba(129,140,248,0.45)",
                }}
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
              />
              <motion.div
                className="absolute w-[460px] h-[460px] rounded-full border border-purple-400/40"
                animate={{
                  scale: [1, 1.05, 1],
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                className="absolute w-[380px] h-[380px] rounded-full border border-emerald-300/40"
                animate={{
                  scale: [1.04, 0.98, 1.04],
                  opacity: [0.4, 0.9, 0.4],
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.div>

            {/* Columna de luz vertical (teletransportación) */}
            <motion.div
              className="absolute left-1/2 top-[-15%] w-[32%] h-[140%] -translate-x-1/2 bg-gradient-to-b from-cyan-300/50 via-sky-300/10 to-transparent rounded-full blur-3xl"
              animate={{
                opacity: [0.3, 0.85, 0.3],
                scaleY: [1.05, 1, 1.05],
              }}
              transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Plano central del portal con efecto 3D suave */}
            <motion.div
              className="relative z-10 w-[320px] h-[420px] rounded-[2.5rem] overflow-hidden border border-cyan-200/40 bg-gradient-to-br from-slate-950/95 via-slate-900/80 to-slate-950/95 shadow-[0_0_72px_rgba(15,23,42,0.9)]"
              style={{ transformStyle: "preserve-3d" }}
              animate={{
                rotateX: [-10, -4, -10],
                rotateY: [12, 4, 12],
              }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            >
              {/* Bruma interna dinamica */}
              <motion.div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 20% 0%, rgba(56,189,248,0.35), transparent 55%), radial-gradient(circle at 80% 100%, rgba(236,72,153,0.35), transparent 55%)",
                }}
                animate={{ opacity: [0.45, 0.9, 0.45] }}
                transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Figura de Anubis dentro del portal */}
              <motion.img
                src={anubisHero}
                alt="Anubis - Guardián Quantum TAMV"
                className="relative w-full h-full object-contain mix-blend-screen"
                initial={{ y: 18, opacity: 0.85 }}
                animate={{
                  y: [18, 6, 18],
                  opacity: [0.9, 1, 0.9],
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                style={{ transform: "translateZ(60px)" }}
              />

              {/* Inscripciones digitales */}
              <motion.div
                className="absolute bottom-3 inset-x-4 flex items-center justify-between text-[10px] text-cyan-100/70 font-mono"
                animate={{ opacity: [0.5, 0.9, 0.5] }}
                transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
              >
                <span>ANUBIS·SNTL • QUANTUM GATE</span>
                <span>MSR • QPODS • 7LAYERS</span>
              </motion.div>
            </motion.div>

            {/* Columnas de partículas ascendentes en la base del portal */}
            <motion.div
              className="absolute inset-x-[20%] bottom-0 h-28"
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            >
              {Array.from({ length: 14 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="absolute bottom-0 w-[2px] h-8 bg-gradient-to-t from-cyan-400/70 to-transparent rounded-full"
                  style={{ left: `${10 + i * (80 / 13)}%` }}
                  animate={{
                    y: [0, -40, 0],
                    opacity: [0, 1, 0],
                    scaleY: [0.7, 1.1, 0.7],
                  }}
                  transition={{
                    duration: 3 + (i % 4),
                    repeat: Infinity,
                    delay: i * 0.25,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </motion.div>

            {/* Tarjetas flotantes: seguridad y IA */}
            <motion.div
              initial={{ opacity: 0, x: -60, y: -30 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ delay: 1 }}
              className="absolute top-8 left-0 glass rounded-xl p-3 shadow-2xl border border-primary/30 z-20 bg-slate-950/80 backdrop-blur-xl"
              style={{ transform: "translateZ(120px)" }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-orbitron text-sm font-semibold text-foreground">
                    Identidad Federada
                  </div>
                  <div className="text-xs text-muted-foreground">
                    MSR • mTLS • Zero‑Trust
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 60, y: 20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ delay: 1.2 }}
              className="absolute bottom-16 right-0 glass rounded-xl p-3 shadow-2xl border border-secondary/30 z-20 bg-slate-950/80 backdrop-blur-xl"
              style={{ transform: "translateZ(120px)" }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary/30 to-secondary/10 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <div className="font-orbitron text-sm font-semibold text-foreground">
                    Isabella AI
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Consciencia holográfica
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Indicador de scroll tipo cápsula */}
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
    </section>
  );
}
