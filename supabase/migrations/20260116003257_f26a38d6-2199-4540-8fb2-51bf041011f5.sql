-- =============================================
-- TAMV Social Chat System Enhancement
-- Conversations, Global Posts, Media, Permissions
-- =============================================

-- Create conversations table for DM and group chats
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'dm' CHECK (type IN ('dm', 'group', 'channel')),
  title TEXT,
  owner_id UUID,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  last_message_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create conversation memberships
CREATE TABLE IF NOT EXISTS public.conversation_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role TEXT DEFAULT 'member' CHECK (role IN ('member', 'moderator', 'owner')),
  is_muted BOOLEAN DEFAULT false,
  is_blocked BOOLEAN DEFAULT false,
  last_read_at TIMESTAMP WITH TIME ZONE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(conversation_id, user_id)
);

-- Create chat messages table (enhanced from existing messages)
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  content TEXT,
  message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'audio', 'video', 'file', 'system')),
  media_url TEXT,
  media_metadata JSONB DEFAULT '{}'::jsonb,
  reply_to_id UUID REFERENCES public.chat_messages(id),
  is_edited BOOLEAN DEFAULT false,
  is_deleted BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create global posts table (muro global)
CREATE TABLE IF NOT EXISTS public.global_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID NOT NULL,
  content TEXT NOT NULL,
  media_urls JSONB DEFAULT '[]'::jsonb,
  tags TEXT[] DEFAULT '{}',
  visibility TEXT DEFAULT 'visible' CHECK (visibility IN ('pending', 'visible', 'limited', 'hidden')),
  like_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  share_count INTEGER DEFAULT 0,
  is_pinned BOOLEAN DEFAULT false,
  moderation_status TEXT DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'flagged')),
  moderation_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create post comments
CREATE TABLE IF NOT EXISTS public.post_comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID NOT NULL REFERENCES public.global_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES public.post_comments(id),
  like_count INTEGER DEFAULT 0,
  is_deleted BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create post reactions (likes, etc)
CREATE TABLE IF NOT EXISTS public.post_reactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID NOT NULL REFERENCES public.global_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  reaction_type TEXT DEFAULT 'like' CHECK (reaction_type IN ('like', 'love', 'celebrate', 'support', 'insightful')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(post_id, user_id)
);

-- Create media files table for uploads
CREATE TABLE IF NOT EXISTS public.media_files (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('image', 'video', 'audio', 'file')),
  storage_path TEXT NOT NULL,
  file_name TEXT,
  mime_type TEXT,
  file_size BIGINT,
  duration_seconds INTEGER,
  thumbnail_url TEXT,
  processing_status TEXT DEFAULT 'ready' CHECK (processing_status IN ('uploading', 'processing', 'ready', 'failed')),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create user blocks table
CREATE TABLE IF NOT EXISTS public.user_blocks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  blocker_id UUID NOT NULL,
  blocked_id UUID NOT NULL,
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(blocker_id, blocked_id)
);

-- Create user permissions table for RBAC
CREATE TABLE IF NOT EXISTS public.user_permissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  can_dm BOOLEAN DEFAULT true,
  can_join_group BOOLEAN DEFAULT true,
  can_create_group BOOLEAN DEFAULT false,
  can_create_channel BOOLEAN DEFAULT false,
  can_post_global BOOLEAN DEFAULT true,
  can_upload_image BOOLEAN DEFAULT true,
  can_upload_video BOOLEAN DEFAULT true,
  can_upload_audio BOOLEAN DEFAULT true,
  can_moderate BOOLEAN DEFAULT false,
  daily_post_limit INTEGER DEFAULT 10,
  max_file_size_mb INTEGER DEFAULT 50,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for conversations
CREATE POLICY "View own conversations" ON public.conversations FOR SELECT
USING (EXISTS (SELECT 1 FROM conversation_members WHERE conversation_id = id AND user_id = auth.uid()));

CREATE POLICY "Create conversations" ON public.conversations FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Update own conversations" ON public.conversations FOR UPDATE
USING (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM conversation_members WHERE conversation_id = id AND user_id = auth.uid() AND role = 'owner'));

