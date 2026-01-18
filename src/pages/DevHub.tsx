// DevHub.tsx
// Centro de desarrollo y monitoreo del ecosistema TAMV MD-X4
// Dashboard con métricas, servicios, logs y estado del sistema

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  Activity, Database, Shield, Zap, Brain, Coins, Lock, TrendingUp,
  Server, Globe, Users, BarChart3, Terminal, Cpu, Eye, Wifi, CheckCircle,
  AlertTriangle, XCircle, RefreshCw, Layers, Code, GitBranch
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

// Tipos de métricas
interface SystemMetrics {
  users: { total: number; active: number; new: number };
  system: { cpu: number; memory: number; uptime: number };
  security: { threats: number; blocked: number; level: number };
  isabella: { queries: number; precision: number; status: string };
  blockchain: { transactions: number; gas: number; blocks: number };
  economy: { revenue: number; tokens: number; conversions: number };
}

interface ServiceStatus {
  name: string;
  status: "active" | "degraded" | "offline";
  latency: number;
  uptime: number;
}

// Mock inicial
const initialMetrics: SystemMetrics = {
  users: { total: 15420, active: 892, new: 47 },
  system: { cpu: 42, memory: 68, uptime: 99.97 },
  security: { threats: 23, blocked: 21, level: 94 },
  isabella: { queries: 8934, precision: 97.2, status: "ACTIVE" },
  blockchain: { transactions: 12847, gas: 0.0024, blocks: 847392 },
  economy: { revenue: 48750, tokens: 2847293, conversions: 1247 },
};

const services: ServiceStatus[] = [
  { name: "API Gateway", status: "active", latency: 12, uptime: 99.99 },
  { name: "Isabella AI", status: "active", latency: 45, uptime: 99.95 },
  { name: "MSR Blockchain", status: "active", latency: 89, uptime: 99.91 },
  { name: "Anubis Security", status: "active", latency: 8, uptime: 99.99 },
  { name: "DreamSpaces XR", status: "degraded", latency: 234, uptime: 98.7 },
  { name: "UTAMV Academy", status: "active", latency: 67, uptime: 99.88 },
  { name: "Gift Economy", status: "active", latency: 23, uptime: 99.96 },
  { name: "Quantum Engine", status: "active", latency: 156, uptime: 99.82 },
];

const logs = [
  { time: "12:45:23", level: "info", message: "Usuario conectado al portal XR", service: "DreamSpaces" },
  { time: "12:45:21", level: "success", message: "Transacción MSR confirmada #847392", service: "Blockchain" },
  { time: "12:45:18", level: "warning", message: "Latencia elevada en nodo LATAM-03", service: "Gateway" },
  { time: "12:45:15", level: "info", message: "Isabella procesó consulta emocional", service: "Isabella AI" },
  { time: "12:45:12", level: "success", message: "Gift XR enviado correctamente", service: "Economy" },
  { time: "12:45:09", level: "info", message: "Nuevo usuario registrado", service: "Auth" },
];

