import { motion } from "framer-motion";
import { 
  Sparkles, Mail, MessageCircle, Twitter, Github, 
  Instagram, Linkedin, Youtube, Heart 
} from "lucide-react";

const footerLinks = {
  ecosistema: [
    { label: "DevHubs", href: "#devhubs" },
    { label: "Universidad TAMV", href: "#universidad" },
    { label: "Isabella AI", href: "#isabella" },
    { label: "Metaverso XR", href: "#metaverso" },
  ],
  finanzas: [
    { label: "NubiWallet", href: "#nubiwallet" },
    { label: "Banco TAMV", href: "#banco" },
    { label: "Subastas NFT", href: "#subastas" },
    { label: "Lotería", href: "#loteria" },
  ],
  comunidad: [
    { label: "Chats & Grupos", href: "#chats" },
    { label: "Streaming", href: "#streaming" },
    { label: "Galerías de Arte", href: "#galerias" },
    { label: "Conciertos", href: "#conciertos" },
  ],
  recursos: [
    { label: "Documentación", href: "#docs" },
    { label: "API & Blueprints", href: "#api" },
    { label: "Playbooks", href: "#playbooks" },
    { label: "BookPI", href: "#bookpi" },
  ],
};

const socialLinks = [
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Github, href: "#", label: "GitHub" },
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Linkedin, href: "#", label: "LinkedIn" },
  { icon: Youtube, href: "#", label: "YouTube" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-border/50">
      {/* Background */}
      <div className="absolute inset-0 bg-card/50" />
      <div className="absolute inset-0 pattern-egyptian opacity-10" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Main Footer */}
        <div className="py-16 grid md:grid-cols-2 lg:grid-cols-6 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <motion.a
              href="#"
              className="flex items-center gap-3 mb-6"
              whileHover={{ scale: 1.02 }}
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <Sparkles className="w-7 h-7 text-primary-foreground" />
                </div>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary to-secondary blur-xl opacity-40" />
              </div>
              <div className="flex flex-col">
                <span className="font-orbitron font-bold text-2xl text-gradient-gold">TAMV</span>
                <span className="text-xs font-rajdhani text-muted-foreground tracking-widest">MD-X4 ECOSYSTEM</span>
              </div>
            </motion.a>
            
            <p className="font-rajdhani text-muted-foreground mb-6 max-w-sm">
              El ecosistema digital pionero de México. Redefiniendo la Web 4.0 con 
              tecnología federada, metaverso integrado e inteligencia artificial consciente.
            </p>
            
            {/* Social Links */}
            <div className="flex gap-3">
              {socialLinks.map((social, idx) => (
                <motion.a
                  key={idx}
                  href={social.href}
                  whileHover={{ scale: 1.1, y: -2 }}
                  className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-orbitron text-sm font-semibold mb-4 text-foreground">Ecosistema</h4>
            <ul className="space-y-3">
              {footerLinks.ecosistema.map((link, idx) => (
                <li key={idx}>
                  <a href={link.href} className="font-rajdhani text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-orbitron text-sm font-semibold mb-4 text-foreground">Finanzas</h4>
            <ul className="space-y-3">
              {footerLinks.finanzas.map((link, idx) => (
                <li key={idx}>
                  <a href={link.href} className="font-rajdhani text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-orbitron text-sm font-semibold mb-4 text-foreground">Comunidad</h4>
            <ul className="space-y-3">
              {footerLinks.comunidad.map((link, idx) => (
                <li key={idx}>
                  <a href={link.href} className="font-rajdhani text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-orbitron text-sm font-semibold mb-4 text-foreground">Recursos</h4>
            <ul className="space-y-3">
              {footerLinks.recursos.map((link, idx) => (
                <li key={idx}>
                  <a href={link.href} className="font-rajdhani text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-border/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-rajdhani text-sm text-muted-foreground">
            © 2025 TAMV Online™ • ISABELLA AI™ • CATTLEYA™
          </p>
          
          <div className="flex items-center gap-6">
            <a href="#" className="font-rajdhani text-sm text-muted-foreground hover:text-primary transition-colors">
              Términos
            </a>
            <a href="#" className="font-rajdhani text-sm text-muted-foreground hover:text-primary transition-colors">
              Privacidad
            </a>
            <a href="#" className="font-rajdhani text-sm text-muted-foreground hover:text-primary transition-colors">
              Cookies
            </a>
          </div>
          
          <p className="font-rajdhani text-sm text-muted-foreground flex items-center gap-1">
            Hecho con <Heart className="w-4 h-4 text-destructive" /> en México
          </p>
        </div>
      </div>
    </footer>
  );
}
