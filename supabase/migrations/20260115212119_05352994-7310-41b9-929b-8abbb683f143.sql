-- =============================================
-- TAMV MD-X4 DATABASE SCHEMA
-- 7 Capas Federadas + MSR Blockchain
-- =============================================

-- =============================================
-- ENUMS Y TIPOS
-- =============================================

CREATE TYPE user_role AS ENUM ('user', 'creator', 'moderator', 'institution', 'node', 'admin');
CREATE TYPE membership_tier AS ENUM ('free', 'premium', 'vip', 'elite', 'celestial', 'enterprise');
CREATE TYPE event_type AS ENUM ('identity', 'social', 'economic', 'academic', 'world', 'ai', 'system');
CREATE TYPE event_status AS ENUM ('pending', 'processed', 'verified', 'failed');
CREATE TYPE world_status AS ENUM ('draft', 'active', 'archived', 'suspended');
CREATE TYPE asset_type AS ENUM ('model_3d', 'texture', 'animation', 'audio', 'script', 'scene');
CREATE TYPE transaction_type AS ENUM ('purchase', 'subscription', 'gift', 'lottery', 'royalty', 'withdrawal');
CREATE TYPE transaction_status AS ENUM ('pending', 'completed', 'failed', 'refunded');

-- =============================================
-- CAPA 1: FEDERADO DE IDENTIDAD Y PRESENCIA
-- =============================================

-- Perfiles de usuario extendidos
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  cover_url TEXT,
  role user_role DEFAULT 'user',
  membership membership_tier DEFAULT 'free',
  is_verified BOOLEAN DEFAULT FALSE,
  governance_keys JSONB DEFAULT '{}',
  device_fingerprints JSONB DEFAULT '[]',
  federation_links JSONB DEFAULT '{}',
  utamv_credentials JSONB DEFAULT '{}',
  xp_points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Avatares XR del usuario
CREATE TABLE avatars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  model_url TEXT,
  thumbnail_url TEXT,
  customization JSONB DEFAULT '{}',
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sesiones XR activas
CREATE TABLE xr_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  world_id UUID,
  avatar_id UUID REFERENCES avatars(id),
  device_info JSONB NOT NULL,
  position JSONB DEFAULT '{"x": 0, "y": 0, "z": 0}',
  rotation JSONB DEFAULT '{"x": 0, "y": 0, "z": 0, "w": 1}',
  status TEXT DEFAULT 'active',
  started_at TIMESTAMPTZ DEFAULT NOW(),
  last_heartbeat TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

-- =============================================
-- CAPA 2: FEDERADO SOCIAL-CEREMONIAL
-- =============================================

-- Relaciones sociales
CREATE TABLE social_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(follower_id, following_id)
);

-- Grupos y comunidades
CREATE TABLE groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  avatar_url TEXT,
  cover_url TEXT,
  owner_id UUID NOT NULL REFERENCES profiles(id),
  is_public BOOLEAN DEFAULT TRUE,
  membership_required membership_tier DEFAULT 'free',
  settings JSONB DEFAULT '{}',
  member_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Miembros de grupos
CREATE TABLE group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

-- Canales de comunicación
CREATE TABLE channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES profiles(id),
  type TEXT DEFAULT 'text',
  is_public BOOLEAN DEFAULT TRUE,
  subscriber_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Mensajes
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID REFERENCES channels(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id),
  recipient_id UUID REFERENCES profiles(id),
  content TEXT,
  media_urls JSONB DEFAULT '[]',
  metadata JSONB DEFAULT '{}',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Eventos ceremoniales/conciertos
CREATE TABLE ceremonial_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL,
  world_id UUID,
  host_id UUID NOT NULL REFERENCES profiles(id),
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  max_participants INTEGER,
  current_participants INTEGER DEFAULT 0,
  ticket_price DECIMAL(12,2) DEFAULT 0,
  membership_required membership_tier DEFAULT 'free',
  metadata JSONB DEFAULT '{}',
  status TEXT DEFAULT 'scheduled',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- CAPA 3: FEDERADO ECONÓMICO
-- =============================================