// Componente de tarjeta de métrica
function MetricCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend,
  color = "cyan" 
}: { 
  title: string; 
  value: string | number; 
  subtitle?: string; 
  icon: React.ComponentType<{ className?: string }>;
  trend?: number;
  color?: "cyan" | "gold" | "emerald" | "rose" | "purple";
}) {
  const colorClasses = {
    cyan: "from-cyan-500/20 to-cyan-400/5 border-cyan-400/30",
    gold: "from-amber-500/20 to-amber-400/5 border-amber-400/30",
    emerald: "from-emerald-500/20 to-emerald-400/5 border-emerald-400/30",
    rose: "from-rose-500/20 to-rose-400/5 border-rose-400/30",
    purple: "from-purple-500/20 to-purple-400/5 border-purple-400/30",
  };

  return (
    <Card className={cn(
      "bg-gradient-to-br border backdrop-blur-xl",
      colorClasses[color]
    )}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
              {title}
            </p>
            <p className="text-2xl font-orbitron font-bold">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>
          <div className="p-2 rounded-lg bg-background/50">
            <Icon className="w-5 h-5 text-foreground/70" />
          </div>
        </div>
        {trend !== undefined && (
          <div className={cn(
            "flex items-center gap-1 mt-2 text-xs",
            trend >= 0 ? "text-emerald-400" : "text-rose-400"
          )}>
            <TrendingUp className={cn("w-3 h-3", trend < 0 && "rotate-180")} />
            <span>{Math.abs(trend)}% vs ayer</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Componente de estado de servicio
function ServiceStatusRow({ service }: { service: ServiceStatus }) {
  const statusColors = {
    active: "bg-emerald-500",
    degraded: "bg-amber-500",
    offline: "bg-rose-500",
  };

  const statusIcons = {
    active: CheckCircle,
    degraded: AlertTriangle,
    offline: XCircle,
  };

  const StatusIcon = statusIcons[service.status];

  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/30 transition-colors">
      <div className="flex items-center gap-3">
        <div className={cn("w-2 h-2 rounded-full", statusColors[service.status])} />
        <span className="font-medium text-sm">{service.name}</span>
      </div>
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span>{service.latency}ms</span>
        <span>{service.uptime}%</span>
        <StatusIcon className={cn(
          "w-4 h-4",
          service.status === "active" && "text-emerald-400",
          service.status === "degraded" && "text-amber-400",
          service.status === "offline" && "text-rose-400"
        )} />
      </div>
    </div>
  );
}

// Componente de log
function LogEntry({ log }: { log: typeof logs[0] }) {
  const levelColors = {
    info: "text-blue-400",
    success: "text-emerald-400",
    warning: "text-amber-400",
    error: "text-rose-400",
  };

  return (
    <div className="flex items-start gap-2 py-1.5 font-mono text-xs">
      <span className="text-muted-foreground w-16">{log.time}</span>
      <span className={cn("uppercase w-16", levelColors[log.level as keyof typeof levelColors])}>
        [{log.level}]
      </span>
      <span className="text-cyan-300">[{log.service}]</span>
      <span className="text-foreground/80 flex-1">{log.message}</span>
    </div>
  );
}

export default function DevHub() {
  const [metrics, setMetrics] = useState<SystemMetrics>(initialMetrics);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Simular actualización de métricas en tiempo real
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        users: {
          total: prev.users.total + Math.floor(Math.random() * 3),
          active: Math.floor(Math.random() * 200) + 800,
          new: Math.floor(Math.random() * 10) + 40,
        },
        system: {
          cpu: Math.min(100, Math.max(20, prev.system.cpu + (Math.random() - 0.5) * 10)),
          memory: Math.min(100, Math.max(40, prev.system.memory + (Math.random() - 0.5) * 5)),
          uptime: 99.97,
        },
        security: {
          threats: prev.security.threats + Math.floor(Math.random() * 2),
          blocked: prev.security.blocked + Math.floor(Math.random() * 2),
          level: Math.min(100, Math.max(85, prev.security.level + (Math.random() - 0.5) * 2)),
        },
        isabella: {
          queries: prev.isabella.queries + Math.floor(Math.random() * 5),
          precision: Math.min(100, Math.max(95, prev.isabella.precision + (Math.random() - 0.5))),
          status: "ACTIVE",
        },
        blockchain: {
          transactions: prev.blockchain.transactions + Math.floor(Math.random() * 3),
          gas: Math.random() * 0.01,
          blocks: prev.blockchain.blocks + (Math.random() > 0.8 ? 1 : 0),
        },
        economy: {
          revenue: prev.economy.revenue + Math.random() * 100,
          tokens: prev.economy.tokens + Math.floor(Math.random() * 1000),
          conversions: prev.economy.conversions + Math.floor(Math.random() * 5),
        },
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(r => setTimeout(r, 1000));
    setIsRefreshing(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-orbitron text-3xl font-bold text-gradient-gold">
              DevHub TAMV
            </h1>
            <p className="text-muted-foreground mt-1">
              Centro de control y monitoreo del ecosistema MD-X4
            </p>
          </div>
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="gap-2"
          >
            <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
            Actualizar
          </Button>
        </div>

        {/* Métricas principales */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <MetricCard
            title="Usuarios"
            value={metrics.users.total.toLocaleString()}
            subtitle={`${metrics.users.active} activos`}
            icon={Users}
            trend={12}
            color="cyan"
          />
          <MetricCard
            title="Isabella AI"
            value={`${metrics.isabella.precision.toFixed(1)}%`}
            subtitle={`${metrics.isabella.queries.toLocaleString()} consultas`}
            icon={Brain}
            trend={5}
            color="purple"
          />
          <MetricCard
            title="Seguridad"
            value={`${metrics.security.level.toFixed(0)}%`}
            subtitle={`${metrics.security.blocked}/${metrics.security.threats} bloqueadas`}
            icon={Shield}
            trend={3}
            color="emerald"
          />
          <MetricCard
            title="MSR Blockchain"
            value={metrics.blockchain.blocks.toLocaleString()}
            subtitle={`${metrics.blockchain.transactions.toLocaleString()} tx`}
            icon={Database}
            trend={8}
            color="gold"
          />
          <MetricCard
            title="Economía"
            value={`$${(metrics.economy.revenue / 1000).toFixed(1)}K`}
            subtitle={`${metrics.economy.conversions} conversiones`}
            icon={Coins}
            trend={15}
            color="gold"
          />
          <MetricCard
            title="Sistema"
            value={`${metrics.system.uptime}%`}
            subtitle={`CPU: ${metrics.system.cpu.toFixed(0)}%`}
            icon={Server}
            color="cyan"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Panel de servicios */}
          <Card className="lg:col-span-1 bg-card/50 backdrop-blur-xl border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base font-orbitron">
                <Activity className="w-5 h-5 text-primary" />
                Estado de Servicios
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {services.map((service) => (
                <ServiceStatusRow key={service.name} service={service} />
              ))}
            </CardContent>
          </Card>

          {/* Panel de recursos */}
          <Card className="lg:col-span-1 bg-card/50 backdrop-blur-xl border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base font-orbitron">
                <Cpu className="w-5 h-5 text-primary" />
                Recursos del Sistema
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>CPU</span>
                  <span>{metrics.system.cpu.toFixed(0)}%</span>
                </div>
                <Progress value={metrics.system.cpu} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Memoria</span>
                  <span>{metrics.system.memory.toFixed(0)}%</span>
                </div>
                <Progress value={metrics.system.memory} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Red</span>
                  <span>45%</span>
                </div>
                <Progress value={45} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Storage</span>
                  <span>62%</span>
                </div>
                <Progress value={62} className="h-2" />
              </div>
            </CardContent>
          </Card>

          {/* Panel de 7 capas */}
          <Card className="lg:col-span-1 bg-card/50 backdrop-blur-xl border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base font-orbitron">
                <Layers className="w-5 h-5 text-primary" />
                7 Capas Federadas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { name: "Identidad (ID-NVIDA)", status: "active", color: "cyan" },
                { name: "Social-Ceremonial", status: "active", color: "purple" },
                { name: "Económico (Banco TAMV)", status: "active", color: "gold" },
                { name: "Académico (UTAMV)", status: "active", color: "emerald" },
                { name: "XR/DreamSpaces", status: "degraded", color: "rose" },
                { name: "IA (Isabella)", status: "active", color: "purple" },
                { name: "MSR/Observabilidad", status: "active", color: "cyan" },
              ].map((layer, i) => (
                <div
                  key={layer.name}
                  className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-muted/30"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">L{i + 1}</span>
                    <span className="text-sm">{layer.name}</span>
                  </div>
                  <Badge
                    variant={layer.status === "active" ? "default" : "secondary"}
                    className="text-[10px]"
                  >
                    {layer.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Terminal de logs */}
        <Card className="mt-6 bg-slate-950/80 border-slate-800/50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-orbitron">
              <Terminal className="w-5 h-5 text-emerald-400" />
              Logs en Tiempo Real
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-black/50 rounded-lg p-4 max-h-48 overflow-y-auto">
              {logs.map((log, i) => (
                <LogEntry key={i} log={log} />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Reporte de progreso */}
        <Card className="mt-6 bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/30">
          <CardHeader>
            <CardTitle className="font-orbitron text-lg">
              📊 Reporte de Avance del Proyecto
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-emerald-400 mb-2">✅ Implementado</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Sistema de autenticación completo</li>
                  <li>• Isabella AI con streaming funcional</li>
                  <li>• Sistema de notificaciones NOTITAMV</li>
                  <li>• Marketplace con listings y compras</li>
                  <li>• Sistema de mensajería DMs/Grupos</li>
                  <li>• Wallet y economía de coins</li>
                  <li>• Dashboard y DevHub</li>
                  <li>• Barras de herramientas contextuales</li>
                  <li>• Hero Section XR inmersivo</li>
                  <li>• Navbar con navegación dinámica</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-amber-400 mb-2">🔄 En Progreso / Pendiente</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• DreamSpaces XR viewer completo</li>
                  <li>• Sistema de streams en vivo</li>
                  <li>• Galería de medios (música/video/fotos)</li>
                  <li>• Lotería TAMV</li>
                  <li>• Certificaciones blockchain</li>
                  <li>• Avatares 3D personalizables</li>
                  <li>• Integración Stripe pagos</li>
                  <li>• Sistema de logros y XP</li>
                </ul>
              </div>
            </div>
            <div className="pt-4 border-t border-border/50">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">Progreso Total del Proyecto</span>
                <span className="font-orbitron text-primary">68%</span>
              </div>
              <Progress value={68} className="h-3" />
              <p className="text-xs text-muted-foreground mt-2">
                Base de datos: 100% | Backend Edge Functions: 85% | Frontend UI: 75% | Integraciones: 45%
              </p>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
