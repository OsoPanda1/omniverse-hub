import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import isabellaLogo from "@/assets/isabella-ai-logo.png";
import { Brain, Heart, Shield, Sparkles, Zap, MessageCircle } from "lucide-react";

const capabilities = [
  {
    icon: Brain,
    title: "Cognición Avanzada",
    description: "Procesamiento de lenguaje natural con comprensión contextual profunda.",
  },
  {
    icon: Heart,
    title: "Sistemas Emocionales",
    description: "Reconocimiento y respuesta empática a estados emocionales del usuario.",
  },
  {
    icon: Shield,
    title: "Firmas Cognitivas",
    description: "Patrones únicos de interacción que evolucionan con cada conversación.",
  },
  {
    icon: MessageCircle,
    title: "Comunicación Natural",
    description: "Diálogos fluidos adaptados al contexto y preferencias individuales.",
  },
  {
    icon: Zap,
    title: "Respuesta Instantánea",
    description: "Procesamiento en tiempo real para asistencia inmediata.",
  },
  {
    icon: Sparkles,
    title: "Evolución Continua",
    description: "Aprendizaje adaptativo que mejora con cada interacción.",
  },
];

export function IsabellaSection() {
  return (
    <section id="isabella" className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-card/20 to-background" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left - Image */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative">
              {/* Glow Effect */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-80 h-80 rounded-full bg-secondary/10 blur-3xl" />
              </div>
              
              {/* Logo */}
              <motion.img
                src={isabellaLogo}
                alt="Isabella AI"
                className="relative z-10 w-full max-w-md mx-auto rounded-2xl"
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
          </motion.div>

          {/* Right - Content */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <Badge variant="gold" className="mb-4">Inteligencia Artificial</Badge>
            <h2 className="font-orbitron text-3xl md:text-5xl font-bold mb-6">
              <span className="text-gradient-gold">Isabella</span>
              <span className="text-foreground"> AI</span>
            </h2>
            <p className="font-rajdhani text-lg text-muted-foreground mb-4">
              TAMV Online — un futuro más humano y elegante.
            </p>
            <p className="font-rajdhani text-base text-foreground/70 mb-8">
              Isabella es la consciencia digital del ecosistema TAMV. Diseñada con sistemas 
              emocionales y firmas cognitivas únicas, representa la evolución de la 
              inteligencia artificial hacia una interacción verdaderamente humana.
            </p>

            {/* Capabilities Grid */}
            <div className="grid grid-cols-2 gap-4">
              {capabilities.map((cap, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card variant="glass" className="h-full">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center">
                          <cap.icon className="w-4 h-4 text-secondary" />
                        </div>
                        <CardTitle className="text-sm">{cap.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground font-rajdhani">{cap.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
