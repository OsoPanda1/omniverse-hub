import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, Search, Filter, Grid, List, Heart, Eye,
  Download, Star, Plus, Tag, Sparkles, Box, Layers,
  Music, Palette, User, ChevronDown, X, ShoppingCart, Gavel
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/Navbar';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface Listing {
  id: string;
  seller_id: string;
  title: string;
  description: string | null;
  category: string;
  subcategory: string | null;
  price_coins: number;
  price_usd: number | null;
  is_auction: boolean;
  auction_end_time: string | null;
  current_bid: number;
  thumbnail_url: string | null;
  preview_urls: unknown;
  tags: string[] | null;
  license_type: string;
  is_featured: boolean;
  view_count: number;
  like_count: number;
  sale_count: number;
  status: string;
  created_at: string;
  seller?: { display_name: string; avatar_url: string };
}

const categories = [
  { id: 'all', label: 'Todos', icon: Layers },
  { id: 'asset', label: '3D Assets', icon: Box },
  { id: 'scene', label: 'Escenas XR', icon: Sparkles },
  { id: 'avatar', label: 'Avatares', icon: User },
  { id: 'audio', label: 'Audio', icon: Music },
  { id: 'nft', label: 'NFTs', icon: Palette },
];

export default function Marketplace() {
  const { user, coinsWallet } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    fetchListings();
    if (user) {
      fetchFavorites();
    }
  }, [selectedCategory, sortBy, user]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('marketplace_listings')
        .select('*')
        .eq('status', 'active')
        .eq('visibility', 'public');

      if (selectedCategory !== 'all') {
        query = query.eq('category', selectedCategory);
      }

      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'popular':
          query = query.order('view_count', { ascending: false });
          break;
        case 'price_low':
          query = query.order('price_coins', { ascending: true });
          break;
        case 'price_high':
          query = query.order('price_coins', { ascending: false });
          break;
      }

      const { data, error } = await query.limit(50);

      if (error) throw error;
      setListings(data || []);
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('marketplace_favorites')
        .select('listing_id')
        .eq('user_id', user.id);

      if (error) throw error;
      setFavorites(data?.map((f) => f.listing_id) || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
  };

  const toggleFavorite = async (listingId: string) => {
    if (!user) {
      navigate('/auth');
      return;
    }

    try {
      if (favorites.includes(listingId)) {
        await supabase
          .from('marketplace_favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('listing_id', listingId);
        setFavorites((prev) => prev.filter((id) => id !== listingId));
        toast.success('Eliminado de favoritos');
      } else {
        await supabase.from('marketplace_favorites').insert({
          user_id: user.id,
          listing_id: listingId,
        });
        setFavorites((prev) => [...prev, listingId]);
        toast.success('Añadido a favoritos');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const purchaseListing = async (listing: Listing) => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (!coinsWallet || coinsWallet.balance_coins < listing.price_coins) {
      toast.error('Saldo insuficiente de TAMV Coins');
      return;
    }

    try {
      // Deduct coins
      await supabase
        .from('coins_wallets')
        .update({
          balance_coins: coinsWallet.balance_coins - listing.price_coins,
        })
        .eq('user_id', user.id);

      // Create purchase record
      const platformFee = Math.floor(listing.price_coins * 0.4); // 40% platform fee
      const sellerRevenue = listing.price_coins - platformFee;

      await supabase.from('marketplace_purchases').insert({
        listing_id: listing.id,
        buyer_id: user.id,
        seller_id: listing.seller_id,
        price_paid: listing.price_coins,
        platform_fee: platformFee,
        seller_revenue: sellerRevenue,
      });

      // Update listing sale count
      await supabase
        .from('marketplace_listings')
        .update({ sale_count: listing.sale_count + 1 })
        .eq('id', listing.id);

      toast.success('¡Compra exitosa!');
      setSelectedListing(null);
    } catch (error) {
      console.error('Error purchasing:', error);
      toast.error('Error al procesar la compra');
    }
  };

  const filteredListings = listings.filter((listing) => {
    const matchesSearch =
      listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      listing.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPrice =
      listing.price_coins >= priceRange[0] && listing.price_coins <= priceRange[1];
    return matchesSearch && matchesPrice;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-12 container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-orbitron font-bold mb-4">
            <span className="text-gradient-gold">Marketplace</span>
            <span className="text-gradient-cyan ml-2">TAMV</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Descubre y adquiere assets 3D, escenas XR, avatares y NFTs únicos creados por la comunidad
          </p>
        </motion.div>

        {/* Search & Filters Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-xl p-4 mb-8"
        >
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Buscar assets, escenas, avatares..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Category Select */}
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    <div className="flex items-center gap-2">
                      <cat.icon className="w-4 h-4" />
                      {cat.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Más recientes</SelectItem>
                <SelectItem value="popular">Más populares</SelectItem>
                <SelectItem value="price_low">Precio: menor a mayor</SelectItem>
                <SelectItem value="price_high">Precio: mayor a menor</SelectItem>
              </SelectContent>
            </Select>

            {/* View Mode */}
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="w-5 h-5" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('list')}
              >
                <List className="w-5 h-5" />
              </Button>
            </div>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filtros
            </Button>
          </div>

          {/* Expanded Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-4 pt-4 border-t border-border/50"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Rango de precio (Coins)</label>
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      min={0}
                      max={10000}
                      step={100}
                    />
                    <div className="flex justify-between text-sm text-muted-foreground mt-2">
                      <span>{priceRange[0]} coins</span>
                      <span>{priceRange[1]} coins</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Tipo de licencia</label>
                    <Select defaultValue="all">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todas</SelectItem>
                        <SelectItem value="personal">Personal</SelectItem>
                        <SelectItem value="commercial">Comercial</SelectItem>
                        <SelectItem value="exclusive">Exclusiva</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button variant="outline" onClick={() => {
                      setPriceRange([0, 10000]);
                      setSearchQuery('');
                    }}>
                      Limpiar filtros
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
              className="flex items-center gap-2"
            >
              <cat.icon className="w-4 h-4" />
              {cat.label}
            </Button>
          ))}
        </div>

        {/* Featured Section */}
        {listings.some((l) => l.is_featured) && (
          <div className="mb-12">
            <h2 className="text-2xl font-orbitron font-bold mb-6 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary" />
              Destacados
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings
                .filter((l) => l.is_featured)
                .slice(0, 3)
                .map((listing) => (
                  <FeaturedCard
                    key={listing.id}
                    listing={listing}
                    isFavorite={favorites.includes(listing.id)}
                    onFavorite={() => toggleFavorite(listing.id)}
                    onClick={() => setSelectedListing(listing)}
                  />
                ))}
            </div>
          </div>
        )}

        {/* Listings Grid/List */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="glass rounded-xl p-4 animate-pulse">
                <div className="aspect-square bg-muted rounded-lg mb-4" />
                <div className="h-4 bg-muted rounded mb-2" />
                <div className="h-4 bg-muted rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-medium mb-2">No se encontraron items</h3>
            <p>Intenta con otros filtros o categorías</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredListings.map((listing, index) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ListingCard
                  listing={listing}
                  isFavorite={favorites.includes(listing.id)}
                  onFavorite={() => toggleFavorite(listing.id)}
                  onClick={() => setSelectedListing(listing)}
                />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredListings.map((listing, index) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ListingRow
                  listing={listing}
                  isFavorite={favorites.includes(listing.id)}
                  onFavorite={() => toggleFavorite(listing.id)}
                  onClick={() => setSelectedListing(listing)}
                />
              </motion.div>
            ))}
          </div>
        )}

        {/* Sell CTA */}
        {user && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-16 text-center"
          >
            <Card className="glass border-primary/30 max-w-2xl mx-auto">
              <CardContent className="pt-8 pb-8">
                <Sparkles className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-2xl font-orbitron font-bold mb-2">¿Eres creador?</h3>
                <p className="text-muted-foreground mb-6">
                  Vende tus assets 3D, escenas XR y NFTs en el marketplace de TAMV
                </p>
                <Button variant="hero" size="lg">
                  <Plus className="w-5 h-5 mr-2" />
                  Publicar un item
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </main>

      {/* Listing Detail Modal */}
      <AnimatePresence>
        {selectedListing && (
          <ListingDetailModal
            listing={selectedListing}
            onClose={() => setSelectedListing(null)}
            onPurchase={() => purchaseListing(selectedListing)}
            userBalance={coinsWallet?.balance_coins || 0}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ListingCard({
  listing,
  isFavorite,
  onFavorite,
  onClick,
}: {
  listing: Listing;
  isFavorite: boolean;
  onFavorite: () => void;
  onClick: () => void;
}) {
  return (
    <Card className="glass overflow-hidden group cursor-pointer" onClick={onClick}>
      <div className="relative aspect-square">
        {listing.thumbnail_url ? (
          <img
            src={listing.thumbnail_url}
            alt={listing.title}
            className="w-full h-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
            <Box className="w-16 h-16 text-muted-foreground" />
          </div>
        )}
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex gap-2">
          {listing.is_auction && (
            <Badge variant="destructive" className="flex items-center gap-1">
              <Gavel className="w-3 h-3" />
              Subasta
            </Badge>
          )}
          {listing.is_featured && (
            <Badge variant="default" className="bg-primary">
              <Sparkles className="w-3 h-3 mr-1" />
              Destacado
            </Badge>
          )}
        </div>

        {/* Favorite Button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-background/50 hover:bg-background/80"
          onClick={(e) => {
            e.stopPropagation();
            onFavorite();
          }}
        >
          <Heart
            className={`w-5 h-5 ${isFavorite ? 'fill-destructive text-destructive' : ''}`}
          />
        </Button>

        {/* Quick Actions */}
        <div className="absolute bottom-2 left-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="secondary" size="sm" className="flex-1">
            <Eye className="w-4 h-4 mr-1" />
            Vista previa
          </Button>
        </div>
      </div>
      
      <CardContent className="p-4">
        <h3 className="font-medium truncate mb-1">{listing.title}</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-primary font-bold">
            <Tag className="w-4 h-4" />
            {listing.price_coins.toLocaleString()} coins
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {listing.view_count}
            </span>
            <span className="flex items-center gap-1">
              <Heart className="w-3 h-3" />
              {listing.like_count}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function FeaturedCard({
  listing,
  isFavorite,
  onFavorite,
  onClick,
}: {
  listing: Listing;
  isFavorite: boolean;
  onFavorite: () => void;
  onClick: () => void;
}) {
  return (
    <Card
      className="glass overflow-hidden cursor-pointer border-primary/30 hover:border-primary/60 transition-colors"
      onClick={onClick}
    >
      <div className="relative aspect-video">
        {listing.thumbnail_url ? (
          <img
            src={listing.thumbnail_url}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center">
            <Box className="w-20 h-20 text-muted-foreground" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        <Badge className="absolute top-3 left-3 bg-primary">
          <Sparkles className="w-3 h-3 mr-1" />
          Destacado
        </Badge>
      </div>
      <CardContent className="p-4">
        <h3 className="font-orbitron font-bold text-lg mb-2">{listing.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {listing.description}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-primary font-bold text-xl">
            <Tag className="w-5 h-5" />
            {listing.price_coins.toLocaleString()}
          </div>
          <Button variant="hero" size="sm">
            Comprar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ListingRow({
  listing,
  isFavorite,
  onFavorite,
  onClick,
}: {
  listing: Listing;
  isFavorite: boolean;
  onFavorite: () => void;
  onClick: () => void;
}) {
  return (
    <Card className="glass overflow-hidden cursor-pointer" onClick={onClick}>
      <div className="flex items-center gap-4 p-4">
        <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden">
          {listing.thumbnail_url ? (
            <img
              src={listing.thumbnail_url}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
              <Box className="w-8 h-8 text-muted-foreground" />
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-medium truncate">{listing.title}</h3>
            {listing.is_featured && (
              <Badge variant="default" className="bg-primary">Destacado</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground line-clamp-1">
            {listing.description}
          </p>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {listing.view_count}
            </span>
            <span className="flex items-center gap-1">
              <Heart className="w-3 h-3" />
              {listing.like_count}
            </span>
            <span className="flex items-center gap-1">
              <Download className="w-3 h-3" />
              {listing.sale_count}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="flex items-center gap-1 text-primary font-bold text-lg">
              <Tag className="w-4 h-4" />
              {listing.price_coins.toLocaleString()}
            </div>
            <span className="text-xs text-muted-foreground">coins</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              onFavorite();
            }}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-destructive text-destructive' : ''}`} />
          </Button>
          <Button variant="hero" size="sm">
            Comprar
          </Button>
        </div>
      </div>
    </Card>
  );
}

function ListingDetailModal({
  listing,
  onClose,
  onPurchase,
  userBalance,
}: {
  listing: Listing;
  onClose: () => void;
  onPurchase: () => void;
  userBalance: number;
}) {
  const canAfford = userBalance >= listing.price_coins;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-4xl glass rounded-xl overflow-hidden max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid md:grid-cols-2 gap-0">
          {/* Image/Preview */}
          <div className="relative aspect-square">
            {listing.thumbnail_url ? (
              <img
                src={listing.thumbnail_url}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center">
                <Box className="w-24 h-24 text-muted-foreground" />
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 bg-background/50"
              onClick={onClose}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Details */}
          <div className="p-6 flex flex-col">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="text-2xl font-orbitron font-bold mb-2">{listing.title}</h2>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{listing.category}</Badge>
                  <Badge variant="outline">{listing.license_type}</Badge>
                </div>
              </div>
            </div>

            <p className="text-muted-foreground mb-6 flex-1">
              {listing.description || 'Sin descripción'}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 rounded-lg bg-card">
                <Eye className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
                <span className="block font-bold">{listing.view_count}</span>
                <span className="text-xs text-muted-foreground">Vistas</span>
              </div>
              <div className="text-center p-3 rounded-lg bg-card">
                <Heart className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
                <span className="block font-bold">{listing.like_count}</span>
                <span className="text-xs text-muted-foreground">Likes</span>
              </div>
              <div className="text-center p-3 rounded-lg bg-card">
                <Download className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
                <span className="block font-bold">{listing.sale_count}</span>
                <span className="text-xs text-muted-foreground">Ventas</span>
              </div>
            </div>

            {/* Tags */}
            {listing.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {listing.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Price & Actions */}
            <div className="border-t border-border/50 pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-sm text-muted-foreground">Precio</span>
                  <div className="flex items-center gap-2 text-2xl font-bold text-primary">
                    <Tag className="w-6 h-6" />
                    {listing.price_coins.toLocaleString()} coins
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm text-muted-foreground">Tu saldo</span>
                  <div className={`font-bold ${canAfford ? 'text-secondary' : 'text-destructive'}`}>
                    {userBalance.toLocaleString()} coins
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1">
                  <Heart className="w-4 h-4 mr-2" />
                  Favorito
                </Button>
                <Button
                  variant="hero"
                  className="flex-1"
                  onClick={onPurchase}
                  disabled={!canAfford}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  {canAfford ? 'Comprar ahora' : 'Saldo insuficiente'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}