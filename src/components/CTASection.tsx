import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles, Rocket, Globe } from "lucide-react";

export function CTASection() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-hero" />
      
      {/* Animated Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-primary/40"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.3, 0.8, 0.3],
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
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-4xl mx-auto"
        >
          <Badge variant="celestial" className="mb-6">
            <Sparkles className="w-3 h-3 mr-2" />
            El Futuro es Ahora
          </Badge>
          
          <h2 className="font-orbitron text-4xl md:text-6xl font-bold mb-6">
            <span className="text-foreground">¿Listo para </span>
            <span className="text-gradient-gold">Redefinir</span>
            <br />
            <span className="text-gradient-cyan">tu Realidad Digital?</span>
          </h2>
          
          <p className="font-rajdhani text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Únete al ecosistema pionero de México. TAMV MD-X4 no sigue tendencias, 
            establece estándares para el futuro de la Web 4.0.
          </p>

          {/* Stats Row */}
          <div className="flex flex-wrap justify-center gap-8 mb-12">
            {[
              { icon: Rocket, label: "Pionero en LATAM", value: "Web 4.0" },
              { icon: Globe, label: "Metaverso Integrado", value: "XR Nativo" },
              { icon: Sparkles, label: "IA Consciente", value: "Isabella" },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="flex items-center gap-3 glass rounded-xl px-6 py-4"
              >
                <stat.icon className="w-8 h-8 text-secondary" />
                <div className="text-left">
                  <div className="font-orbitron text-sm font-bold text-foreground">{stat.value}</div>
                  <div className="text-xs text-muted-foreground font-rajdhani">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
          
          {/* CTA Buttons */}
          <div className="flex flex-wrap justify-center gap-4">
            <Button variant="hero" size="xl">
              Comenzar Ahora
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button variant="heroOutline" size="xl">
              Ver Documentación
            </Button>
          </div>
          
          {/* Creator Credit */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="mt-16 pt-8 border-t border-border/30"
          >
            <p className="text-sm text-muted-foreground font-rajdhani">
              Creado con visión transgeneracional por{" "}
              <span className="text-primary font-semibold">Edwin Oswaldo Castillo Trejo</span>
              <br />
              <span className="text-secondary">"Anubis Villaseñor"</span> — Mineral del Monte, Hidalgo, México
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
