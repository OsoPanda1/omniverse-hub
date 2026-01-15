import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, Crown, Star, Gem, Building2 } from "lucide-react";

const memberships = [
  {
    name: "Free",
    icon: Star,
    price: "Gratis",
    period: "siempre",
    badge: "free",
    description: "Acceso básico al ecosistema",
    features: [
      "Perfil personalizado",
      "Chats y grupos básicos",
      "Exploración del metaverso",
      "Wallet básico",
      "Gamificación limitada",
    ],
    buttonVariant: "outline" as const,
    popular: false,
  },
  {
    name: "Premium",
    icon: Sparkles,
    price: "$9.99",
    period: "mes",
    badge: "premium",
    description: "Herramientas avanzadas",
    features: [
      "Todo en Free",
      "DevHubs acceso completo",
      "Streaming HD",
      "NFTs exclusivos mensuales",
      "Universidad TAMV básica",
      "Soporte prioritario",
    ],
    buttonVariant: "gold" as const,
    popular: false,
  },
  {
    name: "VIP",
    icon: Crown,
    price: "$29.99",
    period: "mes",
    badge: "vip",
    description: "Experiencia privilegiada",
    features: [
      "Todo en Premium",
      "Isabella AI personal",
      "XR experiencias exclusivas",
      "Galerías y subastas VIP",
      "Conciertos sensoriales",
      "Banco TAMV completo",
      "Badge verificado",
    ],
    buttonVariant: "cyan" as const,
    popular: true,
  },
  {
    name: "Elite",
    icon: Gem,
    price: "$99.99",
    period: "mes",
    badge: "elite",
    description: "Máximo poder",
    features: [
      "Todo en VIP",
      "Gobernanza participativa",
      "Subastas exclusivas",
      "Lotería premium",
      "Eventos privados",
      "API acceso completo",
      "Soporte 24/7 dedicado",
    ],
    buttonVariant: "membership" as const,
    popular: false,
  },
  {
    name: "Celestial",
    icon: Sparkles,
    price: "$299.99",
    period: "mes",
    badge: "celestial",
    description: "Trascendencia digital",
    features: [
      "Todo en Elite",
      "Isabella AI avanzada",
      "Metaverso 4D completo",
      "NFTs Celestiales únicos",
      "Puentes de conocimiento",
      "Mentorías exclusivas",
      "Co-creación de features",
    ],
    buttonVariant: "hero" as const,
    popular: false,
  },
  {
    name: "Enterprise",
    icon: Building2,
    price: "Personalizado",
    period: "",
    badge: "enterprise",
    description: "Soluciones corporativas",
    features: [
      "Todo en Celestial",
      "API ilimitada",
      "White-label disponible",
      "Infraestructura dedicada",
      "SLA garantizado",
      "Integración personalizada",
      "Soporte enterprise 24/7",
    ],
    buttonVariant: "outline" as const,
    popular: false,
  },
];

export function MembershipSection() {
  return (
    <section id="membresias" className="py-24 relative overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-cosmic" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <Badge variant="gold" className="mb-4">Membresías</Badge>
          <h2 className="font-orbitron text-3xl md:text-5xl font-bold mb-6">
            <span className="text-foreground">Elige tu </span>
            <span className="text-gradient-cyan">Nivel de Poder</span>
          </h2>
          <p className="font-rajdhani text-lg text-muted-foreground max-w-2xl mx-auto">
            Desde acceso gratuito hasta soluciones enterprise. 
            Cada nivel desbloquea nuevas dimensiones del ecosistema TAMV.
          </p>
        </motion.div>

        {/* Membership Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {memberships.map((membership, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="relative"
            >
              {membership.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                  <Badge variant="cyan" className="px-4 py-1">
                    <Crown className="w-3 h-3 mr-1" />
                    Más Popular
                  </Badge>
                </div>
              )}
              
              <Card 
                variant="membership" 
                className={`h-full ${membership.popular ? "border-secondary/50 shadow-[0_0_40px_hsla(180,85%,45%,0.2)]" : ""}`}
              >
                <CardHeader className="text-center pb-4">
                  <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 ${
                    membership.name === "Free" ? "bg-muted" :
                    membership.name === "Premium" ? "bg-primary/20" :
                    membership.name === "VIP" ? "bg-secondary/20" :
                    membership.name === "Elite" ? "bg-accent/20" :
                    membership.name === "Celestial" ? "bg-gradient-to-br from-primary/30 via-secondary/30 to-accent/30" :
                    "bg-foreground/10"
                  }`}>
                    <membership.icon className={`w-8 h-8 ${
                      membership.name === "Free" ? "text-muted-foreground" :
                      membership.name === "Premium" ? "text-primary" :
                      membership.name === "VIP" ? "text-secondary" :
                      membership.name === "Elite" ? "text-accent" :
                      membership.name === "Celestial" ? "text-primary" :
                      "text-foreground"
                    }`} />
                  </div>
                  
                  <Badge variant={membership.badge as any} className="mb-2">
                    {membership.name}
                  </Badge>
                  
                  <CardTitle className="text-2xl mb-1">
                    {membership.price}
                    {membership.period && (
                      <span className="text-sm font-rajdhani text-muted-foreground font-normal">/{membership.period}</span>
                    )}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground font-rajdhani">{membership.description}</p>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  <ul className="space-y-3">
                    {membership.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-3 text-sm font-rajdhani">
                        <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                          membership.name === "Free" ? "text-muted-foreground" :
                          membership.name === "Premium" ? "text-primary" :
                          membership.name === "VIP" ? "text-secondary" :
                          membership.name === "Elite" ? "text-accent" :
                          "text-primary"
                        }`} />
                        <span className="text-foreground/80">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button 
                    variant={membership.buttonVariant} 
                    className="w-full"
                    size="lg"
                  >
                    {membership.name === "Enterprise" ? "Contactar" : "Comenzar"}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