-- Wallets de usuario
CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  balance DECIMAL(18,8) DEFAULT 0,
  pending_balance DECIMAL(18,8) DEFAULT 0,
  total_earned DECIMAL(18,8) DEFAULT 0,
  total_spent DECIMAL(18,8) DEFAULT 0,
  currency TEXT DEFAULT 'TAMV',
  is_locked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transacciones
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID NOT NULL REFERENCES wallets(id),
  type transaction_type NOT NULL,
  amount DECIMAL(18,8) NOT NULL,
  fee DECIMAL(18,8) DEFAULT 0,
  status transaction_status DEFAULT 'pending',
  sender_id UUID REFERENCES profiles(id),
  recipient_id UUID REFERENCES profiles(id),
  reference_type TEXT,
  reference_id UUID,
  metadata JSONB DEFAULT '{}',
  msr_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- Membresías y suscripciones
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tier membership_tier NOT NULL,
  start_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  end_date TIMESTAMPTZ,
  auto_renew BOOLEAN DEFAULT TRUE,
  payment_method JSONB,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lotería
CREATE TABLE lottery_draws (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  prize_pool DECIMAL(18,8) DEFAULT 0,
  ticket_price DECIMAL(18,8) NOT NULL,
  max_tickets INTEGER,
  tickets_sold INTEGER DEFAULT 0,
  draw_date TIMESTAMPTZ NOT NULL,
  winner_id UUID REFERENCES profiles(id),
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE lottery_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  draw_id UUID NOT NULL REFERENCES lottery_draws(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ticket_number TEXT NOT NULL,
  purchased_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(draw_id, ticket_number)
);

-- =============================================
-- CAPA 4: FEDERADO ACADÉMICO (UTAMV)
-- =============================================

-- Cursos
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  instructor_id UUID NOT NULL REFERENCES profiles(id),
  category TEXT,
  level TEXT DEFAULT 'beginner',
  price DECIMAL(12,2) DEFAULT 0,
  duration_hours INTEGER,
  is_published BOOLEAN DEFAULT FALSE,
  requirements JSONB DEFAULT '[]',
  learning_outcomes JSONB DEFAULT '[]',
  enrollment_count INTEGER DEFAULT 0,
  rating DECIMAL(2,1) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lecciones
CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT,
  video_url TEXT,
  world_id UUID,
  order_index INTEGER NOT NULL,
  duration_minutes INTEGER,
  is_free BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inscripciones
CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  progress DECIMAL(5,2) DEFAULT 0,
  current_lesson_id UUID REFERENCES lessons(id),
  completed_lessons JSONB DEFAULT '[]',
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  certificate_id UUID,
  UNIQUE(user_id, course_id)
);

-- Certificados
CREATE TABLE certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  course_id UUID NOT NULL REFERENCES courses(id),
  credential_hash TEXT UNIQUE,
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'
);

-- =============================================
-- CAPA 5: FEDERADO DE MUNDOS XR/3D/4D
-- =============================================

-- Mundos XR
CREATE TABLE worlds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  owner_id UUID NOT NULL REFERENCES profiles(id),
  thumbnail_url TEXT,
  preview_url TEXT,
  status world_status DEFAULT 'draft',
  is_public BOOLEAN DEFAULT TRUE,
  max_users INTEGER DEFAULT 50,
  current_users INTEGER DEFAULT 0,
  physics_config JSONB DEFAULT '{}',
  spawn_point JSONB DEFAULT '{"x": 0, "y": 0, "z": 0}',
  environment_config JSONB DEFAULT '{}',
  access_tier membership_tier DEFAULT 'free',
  visit_count INTEGER DEFAULT 0,
  rating DECIMAL(2,1) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Escenas dentro de mundos
CREATE TABLE scenes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  world_id UUID NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  order_index INTEGER DEFAULT 0,
  spawn_point JSONB DEFAULT '{"x": 0, "y": 0, "z": 0}',
  environment JSONB DEFAULT '{}',
  scripts JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Assets 3D/4D
