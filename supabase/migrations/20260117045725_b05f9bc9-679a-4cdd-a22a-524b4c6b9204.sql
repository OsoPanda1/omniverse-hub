-- =====================================================
-- TAMV COMPLETE SOCIAL & MARKETPLACE SYSTEM
-- Messaging, Groups, Channels, Marketplace, Notifications
-- =====================================================

-- Enable UUID extension if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. MESSAGING SYSTEM - DMs, Groups, Channels
-- =====================================================

-- Group members with roles (extends existing groups table)
ALTER TABLE public.groups ADD COLUMN IF NOT EXISTS settings jsonb DEFAULT '{"allow_media": true, "slow_mode": 0}'::jsonb;
ALTER TABLE public.groups ADD COLUMN IF NOT EXISTS is_channel boolean DEFAULT false;
ALTER TABLE public.groups ADD COLUMN IF NOT EXISTS channel_type text DEFAULT 'public'; -- public, private, broadcast

-- Update group_members with more granular roles
ALTER TABLE public.group_members ADD COLUMN IF NOT EXISTS permissions jsonb DEFAULT '{"can_send_messages": true, "can_send_media": true, "can_invite": false}'::jsonb;
ALTER TABLE public.group_members ADD COLUMN IF NOT EXISTS muted_until timestamptz;
ALTER TABLE public.group_members ADD COLUMN IF NOT EXISTS nickname text;

-- Channel subscribers for broadcast channels
CREATE TABLE IF NOT EXISTS public.channel_subscribers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  channel_id uuid REFERENCES public.groups(id) ON DELETE CASCADE NOT NULL,
  user_id uuid NOT NULL,
  subscribed_at timestamptz NOT NULL DEFAULT now(),
  notifications_enabled boolean DEFAULT true,
  UNIQUE(channel_id, user_id)
);

ALTER TABLE public.channel_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their subscriptions" ON public.channel_subscribers
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can subscribe to public channels" ON public.channel_subscribers
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unsubscribe" ON public.channel_subscribers
  FOR DELETE USING (auth.uid() = user_id);

-- =====================================================
-- 2. NOTIFICATIONS SYSTEM
-- =====================================================

-- Extend notifications table with more fields
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS category text DEFAULT 'general';
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS priority text DEFAULT 'normal'; -- low, normal, high, urgent
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS action_url text;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS expires_at timestamptz;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS read_at timestamptz;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS image_url text;

-- Notification preferences
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL UNIQUE,
  push_enabled boolean DEFAULT true,
  email_enabled boolean DEFAULT false,
  dm_notifications boolean DEFAULT true,
  group_notifications boolean DEFAULT true,
  mention_notifications boolean DEFAULT true,
  gift_notifications boolean DEFAULT true,
  stream_notifications boolean DEFAULT true,
  marketplace_notifications boolean DEFAULT true,
  quiet_hours_start time,
  quiet_hours_end time,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own preferences" ON public.notification_preferences
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences" ON public.notification_preferences
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences" ON public.notification_preferences
  FOR UPDATE USING (auth.uid() = user_id);

-- =====================================================
-- 3. MARKETPLACE FOR 3D ASSETS & NFTs
-- =====================================================

