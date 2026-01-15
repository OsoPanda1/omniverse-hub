import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Code, Brain, Wallet, Users, Video, Gamepad2, 
  GraduationCap, Palette, Music, MessageCircle, Shield, Boxes 
} from "lucide-react";

const features = [
  {
    icon: Code,
    title: "DevHubs",
    description: "Centros de desarrollo colaborativo con integración GitHub, Vercel y control de versiones avanzado.",
    badge: "Desarrollo",
    color: "cyan",
  },
  {
    icon: Brain,
    title: "Isabella AI",
    description: "Asistente de consciencia digital con sistemas emocionales y firmas cognitivas.",
    badge: "IA Avanzada",
    color: "gold",
  },
  {
    icon: Wallet,
    title: "NubiWallet + Banco TAMV",
    description: "Ecosistema financiero con criptomonedas, NFTs y economía colaborativa descentralizada.",
    badge: "Finanzas",
    color: "gold",
  },
  {
    icon: Users,
    title: "Redes Sociales Unificadas",
    description: "Chats, grupos, canales y conexiones al estilo de las mejores plataformas sociales.",
    badge: "Social",
    color: "cyan",
  },
  {
    icon: Video,
    title: "Streaming & Webcams",
    description: "Transmisiones en vivo con integración XR y experiencias inmersivas 3D/4D.",
    badge: "Contenido",
    color: "cyan",
  },
  {
    icon: Gamepad2,
    title: "Gamificación & Recompensas",
    description: "Sistema de logros, rankings y recompensas con tokens exclusivos del ecosistema.",
    badge: "Gaming",
    color: "gold",
  },
  {
    icon: GraduationCap,
    title: "Universidad TAMV",
    description: "Plataforma educativa con puentes de conocimiento y certificaciones blockchain.",
    badge: "Educación",
    color: "royal",
  },
  {
    icon: Palette,
    title: "Galerías & Subastas",
    description: "Espacios de arte digital, NFTs exclusivos y subastas en tiempo real.",
    badge: "Arte",
    color: "gold",
  },
  {
    icon: Music,
    title: "Conciertos Sensoriales",
    description: "Experiencias musicales inmersivas con tecnología XR y feedback háptico.",
    badge: "Experiencias",
    color: "cyan",
  },
  {
    icon: MessageCircle,
    title: "Comunicaciones Federadas",
    description: "Mensajería segura estilo Telegram/WhatsApp con cifrado de extremo a extremo.",
    badge: "Comunicación",
    color: "cyan",
  },
  {
    icon: Shield,
    title: "MSR Antifraude",
    description: "Sistema de protección multi-capa con auditoría blockchain y trazabilidad total.",
    badge: "Seguridad",
    color: "gold",
  },
  {
    icon: Boxes,
    title: "Metaverso XR 3D/4D",
    description: "Integración nativa de realidad extendida con avatares personalizables.",
    badge: "Metaverso",
    color: "royal",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

export function FeaturesSection() {
  return (
    <section id="ecosistema" className="py-24 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 pattern-egyptian opacity-30" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <Badge variant="cyan" className="mb-4">Ecosistema Completo</Badge>
          <h2 className="font-orbitron text-3xl md:text-5xl font-bold mb-6">
            <span className="text-foreground">Un Universo de </span>
            <span className="text-gradient-gold">Posibilidades</span>
          </h2>
          <p className="font-rajdhani text-lg text-muted-foreground max-w-2xl mx-auto">
            TAMV MD-X4 integra lo mejor de cada plataforma en un solo ecosistema: 
            redes sociales, finanzas, educación, arte, gaming y metaverso.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {features.map((feature, idx) => (
            <motion.div key={idx} variants={itemVariants}>
              <Card variant="feature" className="h-full group cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                      feature.color === "gold" 
                        ? "bg-primary/20 group-hover:bg-primary/30 group-hover:shadow-[0_0_20px_hsla(45,80%,55%,0.3)]" 
                        : feature.color === "cyan"
                        ? "bg-secondary/20 group-hover:bg-secondary/30 group-hover:shadow-[0_0_20px_hsla(180,85%,45%,0.3)]"
                        : "bg-accent/20 group-hover:bg-accent/30 group-hover:shadow-[0_0_20px_hsla(220,90%,55%,0.3)]"
                    }`}>
                      <feature.icon className={`w-6 h-6 ${
                        feature.color === "gold" ? "text-primary" : feature.color === "cyan" ? "text-secondary" : "text-accent"
                      }`} />
                    </div>
                    <Badge variant={feature.color as "gold" | "cyan" | "royal"} className="text-[10px]">
                      {feature.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg group-hover:text-gradient-gold transition-all">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
