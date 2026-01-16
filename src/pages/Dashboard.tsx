import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  User, Wallet, Trophy, Star, Crown, Zap, Settings, 
  ChevronRight, Coins, TrendingUp, Gift, Video, MessageSquare
} from 'lucide-react';

const MEMBERSHIP_COLORS: Record<string, string> = {
  free: 'bg-muted text-muted-foreground',
  premium: 'bg-gradient-to-r from-primary/80 to-primary text-primary-foreground',
  vip: 'bg-gradient-to-r from-secondary/80 to-secondary text-secondary-foreground',
  elite: 'bg-gradient-to-r from-purple-600 to-purple-500 text-white',
  celestial: 'bg-gradient-to-r from-primary via-secondary to-primary text-background',
  enterprise: 'bg-gradient-to-r from-slate-700 to-slate-600 text-white',
};

export default function Dashboard() {
  const { user, profile, wallet, coinsWallet, loading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || !profile) return null;

  const xpProgress = ((profile.xp_points || 0) % 1000) / 10;
  const currentLevel = profile.level || 1;

  const quickActions = [
    { icon: Video, label: 'Iniciar Stream', href: '/streams', color: 'text-red-500' },
    { icon: MessageSquare, label: 'Muro Global', href: '/feed', color: 'text-secondary' },
    { icon: Gift, label: 'Enviar Regalos', href: '/streams', color: 'text-primary' },
    { icon: Settings, label: 'Configuración', href: '/settings', color: 'text-muted-foreground' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="font-orbitron text-3xl font-bold text-gradient-gold">
                ¡Hola, {profile.display_name || profile.username}!
              </h1>
              <p className="font-rajdhani text-muted-foreground">
                Bienvenido a tu centro de control TAMV
              </p>
            </div>
            <Badge className={`${MEMBERSHIP_COLORS[profile.membership || 'free']} px-4 py-1.5`}>
              <Crown className="w-4 h-4 mr-2" />
              {(profile.membership || 'free').toUpperCase()}
            </Badge>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Profile Card */}
            <Card className="glass border-primary/20 col-span-1 md:col-span-2">
              <CardContent className="p-6">
                <div className="flex items-start gap-6">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center glow-gold">
                      {profile.avatar_url ? (
                        <img 
                          src={profile.avatar_url} 
                          alt="Avatar" 
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <User className="w-10 h-10 text-primary" />
                      )}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-background border-2 border-primary flex items-center justify-center">
                      <span className="font-orbitron text-xs font-bold">{currentLevel}</span>
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-orbitron text-xl font-bold">@{profile.username}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{profile.bio || 'Sin biografía'}</p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Nivel {currentLevel}</span>
                        <span className="text-primary">{profile.xp_points || 0} XP</span>
                      </div>
                      <Progress value={xpProgress} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        {1000 - ((profile.xp_points || 0) % 1000)} XP para el siguiente nivel
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* NubiWallet Card */}
            <Card className="glass border-secondary/20">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-rajdhani">
                  <Wallet className="w-4 h-4 text-secondary" />
                  NubiWallet
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-orbitron text-2xl font-bold text-gradient-cyan">
                  ${(wallet?.balance || 0).toLocaleString()}
                </div>
                <div className="flex items-center gap-1 text-sm text-green-500 mt-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>+{((wallet?.total_earned || 0) - (wallet?.total_spent || 0)).toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>

            {/* Coins Card */}
            <Card className="glass border-primary/20">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-rajdhani">
                  <Coins className="w-4 h-4 text-primary" />
                  TAMV Coins
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-orbitron text-2xl font-bold text-gradient-gold">
                  {(coinsWallet?.balance_coins || 0).toLocaleString()}
                </div>
                <Button variant="ghost" size="sm" className="mt-1 p-0 h-auto text-primary hover:text-primary/80">
                  Comprar más <ChevronRight className="w-3 h-3 ml-1" />
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="font-orbitron text-xl font-bold mb-4">Acciones Rápidas</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickActions.map((action, idx) => (
                <motion.div
                  key={action.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Button
                    variant="outline"
                    className="w-full h-24 flex-col gap-2 glass border-border/50 hover:border-primary/50"
                    onClick={() => navigate(action.href)}
                  >
                    <action.icon className={`w-6 h-6 ${action.color}`} />
                    <span className="font-rajdhani">{action.label}</span>
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="glass border-border/20">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-rajdhani">
                  <Trophy className="w-4 h-4 text-primary" />
                  Logros
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-orbitron text-3xl font-bold">12</div>
                <p className="text-sm text-muted-foreground">Logros desbloqueados</p>
              </CardContent>
            </Card>

            <Card className="glass border-border/20">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-rajdhani">
                  <Star className="w-4 h-4 text-secondary" />
                  Seguidores
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-orbitron text-3xl font-bold">0</div>
                <p className="text-sm text-muted-foreground">Personas te siguen</p>
              </CardContent>
            </Card>

            <Card className="glass border-border/20">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-rajdhani">
                  <Zap className="w-4 h-4 text-yellow-500" />
                  Racha
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-orbitron text-3xl font-bold">1</div>
                <p className="text-sm text-muted-foreground">Días consecutivos</p>
              </CardContent>
            </Card>
          </div>

          {/* Sign Out */}
          <div className="flex justify-center">
            <Button variant="ghost" onClick={signOut} className="text-muted-foreground">
              Cerrar Sesión
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