-- RLS Policies for conversation_members
CREATE POLICY "View conversation members" ON public.conversation_members FOR SELECT
USING (EXISTS (SELECT 1 FROM conversation_members cm WHERE cm.conversation_id = conversation_id AND cm.user_id = auth.uid()));

CREATE POLICY "Manage own membership" ON public.conversation_members FOR ALL
USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM conversations c WHERE c.id = conversation_id AND c.owner_id = auth.uid()));

-- RLS Policies for chat_messages
CREATE POLICY "View conversation messages" ON public.chat_messages FOR SELECT
USING (EXISTS (SELECT 1 FROM conversation_members WHERE conversation_id = chat_messages.conversation_id AND user_id = auth.uid()));

CREATE POLICY "Send messages" ON public.chat_messages FOR INSERT
WITH CHECK (sender_id = auth.uid() AND EXISTS (SELECT 1 FROM conversation_members WHERE conversation_id = chat_messages.conversation_id AND user_id = auth.uid() AND NOT is_blocked));

CREATE POLICY "Edit own messages" ON public.chat_messages FOR UPDATE
USING (sender_id = auth.uid());

-- RLS Policies for global_posts
CREATE POLICY "View visible posts" ON public.global_posts FOR SELECT
USING (visibility = 'visible' OR author_id = auth.uid());

CREATE POLICY "Create own posts" ON public.global_posts FOR INSERT
WITH CHECK (author_id = auth.uid());

CREATE POLICY "Update own posts" ON public.global_posts FOR UPDATE
USING (author_id = auth.uid());

CREATE POLICY "Delete own posts" ON public.global_posts FOR DELETE
USING (author_id = auth.uid());

-- RLS Policies for post_comments
CREATE POLICY "View comments" ON public.post_comments FOR SELECT
USING (EXISTS (SELECT 1 FROM global_posts gp WHERE gp.id = post_id AND (gp.visibility = 'visible' OR gp.author_id = auth.uid())));

CREATE POLICY "Create comments" ON public.post_comments FOR INSERT
WITH CHECK (author_id = auth.uid());

CREATE POLICY "Update own comments" ON public.post_comments FOR UPDATE
USING (author_id = auth.uid());

-- RLS Policies for post_reactions
CREATE POLICY "View reactions" ON public.post_reactions FOR SELECT
USING (true);

CREATE POLICY "Manage own reactions" ON public.post_reactions FOR ALL
USING (user_id = auth.uid());

-- RLS Policies for media_files
CREATE POLICY "View own media" ON public.media_files FOR SELECT
USING (owner_id = auth.uid());

CREATE POLICY "Upload media" ON public.media_files FOR INSERT
WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Delete own media" ON public.media_files FOR DELETE
USING (owner_id = auth.uid());

-- RLS Policies for user_blocks
CREATE POLICY "Manage own blocks" ON public.user_blocks FOR ALL
USING (blocker_id = auth.uid());

-- RLS Policies for user_permissions
CREATE POLICY "View own permissions" ON public.user_permissions FOR SELECT
USING (user_id = auth.uid());

-- Create function to initialize permissions on user creation
CREATE OR REPLACE FUNCTION public.init_user_permissions()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_permissions (user_id, can_create_group, can_create_channel, can_moderate)
  VALUES (
    NEW.id,
    NEW.role IN ('creator', 'moderator', 'admin'),
    NEW.role IN ('creator', 'moderator', 'admin'),
    NEW.role IN ('moderator', 'admin')
  )
  ON CONFLICT (user_id) DO UPDATE SET
    can_create_group = NEW.role IN ('creator', 'moderator', 'admin'),
    can_create_channel = NEW.role IN ('creator', 'moderator', 'admin'),
    can_moderate = NEW.role IN ('moderator', 'admin'),
    updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for permissions
DROP TRIGGER IF EXISTS on_profile_role_change ON public.profiles;
CREATE TRIGGER on_profile_role_change
AFTER INSERT OR UPDATE OF role ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.init_user_permissions();

-- Enable realtime for chat
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.global_posts;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_chat_messages_conversation ON public.chat_messages(conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversation_members_user ON public.conversation_members(user_id);
CREATE INDEX IF NOT EXISTS idx_global_posts_author ON public.global_posts(author_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_global_posts_visibility ON public.global_posts(visibility, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_post_comments_post ON public.post_comments(post_id, created_at DESC);