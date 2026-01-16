import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Send, Image, Heart, MessageCircle, Share2, MoreHorizontal,
  Loader2, Globe, Users, TrendingUp, Sparkles, X, User
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Post {
  id: string;
  content: string;
  created_at: string;
  author_id: string;
  like_count: number;
  comment_count: number;
  share_count: number;
  media_urls: any;
  tags: string[];
  visibility: string;
  author?: {
    username: string;
    display_name: string;
    avatar_url: string;
    membership: string;
  };
}

const TABS = [
  { id: 'for-you', label: 'Para Ti', icon: Sparkles },
  { id: 'following', label: 'Siguiendo', icon: Users },
  { id: 'trending', label: 'Tendencias', icon: TrendingUp },
];

export default function Feed() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [activeTab, setActiveTab] = useState('for-you');
  const [showComposer, setShowComposer] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchPosts();
      
      // Subscribe to realtime updates
      const channel = supabase
        .channel('global_posts_changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'global_posts' },
          () => fetchPosts()
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('global_posts')
        .select('*')
        .eq('visibility', 'public')
        .eq('moderation_status', 'approved')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      // Fetch author profiles separately
      if (data && data.length > 0) {
        const authorIds = [...new Set(data.map(p => p.author_id))];
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, username, display_name, avatar_url, membership')
          .in('id', authorIds);

        const profileMap = new Map(profiles?.map(p => [p.id, p]));
        
        const postsWithAuthors = data.map(post => ({
          ...post,
          author: profileMap.get(post.author_id),
        }));

        setPosts(postsWithAuthors);
      } else {
        setPosts([]);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePost = async () => {
    if (!newPostContent.trim() || !user) return;
    
    setPosting(true);
    try {
      const { error } = await supabase
        .from('global_posts')
        .insert({
          author_id: user.id,
          content: newPostContent.trim(),
          visibility: 'public',
          moderation_status: 'approved',
        });

      if (error) throw error;

      setNewPostContent('');
      setShowComposer(false);
      toast({
        title: "¡Publicado!",
        description: "Tu post ha sido compartido en el muro global.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo publicar el post",
        variant: "destructive",
      });
    } finally {
      setPosting(false);
    }
  };

  const handleLike = async (postId: string, currentLikes: number) => {
    try {
      // Simple like toggle - in production you'd track user likes
      await supabase
        .from('global_posts')
        .update({ like_count: currentLikes + 1 })
        .eq('id', postId);
      
      setPosts(prev => prev.map(p => 
        p.id === postId ? { ...p, like_count: p.like_count + 1 } : p
      ));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Ahora';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    return date.toLocaleDateString();
  };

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
      
      <main className="container mx-auto px-4 pt-24 pb-12 max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <div className="flex items-center gap-2">
            <Globe className="w-6 h-6 text-primary" />
            <h1 className="font-orbitron text-2xl font-bold">Muro Global</h1>
          </div>
          <Button
            variant="hero"
            size="sm"
            onClick={() => setShowComposer(!showComposer)}
          >
            {showComposer ? <X className="w-4 h-4" /> : <Send className="w-4 h-4" />}
          </Button>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {TABS.map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab(tab.id)}
              className={activeTab === tab.id ? 'bg-primary/20 text-primary' : ''}
            >
              <tab.icon className="w-4 h-4 mr-2" />
              {tab.label}
            </Button>
          ))}
        </div>

        {/* Composer */}
        <AnimatePresence>
          {showComposer && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <Card className="glass border-primary/20">
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center shrink-0">
                      {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <User className="w-5 h-5 text-primary" />
                      )}
                    </div>
                    <div className="flex-1">
                      <Textarea
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                        placeholder="¿Qué está pasando en tu universo?"
                        className="bg-transparent border-none resize-none focus-visible:ring-0 p-0 text-lg"
                        rows={3}
                        maxLength={500}
                      />
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/30">
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" className="text-primary">
                            <Image className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-muted-foreground">
                            {newPostContent.length}/500
                          </span>
                          <Button
                            variant="hero"
                            size="sm"
                            onClick={handlePost}
                            disabled={!newPostContent.trim() || posting}
                          >
                            {posting ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              'Publicar'
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Posts Feed */}
        <div className="space-y-4">
          {posts.length === 0 ? (
            <Card className="glass border-border/20">
              <CardContent className="p-8 text-center">
                <Globe className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-orbitron text-lg mb-2">El muro está vacío</h3>
                <p className="text-muted-foreground mb-4">Sé el primero en publicar algo increíble</p>
                <Button variant="hero" onClick={() => setShowComposer(true)}>
                  Crear Post
                </Button>
              </CardContent>
            </Card>
          ) : (
            posts.map((post, idx) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="glass border-border/20 hover:border-primary/20 transition-colors">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center">
                          {post.author?.avatar_url ? (
                            <img src={post.author.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                          ) : (
                            <User className="w-5 h-5 text-primary" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">
                              {post.author?.display_name || 'Usuario'}
                            </span>
                            {post.author?.membership && post.author.membership !== 'free' && (
                              <Badge variant="celestial" className="text-xs px-1.5 py-0">
                                {post.author.membership.toUpperCase()}
                              </Badge>
                            )}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            @{post.author?.username || 'unknown'} · {formatDate(post.created_at)}
                          </span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="whitespace-pre-wrap mb-4">{post.content}</p>
                    
                    {post.tags && post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {post.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-3 border-t border-border/30">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-muted-foreground hover:text-red-500"
                        onClick={() => handleLike(post.id, post.like_count)}
                      >
                        <Heart className="w-4 h-4 mr-1" />
                        {post.like_count || 0}
                      </Button>
                      <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-secondary">
                        <MessageCircle className="w-4 h-4 mr-1" />
                        {post.comment_count || 0}
                      </Button>
                      <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                        <Share2 className="w-4 h-4 mr-1" />
                        {post.share_count || 0}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
