import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Shield, Lock, Eye, FileCheck, Fingerprint, Network, Layers } from "lucide-react";

const layers = [
  {
    number: "01",
    name: "Identidad Federada",
    description: "OIDC + ABAC + mTLS para autenticación multi-factor descentralizada.",
    icon: Fingerprint,
    color: "gold",
  },
  {
    number: "02",
    name: "Cifrado Híbrido",
    description: "Combinación de criptografía simétrica y asimétrica para máxima seguridad.",
    icon: Lock,
    color: "cyan",
  },
  {
    number: "03",
    name: "Auditoría Inmutable",
    description: "Registro blockchain de todas las transacciones y acciones.",
    icon: FileCheck,
    color: "gold",
  },
  {
    number: "04",
    name: "Gobernanza Descentralizada",
    description: "Modelos matemáticos para transparencia y participación equitativa.",
    icon: Network,
    color: "cyan",
  },
  {
    number: "05",
    name: "Trazabilidad Total",
    description: "Seguimiento completo de activos y operaciones en tiempo real.",
    icon: Eye,
    color: "gold",
  },
  {
    number: "06",
    name: "MSR Antifraude",
    description: "Sistema de protección multi-capa contra actividades maliciosas.",
    icon: Shield,
    color: "cyan",
  },
  {
    number: "07",
    name: "Protocolo Ético",
    description: "Framework de cumplimiento normativo y protección del usuario.",
    icon: Layers,
    color: "gold",
  },
];

export function BlockchainSection() {
  return (
    <section id="blockchain" className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pattern-egyptian opacity-20" />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <Badge variant="gold" className="mb-4">Arquitectura</Badge>
          <h2 className="font-orbitron text-3xl md:text-5xl font-bold mb-6">
            <span className="text-foreground">7 Capas </span>
            <span className="text-gradient-cyan">Federadas Blockchain</span>
          </h2>
          <p className="font-rajdhani text-lg text-muted-foreground max-w-2xl mx-auto">
            Una arquitectura tecnológica sin precedentes que garantiza seguridad, 
            privacidad y trazabilidad en cada interacción del ecosistema.
          </p>
        </motion.div>

        {/* Layers Timeline */}
        <div className="relative">
          {/* Vertical Line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary via-secondary to-primary hidden lg:block" />
          
          <div className="space-y-8">
            {layers.map((layer, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className={`flex items-center gap-8 ${idx % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"}`}
              >
                {/* Content */}
                <div className={`flex-1 ${idx % 2 === 0 ? "lg:text-right" : "lg:text-left"}`}>
                  <div className={`glass rounded-xl p-6 inline-block max-w-md ${
                    idx % 2 === 0 ? "lg:ml-auto" : "lg:mr-auto"
                  }`}>
                    <div className={`flex items-center gap-4 mb-3 ${idx % 2 === 0 ? "lg:flex-row-reverse" : ""}`}>
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        layer.color === "gold" 
                          ? "bg-primary/20" 
                          : "bg-secondary/20"
                      }`}>
                        <layer.icon className={`w-6 h-6 ${
                          layer.color === "gold" ? "text-primary" : "text-secondary"
                        }`} />
                      </div>
                      <div>
                        <span className={`font-orbitron text-sm ${
                          layer.color === "gold" ? "text-primary" : "text-secondary"
                        }`}>
                          Capa {layer.number}
                        </span>
                        <h3 className="font-orbitron text-lg font-semibold text-foreground">
                          {layer.name}
                        </h3>
                      </div>
                    </div>
                    <p className="font-rajdhani text-sm text-muted-foreground">
                      {layer.description}
                    </p>
                  </div>
                </div>

                {/* Center Node */}
                <div className="hidden lg:flex flex-shrink-0 w-16 h-16 rounded-full bg-card border-2 border-primary items-center justify-center relative z-10">
                  <span className={`font-orbitron font-bold text-lg ${
                    layer.color === "gold" ? "text-primary" : "text-secondary"
                  }`}>
                    {layer.number}
                  </span>
                </div>

                {/* Empty Space for alternating layout */}
                <div className="hidden lg:block flex-1" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