CREATE TABLE assets_3d (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  owner_id UUID NOT NULL REFERENCES profiles(id),
  type asset_type NOT NULL,
  file_url TEXT NOT NULL,
  thumbnail_url TEXT,
  file_size BIGINT,
  format TEXT,
  lod_levels JSONB DEFAULT '[]',
  bounding_box JSONB,
  material_config JSONB DEFAULT '{}',
  animation_config JSONB DEFAULT '{}',
  license TEXT DEFAULT 'standard',
  price DECIMAL(12,2) DEFAULT 0,
  is_public BOOLEAN DEFAULT TRUE,
  download_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Assets instanciados en escenas
CREATE TABLE scene_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scene_id UUID NOT NULL REFERENCES scenes(id) ON DELETE CASCADE,
  asset_id UUID NOT NULL REFERENCES assets_3d(id),
  position JSONB NOT NULL DEFAULT '{"x": 0, "y": 0, "z": 0}',
  rotation JSONB NOT NULL DEFAULT '{"x": 0, "y": 0, "z": 0, "w": 1}',
  scale JSONB NOT NULL DEFAULT '{"x": 1, "y": 1, "z": 1}',
  properties JSONB DEFAULT '{}',
  is_interactable BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Galerías de arte
CREATE TABLE galleries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  owner_id UUID NOT NULL REFERENCES profiles(id),
  world_id UUID REFERENCES worlds(id),
  is_public BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Obras en galería / Subastas
CREATE TABLE artworks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gallery_id UUID REFERENCES galleries(id) ON DELETE SET NULL,
  owner_id UUID NOT NULL REFERENCES profiles(id),
  asset_id UUID REFERENCES assets_3d(id),
  title TEXT NOT NULL,
  description TEXT,
  is_for_sale BOOLEAN DEFAULT FALSE,
  price DECIMAL(18,8),
  is_auction BOOLEAN DEFAULT FALSE,
  auction_end TIMESTAMPTZ,
  highest_bid DECIMAL(18,8),
  highest_bidder_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- CAPA 6: FEDERADO DE IA (ISABELLA)
-- =============================================

-- Conversaciones con Isabella
CREATE TABLE ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  context_type TEXT DEFAULT 'general',
  context_id UUID,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Mensajes de conversación IA
CREATE TABLE ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  tokens_used INTEGER DEFAULT 0,
  model_used TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Decisiones de IA (para auditoría)
CREATE TABLE ai_decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_type TEXT NOT NULL,
  decision_type TEXT NOT NULL,
  subject_type TEXT,
  subject_id UUID,
  input_context JSONB NOT NULL,
  decision JSONB NOT NULL,
  confidence DECIMAL(3,2),
  explanation TEXT,
  was_overridden BOOLEAN DEFAULT FALSE,
  override_by UUID REFERENCES profiles(id),
  msr_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- CAPA 7: FEDERADO DE OBSERVABILIDAD Y MSR
-- =============================================

-- Event Store (Event Sourcing)
CREATE TABLE event_store (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type event_type NOT NULL,
  event_name TEXT NOT NULL,
  aggregate_type TEXT NOT NULL,
  aggregate_id UUID NOT NULL,
  actor_id UUID REFERENCES profiles(id),
  payload JSONB NOT NULL,
  metadata JSONB DEFAULT '{}',
  status event_status DEFAULT 'pending',
  sequence_number BIGSERIAL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- MSR Blockchain Batches
CREATE TABLE msr_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_number BIGSERIAL UNIQUE,
  previous_hash TEXT,
  merkle_root TEXT NOT NULL,
  events_count INTEGER NOT NULL,
  events_hash TEXT NOT NULL,
  block_hash TEXT UNIQUE,
  validator_signature TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ
);

-- MSR Event Links
CREATE TABLE msr_event_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES event_store(id),
  batch_id UUID NOT NULL REFERENCES msr_batches(id),
  position_in_batch INTEGER NOT NULL,
  event_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit Trail
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  msr_reference UUID REFERENCES msr_batches(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Métricas del sistema
CREATE TABLE system_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_name TEXT NOT NULL,
  metric_value DECIMAL(18,8) NOT NULL,
  labels JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- NOTIFICACIONES
-- =============================================

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  data JSONB DEFAULT '{}',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- GAMIFICACIÓN
-- =============================================

CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  icon_url TEXT,
  xp_reward INTEGER DEFAULT 0,
  tier membership_tier DEFAULT 'free',
  requirements JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  achievement_id UUID NOT NULL REFERENCES achievements(id),
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

-- =============================================
-- ÍNDICES PARA PERFORMANCE
-- =============================================

CREATE INDEX idx_profiles_username ON profiles(username);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_membership ON profiles(membership);
CREATE INDEX idx_xr_sessions_user ON xr_sessions(user_id);
CREATE INDEX idx_xr_sessions_world ON xr_sessions(world_id);
CREATE INDEX idx_messages_channel ON messages(channel_id);
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_transactions_wallet ON transactions(wallet_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_enrollments_user ON enrollments(user_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_worlds_owner ON worlds(owner_id);
CREATE INDEX idx_worlds_status ON worlds(status);
CREATE INDEX idx_assets_owner ON assets_3d(owner_id);
CREATE INDEX idx_assets_type ON assets_3d(type);
CREATE INDEX idx_event_store_type ON event_store(event_type);
CREATE INDEX idx_event_store_aggregate ON event_store(aggregate_type, aggregate_id);
CREATE INDEX idx_event_store_created ON event_store(created_at);
CREATE INDEX idx_audit_log_actor ON audit_log(actor_id);
CREATE INDEX idx_audit_log_resource ON audit_log(resource_type, resource_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);

-- =============================================
-- RLS POLICIES
-- =============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE avatars ENABLE ROW LEVEL SECURITY;
ALTER TABLE xr_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ceremonial_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE lottery_draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE lottery_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE worlds ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets_3d ENABLE ROW LEVEL SECURITY;
ALTER TABLE scene_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE artworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_store ENABLE ROW LEVEL SECURITY;
ALTER TABLE msr_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE msr_event_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

-- Profiles: públicos para lectura, propios para escritura
CREATE POLICY "Profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Avatars: propios del usuario
CREATE POLICY "Users can view all avatars" ON avatars FOR SELECT USING (true);
CREATE POLICY "Users can manage own avatars" ON avatars FOR ALL USING (auth.uid() = user_id);

-- XR Sessions: propias del usuario
CREATE POLICY "Users can view active sessions" ON xr_sessions FOR SELECT USING (true);
CREATE POLICY "Users can manage own sessions" ON xr_sessions FOR ALL USING (auth.uid() = user_id);

-- Social connections: visibles si públicas
CREATE POLICY "View connections" ON social_connections FOR SELECT USING (true);
CREATE POLICY "Manage own connections" ON social_connections FOR ALL USING (auth.uid() = follower_id);

-- Groups: públicos o miembro
CREATE POLICY "View public groups" ON groups FOR SELECT USING (is_public = true OR EXISTS (SELECT 1 FROM group_members WHERE group_id = groups.id AND user_id = auth.uid()));
CREATE POLICY "Owner manages group" ON groups FOR ALL USING (auth.uid() = owner_id);

-- Group members
CREATE POLICY "View group members" ON group_members FOR SELECT USING (true);
CREATE POLICY "Manage membership" ON group_members FOR ALL USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM groups WHERE id = group_id AND owner_id = auth.uid()));

-- Channels
CREATE POLICY "View public channels" ON channels FOR SELECT USING (is_public = true);
CREATE POLICY "Owner manages channel" ON channels FOR ALL USING (auth.uid() = owner_id);

-- Messages: participantes
CREATE POLICY "View own messages" ON messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = recipient_id);
CREATE POLICY "Send messages" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Update own messages" ON messages FOR UPDATE USING (auth.uid() = sender_id);

-- Events ceremoniales
CREATE POLICY "View events" ON ceremonial_events FOR SELECT USING (true);
CREATE POLICY "Host manages events" ON ceremonial_events FOR ALL USING (auth.uid() = host_id);

-- Wallets: solo propietario
CREATE POLICY "View own wallet" ON wallets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Manage own wallet" ON wallets FOR ALL USING (auth.uid() = user_id);

-- Transactions: participantes
CREATE POLICY "View own transactions" ON transactions FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = recipient_id OR EXISTS (SELECT 1 FROM wallets WHERE id = wallet_id AND user_id = auth.uid()));

