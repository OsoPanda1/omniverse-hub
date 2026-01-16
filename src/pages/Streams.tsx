import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Video, Users, Gift, Eye, Play, Plus, Search, 
  Radio, Star, TrendingUp, Clock, Coins
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Stream {
  id: string;
  title: string;
  description: string;
  thumbnail_url: string;
  status: string;
  viewer_count: number;
  total_gifts_value: number;
  total_gifts_count: number;
  streamer_id: string;
  category: string;
  tags: string[];
  created_at: string;
  streamer?: {
    username: string;
    display_name: string;
    avatar_url: string;
    membership: string;
  };
}

interface GiftItem {
  id: string;
  name: string;
  description: string;
  icon_url: string;
  price_coins: number;
  category: string;
}

const CATEGORIES = ['Todos', 'Gaming', 'Música', 'Arte', 'Educación', 'Tecnología', 'Lifestyle'];

export default function Streams() {
  const { user, profile, coinsWallet, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [streams, setStreams] = useState<Stream[]>([]);
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newStreamTitle, setNewStreamTitle] = useState('');
  const [newStreamDescription, setNewStreamDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [selectedStream, setSelectedStream] = useState<Stream | null>(null);
  const [showGiftsPanel, setShowGiftsPanel] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchStreams();
      fetchGifts();
      
      // Subscribe to realtime updates
      const channel = supabase
        .channel('streams_changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'live_streams' },
          () => fetchStreams()
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const fetchStreams = async () => {
    try {
      const { data, error } = await supabase
        .from('live_streams')
        .select('*')
        .in('status', ['live', 'scheduled'])
        .order('viewer_count', { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        const streamerIds = [...new Set(data.map(s => s.streamer_id))];
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, username, display_name, avatar_url, membership')
          .in('id', streamerIds);

        const profileMap = new Map(profiles?.map(p => [p.id, p]));
        
        const streamsWithStreamers = data.map(stream => ({
          ...stream,
          streamer: profileMap.get(stream.streamer_id),
        }));

        setStreams(streamsWithStreamers);
      } else {
        setStreams([]);
      }
    } catch (error) {
      console.error('Error fetching streams:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGifts = async () => {
    try {
      const { data, error } = await supabase
        .from('gift_catalog')
        .select('*')
        .eq('is_active', true)
        .order('price_coins', { ascending: true });

      if (error) throw error;
      setGifts(data || []);
    } catch (error) {
      console.error('Error fetching gifts:', error);
    }
  };

  const handleCreateStream = async () => {
    if (!newStreamTitle.trim() || !user) return;
    
    setCreating(true);
    try {
      const { data, error } = await supabase
        .from('live_streams')
        .insert({
          streamer_id: user.id,
          title: newStreamTitle.trim(),
          description: newStreamDescription.trim(),
          status: 'scheduled',
          stream_key: crypto.randomUUID(),
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "¡Stream creado!",
        description: "Tu stream ha sido programado exitosamente.",
      });
      
      setNewStreamTitle('');
      setNewStreamDescription('');
      setShowCreateDialog(false);
      fetchStreams();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear el stream",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleSendGift = async (gift: GiftItem, stream: Stream) => {
    if (!user || !coinsWallet) return;
    
    if (coinsWallet.balance_coins < gift.price_coins) {
      toast({
        title: "Coins insuficientes",
        description: "No tienes suficientes TAMV Coins para enviar este regalo.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Create gift transaction
      const { error: giftError } = await supabase
        .from('gift_transactions')
        .insert({
          stream_id: stream.id,
          sender_id: user.id,
          receiver_id: stream.streamer_id,
          gift_id: gift.id,
          coins_spent: gift.price_coins,
        });

      if (giftError) throw giftError;

      // Update coins wallet
      const { error: walletError } = await supabase
        .from('coins_wallets')
        .update({ 
          balance_coins: coinsWallet.balance_coins - gift.price_coins,
          total_spent: (coinsWallet.balance_coins || 0) + gift.price_coins,
        })
        .eq('user_id', user.id);

      if (walletError) throw walletError;

      // Update stream total gifts
      const { error: streamError } = await supabase
        .from('live_streams')
        .update({ 
          total_gifts_value: stream.total_gifts_value + gift.price_coins,
          total_gifts_count: (stream.total_gifts_count || 0) + 1,
        })
        .eq('id', stream.id);

      if (streamError) throw streamError;

      toast({
        title: `¡${gift.name} enviado!`,
        description: `Has enviado ${gift.name} a ${stream.streamer?.display_name}`,
      });

      setShowGiftsPanel(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo enviar el regalo",
        variant: "destructive",
      });
    }
  };

  const filteredStreams = streams.filter(stream => {
    const matchesCategory = activeCategory === 'Todos' || stream.category === activeCategory;
    const matchesSearch = stream.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         stream.streamer?.username?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const liveStreams = filteredStreams.filter(s => s.status === 'live');
  const scheduledStreams = filteredStreams.filter(s => s.status === 'scheduled');

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500/30 to-red-600/30 flex items-center justify-center">
              <Radio className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <h1 className="font-orbitron text-3xl font-bold">Streams TAMV</h1>
              <p className="text-muted-foreground">Transmisiones XR en vivo con regalos virtuales</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <Coins className="w-4 h-4 text-primary" />
              <span className="font-orbitron font-bold">{coinsWallet?.balance_coins || 0}</span>
            </div>
            
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button variant="hero">
                  <Plus className="w-4 h-4 mr-2" />
                  Crear Stream
                </Button>
              </DialogTrigger>
              <DialogContent className="glass border-primary/20">
                <DialogHeader>
                  <DialogTitle className="font-orbitron text-xl">Nuevo Stream</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Input
                      placeholder="Título del stream"
                      value={newStreamTitle}
                      onChange={(e) => setNewStreamTitle(e.target.value)}
                      className="bg-input border-border/50"
                    />
                  </div>
                  <div>
                    <Textarea
                      placeholder="Descripción (opcional)"
                      value={newStreamDescription}
                      onChange={(e) => setNewStreamDescription(e.target.value)}
                      className="bg-input border-border/50"
                      rows={3}
                    />
                  </div>
                  <Button
                    variant="hero"
                    className="w-full"
                    onClick={handleCreateStream}
                    disabled={!newStreamTitle.trim() || creating}
                  >
                    {creating ? 'Creando...' : 'Crear Stream'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </motion.div>

        {/* Search and Categories */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar streams..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-input border-border/50"
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-2">
            {CATEGORIES.map((category) => (
              <Button
                key={category}
                variant={activeCategory === category ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveCategory(category)}
                className={activeCategory === category ? 'bg-primary/20 text-primary' : ''}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {/* Live Streams */}
        {liveStreams.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
              <h2 className="font-orbitron text-xl font-bold">En Vivo Ahora</h2>
              <Badge variant="destructive" className="ml-2">
                {liveStreams.length}
              </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveStreams.map((stream, idx) => (
                <motion.div
                  key={stream.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card 
                    className="glass border-red-500/30 hover:border-red-500/50 transition-all cursor-pointer overflow-hidden group"
                    onClick={() => setSelectedStream(stream)}
                  >
                    <div className="relative aspect-video bg-gradient-to-br from-red-500/20 to-background">
                      {stream.thumbnail_url ? (
                        <img src={stream.thumbnail_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Video className="w-12 h-12 text-muted-foreground" />
                        </div>
                      )}
                      <div className="absolute top-2 left-2 flex gap-2">
                        <Badge variant="destructive" className="bg-red-500">
                          <Radio className="w-3 h-3 mr-1" />
                          EN VIVO
                        </Badge>
                      </div>
                      <div className="absolute bottom-2 right-2 flex gap-2">
                        <Badge variant="secondary" className="bg-background/80">
                          <Eye className="w-3 h-3 mr-1" />
                          {stream.viewer_count}
                        </Badge>
                      </div>
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button variant="hero" size="lg">
                          <Play className="w-6 h-6 mr-2" />
                          Ver Stream
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold line-clamp-1 mb-1">{stream.title}</h3>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>@{stream.streamer?.username}</span>
                        <div className="flex items-center gap-1 text-primary">
                          <Gift className="w-3 h-3" />
                          {stream.total_gifts_value}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Scheduled Streams */}
        {scheduledStreams.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-secondary" />
              <h2 className="font-orbitron text-xl font-bold">Próximamente</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {scheduledStreams.map((stream, idx) => (
                <motion.div
                  key={stream.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="glass border-secondary/20 hover:border-secondary/40 transition-all">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center shrink-0">
                          <Video className="w-5 h-5 text-secondary" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold line-clamp-1">{stream.title}</h3>
                          <p className="text-sm text-muted-foreground">@{stream.streamer?.username}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {filteredStreams.length === 0 && (
          <Card className="glass border-border/20">
            <CardContent className="p-12 text-center">
              <Video className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-orbitron text-xl mb-2">No hay streams disponibles</h3>
              <p className="text-muted-foreground mb-6">Sé el primero en transmitir contenido increíble</p>
              <Button variant="hero" onClick={() => setShowCreateDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Iniciar un Stream
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Gift Catalog Sidebar */}
        <AnimatePresence>
          {selectedStream && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedStream(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-card rounded-xl max-w-lg w-full max-h-[80vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6 border-b border-border">
                  <h2 className="font-orbitron text-xl font-bold">{selectedStream.title}</h2>
                  <p className="text-muted-foreground">@{selectedStream.streamer?.username}</p>
                </div>
                
                <div className="p-6">
                  <h3 className="font-orbitron text-lg mb-4 flex items-center gap-2">
                    <Gift className="w-5 h-5 text-primary" />
                    Enviar Regalo
                  </h3>
                  
                  <div className="grid grid-cols-3 gap-3 max-h-64 overflow-y-auto">
                    {gifts.map((gift) => (
                      <button
                        key={gift.id}
                        onClick={() => handleSendGift(gift, selectedStream)}
                        className="p-3 rounded-xl border border-border/50 hover:border-primary/50 transition-all text-center group"
                      >
                        <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                          {gift.icon_url || '🎁'}
                        </div>
                        <p className="text-sm font-medium line-clamp-1">{gift.name}</p>
                        <p className="text-xs text-primary font-orbitron">{gift.price_coins} 🪙</p>
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Tu balance:</span>
                    <span className="font-orbitron font-bold text-primary">
                      {coinsWallet?.balance_coins || 0} 🪙
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
