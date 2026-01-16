import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Shield, Zap, Globe, Sparkles } from "lucide-react";
import heroBackground from "@/assets/hero-background.jpg";
import anubisHero from "@/assets/anubis-hero.png";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroBackground})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-background/80" />
      </div>

      {/* Animated Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-secondary/60"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center lg:text-left"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-6"
            >
              <Badge variant="celestial" className="text-sm px-4 py-1.5">
                <Sparkles className="w-3 h-3 mr-2" />
                Web 4.0 • 7 Capas Federadas Blockchain
              </Badge>
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-orbitron text-4xl md:text-5xl lg:text-7xl font-bold mb-6 leading-tight"
            >
              <span className="text-gradient-gold glow-text-gold">TAMV</span>
              <br />
              <span className="text-foreground">MD-X4</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="font-rajdhani text-xl md:text-2xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0"
            >
              El ecosistema digital pionero de México. 
              <span className="text-gradient-cyan"> Redefinimos el futuro</span> con tecnología federada, 
              metaverso integrado e Isabella AI.
            </motion.p>

            {/* Features Row */}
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
                <div key={idx} className="flex items-center gap-2 text-muted-foreground">
                  <feature.icon className="w-5 h-5 text-secondary" />
                  <span className="font-rajdhani font-medium">{feature.label}</span>
                </div>
              ))}
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap justify-center lg:justify-start gap-4"
            >
              <Button variant="hero" size="xl">
                Explorar Ecosistema
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button variant="heroOutline" size="xl">
                Documentación
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-border/30"
            >
              {[
                { value: "7", label: "Capas Blockchain" },
                { value: "∞", label: "Posibilidades XR" },
                { value: "1", label: "Visión Unificada" },
              ].map((stat, idx) => (
                <div key={idx} className="text-center lg:text-left">
                  <div className="font-orbitron text-3xl md:text-4xl font-bold text-gradient-gold">{stat.value}</div>
                  <div className="font-rajdhani text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Content - Anubis Character with 3D Effects */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="relative hidden lg:flex items-center justify-center min-h-[600px]"
            style={{ perspective: "1000px" }}
          >
            {/* Multi-layer Glow Effects for 3D depth */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {/* Outer glow */}
              <div className="absolute w-[500px] h-[500px] rounded-full bg-gradient-radial from-secondary/30 via-secondary/10 to-transparent blur-3xl animate-pulse" />
              {/* Middle glow */}
              <div className="absolute w-80 h-80 rounded-full bg-gradient-radial from-primary/40 via-primary/15 to-transparent blur-2xl" style={{ animationDelay: "0.5s" }} />
              {/* Inner glow */}
              <div className="absolute w-60 h-60 rounded-full bg-gradient-radial from-secondary/50 via-transparent to-transparent blur-xl animate-pulse" style={{ animationDelay: "1s" }} />
            </div>

            {/* 3D Rotating Ring Effect */}
            <motion.div
              className="absolute w-[450px] h-[450px] rounded-full border border-primary/20"
              animate={{ rotateY: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              style={{ transformStyle: "preserve-3d" }}
            />
            
            {/* Character Container with 3D Transform */}
            <motion.div
              className="relative z-10"
              animate={{ 
                y: [0, -15, 0],
                rotateY: [-2, 2, -2],
              }}
              transition={{ 
                duration: 6, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Shadow layer for 3D effect */}
              <div 
                className="absolute inset-0 translate-y-4 scale-95 opacity-30 blur-md"
                style={{ transform: "translateZ(-50px)" }}
              >
                <img
                  src={anubisHero}
                  alt=""
                  className="w-full max-w-md mx-auto"
                  aria-hidden="true"
                />
              </div>
              
              {/* Main Character Image */}
              <img
                src={anubisHero}
                alt="Anubis - TAMV Guardian"
                className="relative w-full max-w-md mx-auto drop-shadow-[0_0_60px_rgba(59,229,213,0.4)]"
                style={{ 
                  filter: "drop-shadow(0 25px 50px rgba(0,0,0,0.5)) drop-shadow(0 0 30px rgba(212,175,55,0.3))",
                  transform: "translateZ(50px)"
                }}
              />
              
              {/* Glowing outline effect */}
              <div className="absolute inset-0 bg-gradient-to-t from-secondary/20 via-transparent to-primary/10 pointer-events-none rounded-full blur-2xl" />
            </motion.div>

            {/* Floating Cards - Repositioned to not overlap content */}
            <motion.div
              initial={{ opacity: 0, x: -50, y: -20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ delay: 1 }}
              className="absolute top-8 left-0 glass rounded-xl p-3 shadow-2xl border border-primary/30 z-20"
              style={{ transform: "translateZ(100px)" }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center glow-gold">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-orbitron text-sm font-semibold text-foreground">Identidad Federada</div>
                  <div className="text-xs text-muted-foreground">OIDC • ABAC • mTLS</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50, y: 20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ delay: 1.2 }}
              className="absolute bottom-16 right-0 glass rounded-xl p-3 shadow-2xl border border-secondary/30 z-20"
              style={{ transform: "translateZ(100px)" }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary/30 to-secondary/10 flex items-center justify-center glow-cyan">
                  <Zap className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <div className="font-orbitron text-sm font-semibold text-foreground">Isabella AI</div>
                  <div className="text-xs text-muted-foreground">Consciencia Digital</div>
                </div>
              </div>
            </motion.div>

            {/* Additional floating particle effects */}
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={`particle-${i}`}
                className="absolute w-2 h-2 rounded-full bg-primary/60"
                style={{
                  left: `${20 + Math.random() * 60}%`,
                  top: `${20 + Math.random() * 60}%`,
                }}
                animate={{
                  y: [0, -30, 0],
                  x: [0, Math.random() * 20 - 10, 0],
                  opacity: [0.3, 1, 0.3],
                  scale: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  delay: i * 0.5,
                }}
              />
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-6 h-10 rounded-full border-2 border-primary/50 flex justify-center pt-2"
        >
          <div className="w-1.5 h-3 rounded-full bg-primary" />
        </motion.div>
      </motion.div>
    </section>
  );
}