-- Marketplace listings
CREATE TABLE IF NOT EXISTS public.marketplace_listings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id uuid NOT NULL,
  asset_id uuid REFERENCES public.assets_3d(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'asset', -- asset, nft, scene, avatar, audio, plugin
  subcategory text,
  price_coins integer NOT NULL DEFAULT 0,
  price_usd numeric(10,2),
  is_auction boolean DEFAULT false,
  auction_end_time timestamptz,
  min_bid_increment integer DEFAULT 10,
  current_bid integer DEFAULT 0,
  current_bidder_id uuid,
  buy_now_price integer,
  preview_urls jsonb DEFAULT '[]'::jsonb,
  thumbnail_url text,
  model_url text,
  file_format text,
  file_size_bytes bigint,
  tags text[] DEFAULT '{}',
  license_type text DEFAULT 'personal', -- personal, commercial, exclusive
  is_featured boolean DEFAULT false,
  view_count integer DEFAULT 0,
  like_count integer DEFAULT 0,
  sale_count integer DEFAULT 0,
  status text DEFAULT 'active', -- draft, active, sold, expired, removed
  visibility text DEFAULT 'public', -- public, private, unlisted
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.marketplace_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view public active listings" ON public.marketplace_listings
  FOR SELECT USING (status = 'active' AND visibility = 'public');

CREATE POLICY "Sellers can view own listings" ON public.marketplace_listings
  FOR SELECT USING (auth.uid() = seller_id);

CREATE POLICY "Users can create listings" ON public.marketplace_listings
  FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update own listings" ON public.marketplace_listings
  FOR UPDATE USING (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete own listings" ON public.marketplace_listings
  FOR DELETE USING (auth.uid() = seller_id);

-- Marketplace purchases
CREATE TABLE IF NOT EXISTS public.marketplace_purchases (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id uuid REFERENCES public.marketplace_listings(id) ON DELETE SET NULL,
  buyer_id uuid NOT NULL,
  seller_id uuid NOT NULL,
  price_paid integer NOT NULL,
  platform_fee integer DEFAULT 0,
  seller_revenue integer NOT NULL,
  transaction_id uuid REFERENCES public.transactions(id),
  license_key text,
  download_count integer DEFAULT 0,
  max_downloads integer DEFAULT 10,
  status text DEFAULT 'completed', -- pending, completed, refunded, disputed
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.marketplace_purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Buyers can view own purchases" ON public.marketplace_purchases
  FOR SELECT USING (auth.uid() = buyer_id);

CREATE POLICY "Sellers can view sales" ON public.marketplace_purchases
  FOR SELECT USING (auth.uid() = seller_id);

-- Marketplace bids for auctions
CREATE TABLE IF NOT EXISTS public.marketplace_bids (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id uuid REFERENCES public.marketplace_listings(id) ON DELETE CASCADE NOT NULL,
  bidder_id uuid NOT NULL,
  bid_amount integer NOT NULL,
  is_winning boolean DEFAULT false,
  status text DEFAULT 'active', -- active, outbid, won, cancelled
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.marketplace_bids ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view bids on public listings" ON public.marketplace_bids
  FOR SELECT USING (true);

CREATE POLICY "Users can place bids" ON public.marketplace_bids
  FOR INSERT WITH CHECK (auth.uid() = bidder_id);

-- Marketplace favorites/wishlist
CREATE TABLE IF NOT EXISTS public.marketplace_favorites (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  listing_id uuid REFERENCES public.marketplace_listings(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, listing_id)
);

ALTER TABLE public.marketplace_favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own favorites" ON public.marketplace_favorites
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can add favorites" ON public.marketplace_favorites
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove favorites" ON public.marketplace_favorites
  FOR DELETE USING (auth.uid() = user_id);

-- Marketplace reviews
CREATE TABLE IF NOT EXISTS public.marketplace_reviews (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  purchase_id uuid REFERENCES public.marketplace_purchases(id) ON DELETE CASCADE NOT NULL,
  listing_id uuid REFERENCES public.marketplace_listings(id) ON DELETE CASCADE NOT NULL,
  reviewer_id uuid NOT NULL,
  seller_id uuid NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text text,
  helpful_count integer DEFAULT 0,
  response_text text,
  response_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.marketplace_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view reviews" ON public.marketplace_reviews
  FOR SELECT USING (true);

CREATE POLICY "Buyers can create reviews" ON public.marketplace_reviews
  FOR INSERT WITH CHECK (auth.uid() = reviewer_id);

CREATE POLICY "Reviewers can update own reviews" ON public.marketplace_reviews
  FOR UPDATE USING (auth.uid() = reviewer_id OR auth.uid() = seller_id);

-- =====================================================
-- 4. INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_channel_subscribers_channel ON public.channel_subscribers(channel_id);
CREATE INDEX IF NOT EXISTS idx_channel_subscribers_user ON public.channel_subscribers(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(user_id) WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_notifications_created ON public.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_marketplace_listings_status ON public.marketplace_listings(status, visibility);
CREATE INDEX IF NOT EXISTS idx_marketplace_listings_category ON public.marketplace_listings(category);
CREATE INDEX IF NOT EXISTS idx_marketplace_listings_seller ON public.marketplace_listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_listings_featured ON public.marketplace_listings(is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_marketplace_purchases_buyer ON public.marketplace_purchases(buyer_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_bids_listing ON public.marketplace_bids(listing_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_favorites_user ON public.marketplace_favorites(user_id);

-- =====================================================
-- 5. REALTIME SUBSCRIPTIONS
-- =====================================================

ALTER PUBLICATION supabase_realtime ADD TABLE public.channel_subscribers;
ALTER PUBLICATION supabase_realtime ADD TABLE public.marketplace_listings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.marketplace_bids;

-- =====================================================
-- 6. FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to create a notification
CREATE OR REPLACE FUNCTION public.create_notification(
  p_user_id uuid,
  p_type text,
  p_title text,
  p_content text DEFAULT NULL,
  p_data jsonb DEFAULT NULL,
  p_category text DEFAULT 'general',
  p_priority text DEFAULT 'normal',
  p_action_url text DEFAULT NULL,
  p_image_url text DEFAULT NULL
)
RETURNS uuid AS $$
DECLARE
  v_notification_id uuid;
BEGIN
  INSERT INTO public.notifications (
    user_id, type, title, content, data, category, priority, action_url, image_url
  ) VALUES (
    p_user_id, p_type, p_title, p_content, p_data, p_category, p_priority, p_action_url, p_image_url
  ) RETURNING id INTO v_notification_id;
  
  RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to mark notifications as read
CREATE OR REPLACE FUNCTION public.mark_notifications_read(p_notification_ids uuid[])
RETURNS void AS $$
BEGIN
  UPDATE public.notifications 
  SET is_read = true, read_at = now()
  WHERE id = ANY(p_notification_ids) 
  AND user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to get unread notification count
CREATE OR REPLACE FUNCTION public.get_unread_notification_count(p_user_id uuid)
RETURNS integer AS $$
DECLARE
  v_count integer;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM public.notifications
  WHERE user_id = p_user_id AND is_read = false;
  
  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger for marketplace listing updates
CREATE OR REPLACE FUNCTION public.handle_marketplace_listing_update()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS on_marketplace_listing_update ON public.marketplace_listings;
CREATE TRIGGER on_marketplace_listing_update
  BEFORE UPDATE ON public.marketplace_listings
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_marketplace_listing_update();

-- Trigger to notify on new message in group/channel
CREATE OR REPLACE FUNCTION public.notify_group_message()
RETURNS TRIGGER AS $$
DECLARE
  v_group_name text;
  v_sender_name text;
  v_member record;
BEGIN
  -- Get group name
  SELECT name INTO v_group_name FROM public.groups WHERE id = NEW.channel_id;
  
  -- Get sender name
  SELECT display_name INTO v_sender_name FROM public.profiles WHERE id = NEW.sender_id;
  
  -- Notify all group members except sender
  FOR v_member IN 
    SELECT user_id FROM public.group_members 
    WHERE group_id = NEW.channel_id AND user_id != NEW.sender_id
  LOOP
    PERFORM public.create_notification(
      v_member.user_id,
      'group_message',
      'Nuevo mensaje en ' || COALESCE(v_group_name, 'grupo'),
      LEFT(NEW.content, 100),
      jsonb_build_object('message_id', NEW.id, 'group_id', NEW.channel_id, 'sender_id', NEW.sender_id),
      'messaging',
      'normal',
      '/messages/' || NEW.channel_id::text
    );
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;