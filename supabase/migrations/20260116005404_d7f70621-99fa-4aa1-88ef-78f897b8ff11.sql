-- Fix security issues: Update RLS policies to be more restrictive

-- 1. Fix profiles: Only authenticated users can view profiles
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Authenticated users can view profiles" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 2. Fix avatars: Only authenticated users can view avatars
DROP POLICY IF EXISTS "Users can view all avatars" ON public.avatars;
CREATE POLICY "Authenticated users can view avatars" 
ON public.avatars 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 3. Fix xr_sessions: Users can only view their own sessions or sessions in worlds they're in
DROP POLICY IF EXISTS "Users can view active sessions" ON public.xr_sessions;
CREATE POLICY "Users can view own sessions" 
ON public.xr_sessions 
FOR SELECT 
USING (auth.uid() = user_id);

-- 4. Fix social_connections: Users can only view their own connections or public connections
DROP POLICY IF EXISTS "View connections" ON public.social_connections;
CREATE POLICY "View own connections" 
ON public.social_connections 
FOR SELECT 
USING (auth.uid() = follower_id OR auth.uid() = following_id);

-- 5. Fix scene_assets: Only view assets for public worlds or owned worlds
DROP POLICY IF EXISTS "View scene assets" ON public.scene_assets;
CREATE POLICY "View scene assets for accessible worlds" 
ON public.scene_assets 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM scenes s
  JOIN worlds w ON s.world_id = w.id
  WHERE s.id = scene_assets.scene_id 
  AND (w.is_public = true OR w.owner_id = auth.uid())
));

-- 6. Fix artworks: Authenticated users only
DROP POLICY IF EXISTS "View artworks" ON public.artworks;
CREATE POLICY "Authenticated users can view artworks" 
ON public.artworks 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 7. Fix group_members: Only view members of groups you're in or public groups
DROP POLICY IF EXISTS "View group members" ON public.group_members;
CREATE POLICY "View accessible group members" 
ON public.group_members 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM groups g
  WHERE g.id = group_members.group_id 
  AND (g.is_public = true OR EXISTS (
    SELECT 1 FROM group_members gm 
    WHERE gm.group_id = g.id AND gm.user_id = auth.uid()
  ))
));

-- 8. Fix post_reactions: Only authenticated users
DROP POLICY IF EXISTS "View reactions" ON public.post_reactions;
CREATE POLICY "Authenticated users can view reactions" 
ON public.post_reactions 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 9. Add DELETE policy for chat_messages
CREATE POLICY "Users can delete own messages" 
ON public.chat_messages 
FOR DELETE 
USING (auth.uid() = sender_id);

-- 10. Add DELETE policy for conversations (owner or member)
CREATE POLICY "Members can delete conversations" 
ON public.conversations 
FOR DELETE 
USING (
  owner_id = auth.uid() OR 
  EXISTS (
    SELECT 1 FROM conversation_members 
    WHERE conversation_id = id AND user_id = auth.uid() AND role = 'owner'
  )
);

-- 11. Add moderator policies for global_posts
CREATE POLICY "Moderators can update any post" 
ON public.global_posts 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'moderator')
));

CREATE POLICY "Moderators can delete any post" 
ON public.global_posts 
FOR DELETE 
USING (EXISTS (
  SELECT 1 FROM profiles 
  WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'moderator')
) OR auth.uid() = author_id);

-- 12. Add UPDATE policy for media_files
CREATE POLICY "Owners can update media files" 
ON public.media_files 
FOR UPDATE 
USING (auth.uid() = owner_id);

-- 13. Create streaming tables
CREATE TABLE public.live_streams (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  streamer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'ended', 'archived')),
  viewer_count INTEGER DEFAULT 0,
  max_viewers INTEGER DEFAULT 0,
  stream_key TEXT UNIQUE,
  ingest_url TEXT,
  playback_url TEXT,
  category TEXT,
  tags TEXT[],
  is_mature BOOLEAN DEFAULT false,
  chat_enabled BOOLEAN DEFAULT true,
  gifts_enabled BOOLEAN DEFAULT true,
  membership_required membership_tier DEFAULT 'free',
  world_id UUID REFERENCES public.worlds(id),
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  total_gifts_value NUMERIC DEFAULT 0,
  total_gifts_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Gift catalog