-- Subscriptions
CREATE POLICY "View own subscription" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Manage own subscription" ON subscriptions FOR ALL USING (auth.uid() = user_id);

-- Lottery
CREATE POLICY "View lottery draws" ON lottery_draws FOR SELECT USING (true);
CREATE POLICY "View own tickets" ON lottery_tickets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Buy tickets" ON lottery_tickets FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Courses
CREATE POLICY "View published courses" ON courses FOR SELECT USING (is_published = true OR auth.uid() = instructor_id);
CREATE POLICY "Instructor manages course" ON courses FOR ALL USING (auth.uid() = instructor_id);

-- Lessons
CREATE POLICY "View lessons" ON lessons FOR SELECT USING (is_free = true OR EXISTS (SELECT 1 FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE c.id = lessons.course_id AND e.user_id = auth.uid()));
CREATE POLICY "Instructor manages lessons" ON lessons FOR ALL USING (EXISTS (SELECT 1 FROM courses WHERE id = course_id AND instructor_id = auth.uid()));

-- Enrollments
CREATE POLICY "View own enrollments" ON enrollments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Enroll self" ON enrollments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Update own enrollment" ON enrollments FOR UPDATE USING (auth.uid() = user_id);

-- Certificates
CREATE POLICY "View own certificates" ON certificates FOR SELECT USING (auth.uid() = user_id);

-- Worlds
CREATE POLICY "View public worlds" ON worlds FOR SELECT USING (is_public = true OR auth.uid() = owner_id);
CREATE POLICY "Owner manages world" ON worlds FOR ALL USING (auth.uid() = owner_id);