CREATE TABLE public.gift_catalog (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  animation_url TEXT,
  price_coins INTEGER NOT NULL,
  category TEXT NOT NULL DEFAULT 'standard' CHECK (category IN ('standard', 'premium', 'ceremonial', 'xr_massive')),
  xr_effect_id TEXT,
  creator_share_pct NUMERIC DEFAULT 50,
  tamv_share_pct NUMERIC DEFAULT 50,
  is_active BOOLEAN DEFAULT true,
  tier_required membership_tier DEFAULT 'free',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- User coins wallet
CREATE TABLE public.coins_wallets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  balance_coins INTEGER DEFAULT 0,
  total_purchased INTEGER DEFAULT 0,
  total_spent INTEGER DEFAULT 0,
  total_received INTEGER DEFAULT 0,
  preferred_currency TEXT DEFAULT 'USD',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Gift transactions
CREATE TABLE public.gift_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stream_id UUID NOT NULL REFERENCES public.live_streams(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id),
  receiver_id UUID NOT NULL REFERENCES public.profiles(id),
  gift_id UUID NOT NULL REFERENCES public.gift_catalog(id),
  quantity INTEGER DEFAULT 1,
  coins_spent INTEGER NOT NULL,
  fiat_value NUMERIC,
  fx_rate NUMERIC,
  message TEXT,
  xr_effect_triggered BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Coin purchase history
CREATE TABLE public.coin_purchases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  coins_amount INTEGER NOT NULL,
  fiat_amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  payment_method TEXT,
  payment_provider TEXT,
  payment_id TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Stream chat messages
CREATE TABLE public.stream_chat (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stream_id UUID NOT NULL REFERENCES public.live_streams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  message TEXT NOT NULL,
  message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'gift', 'system', 'mod')),
  gift_transaction_id UUID REFERENCES public.gift_transactions(id),
  is_highlighted BOOLEAN DEFAULT false,
  is_pinned BOOLEAN DEFAULT false,
  is_deleted BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Stream viewers
CREATE TABLE public.stream_viewers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stream_id UUID NOT NULL REFERENCES public.live_streams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  left_at TIMESTAMP WITH TIME ZONE,
  watch_duration_seconds INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  UNIQUE(stream_id, user_id)
);

-- Enable RLS on all new tables
ALTER TABLE public.live_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coins_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coin_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stream_chat ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stream_viewers ENABLE ROW LEVEL SECURITY;

-- RLS Policies for streaming tables
-- Live streams: Anyone authenticated can view live/scheduled streams
CREATE POLICY "View live streams" ON public.live_streams FOR SELECT USING (auth.uid() IS NOT NULL AND status IN ('live', 'scheduled'));
CREATE POLICY "Streamers manage own streams" ON public.live_streams FOR ALL USING (auth.uid() = streamer_id);

-- Gift catalog: Everyone authenticated can view active gifts
CREATE POLICY "View active gifts" ON public.gift_catalog FOR SELECT USING (auth.uid() IS NOT NULL AND is_active = true);

-- Coins wallets: Users can only view and manage their own wallet
CREATE POLICY "View own wallet" ON public.coins_wallets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Manage own wallet" ON public.coins_wallets FOR ALL USING (auth.uid() = user_id);

-- Gift transactions: Users can view their sent/received gifts
CREATE POLICY "View own gift transactions" ON public.gift_transactions FOR SELECT 
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Create gift transactions" ON public.gift_transactions FOR INSERT 
WITH CHECK (auth.uid() = sender_id);

-- Coin purchases: Users can only view their own purchases
CREATE POLICY "View own purchases" ON public.coin_purchases FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Create purchases" ON public.coin_purchases FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Stream chat: Anyone in stream can view and send
CREATE POLICY "View stream chat" ON public.stream_chat FOR SELECT 
USING (auth.uid() IS NOT NULL AND NOT is_deleted);
CREATE POLICY "Send chat messages" ON public.stream_chat FOR INSERT 
WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Delete own chat" ON public.stream_chat FOR UPDATE 
USING (auth.uid() = user_id);

-- Stream viewers: Users can manage their own viewer status
CREATE POLICY "View stream viewers" ON public.stream_viewers FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Manage own viewer status" ON public.stream_viewers FOR ALL USING (auth.uid() = user_id);

-- Enable realtime for streaming
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_streams;
ALTER PUBLICATION supabase_realtime ADD TABLE public.stream_chat;
ALTER PUBLICATION supabase_realtime ADD TABLE public.gift_transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.stream_viewers;

-- Create trigger to init coins wallet when user is created
CREATE OR REPLACE FUNCTION public.init_coins_wallet()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.coins_wallets (user_id) VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_profile_created_init_wallet
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.init_coins_wallet();

-- Add some default gifts to catalog
INSERT INTO public.gift_catalog (name, description, price_coins, category, creator_share_pct, tamv_share_pct) VALUES
('Ankh', 'Símbolo de vida eterna', 10, 'standard', 50, 50),
('Escarabajo Dorado', 'Protección y buena suerte', 50, 'standard', 50, 50),
('Ojo de Horus', 'Protección divina', 100, 'premium', 55, 45),
('Pirámide de Luz', 'Ilumina el stream con energía ancestral', 250, 'premium', 55, 45),
('Fénix Renaciente', 'Activa efectos de fuego XR', 500, 'ceremonial', 60, 40),
('Portal Cósmico', 'Abre un portal dimensional en el stream', 1000, 'xr_massive', 60, 40),
('Corona de Faraón', 'Regalo máximo de realeza', 5000, 'xr_massive', 65, 35);