-- Scenes
CREATE POLICY "View scenes" ON scenes FOR SELECT USING (EXISTS (SELECT 1 FROM worlds WHERE id = world_id AND (is_public = true OR owner_id = auth.uid())));
CREATE POLICY "Owner manages scenes" ON scenes FOR ALL USING (EXISTS (SELECT 1 FROM worlds WHERE id = world_id AND owner_id = auth.uid()));

-- Assets 3D
CREATE POLICY "View public assets" ON assets_3d FOR SELECT USING (is_public = true OR auth.uid() = owner_id);
CREATE POLICY "Owner manages assets" ON assets_3d FOR ALL USING (auth.uid() = owner_id);

-- Scene assets
CREATE POLICY "View scene assets" ON scene_assets FOR SELECT USING (true);
CREATE POLICY "Owner manages scene assets" ON scene_assets FOR ALL USING (EXISTS (SELECT 1 FROM scenes s JOIN worlds w ON s.world_id = w.id WHERE s.id = scene_id AND w.owner_id = auth.uid()));

-- Galleries
CREATE POLICY "View public galleries" ON galleries FOR SELECT USING (is_public = true OR auth.uid() = owner_id);
CREATE POLICY "Owner manages gallery" ON galleries FOR ALL USING (auth.uid() = owner_id);

-- Artworks
CREATE POLICY "View artworks" ON artworks FOR SELECT USING (true);
CREATE POLICY "Owner manages artwork" ON artworks FOR ALL USING (auth.uid() = owner_id);

-- AI Conversations
CREATE POLICY "View own conversations" ON ai_conversations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Create own conversations" ON ai_conversations FOR INSERT WITH CHECK (auth.uid() = user_id);

-- AI Messages
CREATE POLICY "View own ai messages" ON ai_messages FOR SELECT USING (EXISTS (SELECT 1 FROM ai_conversations WHERE id = conversation_id AND user_id = auth.uid()));
CREATE POLICY "Create ai messages" ON ai_messages FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM ai_conversations WHERE id = conversation_id AND user_id = auth.uid()));

-- AI Decisions: solo admins
CREATE POLICY "View ai decisions" ON ai_decisions FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'moderator')));

-- Event Store: solo lectura para usuarios autenticados
CREATE POLICY "View events" ON event_store FOR SELECT USING (auth.uid() IS NOT NULL);

-- MSR: público para verificación
CREATE POLICY "View msr batches" ON msr_batches FOR SELECT USING (true);
CREATE POLICY "View msr links" ON msr_event_links FOR SELECT USING (true);

-- Audit Log: solo admins
CREATE POLICY "Admins view audit" ON audit_log FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Notifications
CREATE POLICY "View own notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Update own notifications" ON notifications FOR UPDATE USING (auth.uid() = user_id);

-- Achievements
CREATE POLICY "View achievements" ON achievements FOR SELECT USING (true);
CREATE POLICY "View own achievements" ON user_achievements FOR SELECT USING (auth.uid() = user_id);

-- =============================================
-- FUNCIONES Y TRIGGERS
-- =============================================

-- Función para actualizar timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers de updated_at
CREATE TRIGGER update_profiles_timestamp BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_avatars_timestamp BEFORE UPDATE ON avatars FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_groups_timestamp BEFORE UPDATE ON groups FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_messages_timestamp BEFORE UPDATE ON messages FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_wallets_timestamp BEFORE UPDATE ON wallets FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_courses_timestamp BEFORE UPDATE ON courses FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_worlds_timestamp BEFORE UPDATE ON worlds FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_assets_timestamp BEFORE UPDATE ON assets_3d FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_ai_conv_timestamp BEFORE UPDATE ON ai_conversations FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Función para crear perfil automáticamente
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || substr(NEW.id::text, 1, 8)), COALESCE(NEW.raw_user_meta_data->>'display_name', 'Nuevo Usuario'));
  
  INSERT INTO wallets (user_id) VALUES (NEW.id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Función para registrar eventos en el event store
CREATE OR REPLACE FUNCTION log_event(
  p_event_type event_type,
  p_event_name TEXT,
  p_aggregate_type TEXT,
  p_aggregate_id UUID,
  p_actor_id UUID,
  p_payload JSONB
)
RETURNS UUID AS $$
DECLARE
  v_event_id UUID;
BEGIN
  INSERT INTO event_store (event_type, event_name, aggregate_type, aggregate_id, actor_id, payload)
  VALUES (p_event_type, p_event_name, p_aggregate_type, p_aggregate_id, p_actor_id, p_payload)
  RETURNING id INTO v_event_id;
  
  RETURN v_event_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;