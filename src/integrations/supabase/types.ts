export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          created_at: string | null
          description: string | null
          icon_url: string | null
          id: string
          name: string
          requirements: Json
          tier: Database["public"]["Enums"]["membership_tier"] | null
          xp_reward: number | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          icon_url?: string | null
          id?: string
          name: string
          requirements: Json
          tier?: Database["public"]["Enums"]["membership_tier"] | null
          xp_reward?: number | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          icon_url?: string | null
          id?: string
          name?: string
          requirements?: Json
          tier?: Database["public"]["Enums"]["membership_tier"] | null
          xp_reward?: number | null
        }
        Relationships: []
      }
      ai_conversations: {
        Row: {
          context_id: string | null
          context_type: string | null
          created_at: string | null
          id: string
          status: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          context_id?: string | null
          context_type?: string | null
          created_at?: string | null
          id?: string
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          context_id?: string | null
          context_type?: string | null
          created_at?: string | null
          id?: string
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_conversations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_decisions: {
        Row: {
          agent_type: string
          confidence: number | null
          created_at: string | null
          decision: Json
          decision_type: string
          explanation: string | null
          id: string
          input_context: Json
          msr_hash: string | null
          override_by: string | null
          subject_id: string | null
          subject_type: string | null
          was_overridden: boolean | null
        }
        Insert: {
          agent_type: string
          confidence?: number | null
          created_at?: string | null
          decision: Json
          decision_type: string
          explanation?: string | null
          id?: string
          input_context: Json
          msr_hash?: string | null
          override_by?: string | null
          subject_id?: string | null
          subject_type?: string | null
          was_overridden?: boolean | null
        }
        Update: {
          agent_type?: string
          confidence?: number | null
          created_at?: string | null
          decision?: Json
          decision_type?: string
          explanation?: string | null
          id?: string
          input_context?: Json
          msr_hash?: string | null
          override_by?: string | null
          subject_id?: string | null
          subject_type?: string | null
          was_overridden?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_decisions_override_by_fkey"
            columns: ["override_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string | null
          id: string
          metadata: Json | null
          model_used: string | null
          role: string
          tokens_used: number | null
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          model_used?: string | null
          role: string
          tokens_used?: number | null
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          model_used?: string | null
          role?: string
          tokens_used?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      artworks: {
        Row: {
          asset_id: string | null
          auction_end: string | null
          created_at: string | null
          description: string | null
          gallery_id: string | null
          highest_bid: number | null
          highest_bidder_id: string | null
          id: string
          is_auction: boolean | null
          is_for_sale: boolean | null
          owner_id: string
          price: number | null
          title: string
        }
        Insert: {
          asset_id?: string | null
          auction_end?: string | null
          created_at?: string | null
          description?: string | null
          gallery_id?: string | null
          highest_bid?: number | null
          highest_bidder_id?: string | null
          id?: string
          is_auction?: boolean | null
          is_for_sale?: boolean | null
          owner_id: string
          price?: number | null
          title: string
        }
        Update: {
          asset_id?: string | null
          auction_end?: string | null
          created_at?: string | null
          description?: string | null
          gallery_id?: string | null
          highest_bid?: number | null
          highest_bidder_id?: string | null
          id?: string
          is_auction?: boolean | null
          is_for_sale?: boolean | null
          owner_id?: string
          price?: number | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "artworks_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets_3d"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artworks_gallery_id_fkey"
            columns: ["gallery_id"]
            isOneToOne: false
            referencedRelation: "galleries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artworks_highest_bidder_id_fkey"
            columns: ["highest_bidder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artworks_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assets_3d: {
        Row: {
          animation_config: Json | null
          bounding_box: Json | null
          created_at: string | null
          description: string | null
          download_count: number | null
          file_size: number | null
          file_url: string
          format: string | null
          id: string
          is_public: boolean | null
          license: string | null
          lod_levels: Json | null
          material_config: Json | null
          name: string
          owner_id: string
          price: number | null
          thumbnail_url: string | null
          type: Database["public"]["Enums"]["asset_type"]
          updated_at: string | null
        }
        Insert: {
          animation_config?: Json | null
          bounding_box?: Json | null
          created_at?: string | null
          description?: string | null
          download_count?: number | null
          file_size?: number | null
          file_url: string
          format?: string | null
          id?: string
          is_public?: boolean | null
          license?: string | null
          lod_levels?: Json | null
          material_config?: Json | null
          name: string
          owner_id: string
          price?: number | null
          thumbnail_url?: string | null
          type: Database["public"]["Enums"]["asset_type"]
          updated_at?: string | null
        }
        Update: {
          animation_config?: Json | null
          bounding_box?: Json | null
          created_at?: string | null
          description?: string | null
          download_count?: number | null
          file_size?: number | null
          file_url?: string
          format?: string | null
          id?: string
          is_public?: boolean | null
          license?: string | null
          lod_levels?: Json | null
          material_config?: Json | null
          name?: string
          owner_id?: string
          price?: number | null
          thumbnail_url?: string | null
          type?: Database["public"]["Enums"]["asset_type"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assets_3d_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string | null
          id: string
          ip_address: unknown
          msr_reference: string | null
          new_values: Json | null
          old_values: Json | null
          resource_id: string | null
          resource_type: string
          user_agent: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string | null
          id?: string
          ip_address?: unknown
          msr_reference?: string | null
          new_values?: Json | null
          old_values?: Json | null
          resource_id?: string | null
          resource_type: string
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string | null
          id?: string
          ip_address?: unknown
          msr_reference?: string | null
          new_values?: Json | null
          old_values?: Json | null
          resource_id?: string | null
          resource_type?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_log_msr_reference_fkey"
            columns: ["msr_reference"]
            isOneToOne: false
            referencedRelation: "msr_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      avatars: {
        Row: {
          created_at: string | null
          customization: Json | null
          id: string
          is_default: boolean | null
          model_url: string | null
          name: string
          thumbnail_url: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          customization?: Json | null
          id?: string
          is_default?: boolean | null
          model_url?: string | null
          name: string
          thumbnail_url?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          customization?: Json | null
          id?: string
          is_default?: boolean | null
          model_url?: string | null
          name?: string
          thumbnail_url?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "avatars_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ceremonial_events: {
        Row: {
          created_at: string | null
          current_participants: number | null
          description: string | null
          end_time: string | null
          host_id: string
          id: string
          max_participants: number | null
          membership_required:
            | Database["public"]["Enums"]["membership_tier"]
            | null
          metadata: Json | null
          name: string
          start_time: string
          status: string | null
          ticket_price: number | null
          type: string
          world_id: string | null
        }
        Insert: {
          created_at?: string | null
          current_participants?: number | null
          description?: string | null
          end_time?: string | null
          host_id: string
          id?: string
          max_participants?: number | null
          membership_required?:
            | Database["public"]["Enums"]["membership_tier"]
            | null
          metadata?: Json | null
          name: string
          start_time: string
          status?: string | null
          ticket_price?: number | null
          type: string
          world_id?: string | null
        }
        Update: {
          created_at?: string | null
          current_participants?: number | null
          description?: string | null
          end_time?: string | null
          host_id?: string
          id?: string
          max_participants?: number | null
          membership_required?:
            | Database["public"]["Enums"]["membership_tier"]
            | null
          metadata?: Json | null
          name?: string
          start_time?: string
          status?: string | null
          ticket_price?: number | null
          type?: string
          world_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ceremonial_events_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      certificates: {
        Row: {
          course_id: string
          credential_hash: string | null
          id: string
          issued_at: string | null
          metadata: Json | null
          user_id: string
        }
        Insert: {
          course_id: string
          credential_hash?: string | null
          id?: string
          issued_at?: string | null
          metadata?: Json | null
          user_id: string
        }
        Update: {
          course_id?: string
          credential_hash?: string | null
          id?: string
          issued_at?: string | null
          metadata?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificates_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_subscribers: {
        Row: {
          channel_id: string
          id: string
          notifications_enabled: boolean | null
          subscribed_at: string
          user_id: string
        }
        Insert: {
          channel_id: string
          id?: string
          notifications_enabled?: boolean | null
          subscribed_at?: string
          user_id: string
        }
        Update: {
          channel_id?: string
          id?: string
          notifications_enabled?: boolean | null
          subscribed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_subscribers_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      channels: {
        Row: {
          created_at: string | null
          description: string | null
          group_id: string | null
          id: string
          is_public: boolean | null
          name: string
          owner_id: string
          subscriber_count: number | null
          type: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          group_id?: string | null
          id?: string
          is_public?: boolean | null
          name: string
          owner_id: string
          subscriber_count?: number | null
          type?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          group_id?: string | null
          id?: string
          is_public?: boolean | null
          name?: string
          owner_id?: string
          subscriber_count?: number | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "channels_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channels_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          content: string | null
          conversation_id: string
          created_at: string
          id: string
          is_deleted: boolean | null
          is_edited: boolean | null
          media_metadata: Json | null
          media_url: string | null
          message_type: string | null
          reply_to_id: string | null
          sender_id: string
          updated_at: string
        }
        Insert: {
          content?: string | null
          conversation_id: string
          created_at?: string
          id?: string
          is_deleted?: boolean | null
          is_edited?: boolean | null
          media_metadata?: Json | null
          media_url?: string | null
          message_type?: string | null
          reply_to_id?: string | null
          sender_id: string
          updated_at?: string
        }
        Update: {
          content?: string | null
          conversation_id?: string
          created_at?: string
          id?: string
          is_deleted?: boolean | null
          is_edited?: boolean | null
          media_metadata?: Json | null
          media_url?: string | null
          message_type?: string | null
          reply_to_id?: string | null
          sender_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      coin_purchases: {
        Row: {
          coins_amount: number
          created_at: string | null
          currency: string
          fiat_amount: number
          id: string
          payment_id: string | null
          payment_method: string | null
          payment_provider: string | null
          status: string | null
          user_id: string
        }
        Insert: {
          coins_amount: number
          created_at?: string | null
          currency?: string
          fiat_amount: number
          id?: string
          payment_id?: string | null
          payment_method?: string | null
          payment_provider?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          coins_amount?: number
          created_at?: string | null
          currency?: string
          fiat_amount?: number
          id?: string
          payment_id?: string | null
          payment_method?: string | null
          payment_provider?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coin_purchases_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coins_wallets: {
        Row: {
          balance_coins: number | null
          created_at: string | null
          id: string
          preferred_currency: string | null
          total_purchased: number | null
          total_received: number | null
          total_spent: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          balance_coins?: number | null
          created_at?: string | null
          id?: string
          preferred_currency?: string | null
          total_purchased?: number | null
          total_received?: number | null
          total_spent?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          balance_coins?: number | null
          created_at?: string | null
          id?: string
          preferred_currency?: string | null
          total_purchased?: number | null
          total_received?: number | null
          total_spent?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coins_wallets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_members: {
        Row: {
          conversation_id: string
          id: string
          is_blocked: boolean | null
          is_muted: boolean | null
          joined_at: string | null
          last_read_at: string | null
          role: string | null
          user_id: string
        }
        Insert: {
          conversation_id: string
          id?: string
          is_blocked?: boolean | null
          is_muted?: boolean | null
          joined_at?: string | null
          last_read_at?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          conversation_id?: string
          id?: string
          is_blocked?: boolean | null
          is_muted?: boolean | null
          joined_at?: string | null
          last_read_at?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_members_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          is_active: boolean | null
          last_message_at: string | null
          owner_id: string | null
          title: string | null
          type: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          last_message_at?: string | null
          owner_id?: string | null
          title?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          last_message_at?: string | null
          owner_id?: string | null
          title?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      courses: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          duration_hours: number | null
          enrollment_count: number | null
          id: string
          instructor_id: string
          is_published: boolean | null
          learning_outcomes: Json | null
          level: string | null
          price: number | null
          rating: number | null
          requirements: Json | null
          thumbnail_url: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          duration_hours?: number | null
          enrollment_count?: number | null
          id?: string
          instructor_id: string
          is_published?: boolean | null
          learning_outcomes?: Json | null
          level?: string | null
          price?: number | null
          rating?: number | null
          requirements?: Json | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          duration_hours?: number | null
          enrollment_count?: number | null
          id?: string
          instructor_id?: string
          is_published?: boolean | null
          learning_outcomes?: Json | null
          level?: string | null
          price?: number | null
          rating?: number | null
          requirements?: Json | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "courses_instructor_id_fkey"
            columns: ["instructor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollments: {
        Row: {
          certificate_id: string | null
          completed_at: string | null
          completed_lessons: Json | null
          course_id: string
          current_lesson_id: string | null
          id: string
          progress: number | null
          started_at: string | null
          user_id: string
        }
        Insert: {
          certificate_id?: string | null
          completed_at?: string | null
          completed_lessons?: Json | null
          course_id: string
          current_lesson_id?: string | null
          id?: string
          progress?: number | null
          started_at?: string | null
          user_id: string
        }
        Update: {
          certificate_id?: string | null
          completed_at?: string | null
          completed_lessons?: Json | null
          course_id?: string
          current_lesson_id?: string | null
          id?: string
          progress?: number | null
          started_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_current_lesson_id_fkey"
            columns: ["current_lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_store: {
        Row: {
          actor_id: string | null
          aggregate_id: string
          aggregate_type: string
          created_at: string | null
          event_name: string
          event_type: Database["public"]["Enums"]["event_type"]
          id: string
          metadata: Json | null
          payload: Json
          processed_at: string | null
          sequence_number: number
          status: Database["public"]["Enums"]["event_status"] | null
        }
        Insert: {
          actor_id?: string | null
          aggregate_id: string
          aggregate_type: string
          created_at?: string | null
          event_name: string
          event_type: Database["public"]["Enums"]["event_type"]
          id?: string
          metadata?: Json | null
          payload: Json
          processed_at?: string | null
          sequence_number?: number
          status?: Database["public"]["Enums"]["event_status"] | null
        }
        Update: {
          actor_id?: string | null
          aggregate_id?: string
          aggregate_type?: string
          created_at?: string | null
          event_name?: string
          event_type?: Database["public"]["Enums"]["event_type"]
          id?: string
          metadata?: Json | null
          payload?: Json
          processed_at?: string | null
          sequence_number?: number
          status?: Database["public"]["Enums"]["event_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "event_store_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      galleries: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_public: boolean | null
          name: string
          owner_id: string
          world_id: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          name: string
          owner_id: string
          world_id?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          name?: string
          owner_id?: string
          world_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "galleries_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "galleries_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      gift_catalog: {
        Row: {
          animation_url: string | null
          category: string
          created_at: string | null
          creator_share_pct: number | null
          description: string | null
          icon_url: string | null
          id: string
          is_active: boolean | null
          name: string
          price_coins: number
          tamv_share_pct: number | null
          tier_required: Database["public"]["Enums"]["membership_tier"] | null
          xr_effect_id: string | null
        }
        Insert: {
          animation_url?: string | null
          category?: string
          created_at?: string | null
          creator_share_pct?: number | null
          description?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          price_coins: number
          tamv_share_pct?: number | null
          tier_required?: Database["public"]["Enums"]["membership_tier"] | null
          xr_effect_id?: string | null
        }
        Update: {
          animation_url?: string | null
          category?: string
          created_at?: string | null
          creator_share_pct?: number | null
          description?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          price_coins?: number
          tamv_share_pct?: number | null
          tier_required?: Database["public"]["Enums"]["membership_tier"] | null
          xr_effect_id?: string | null
        }
        Relationships: []
      }
      gift_transactions: {
        Row: {
          coins_spent: number
          created_at: string | null
          fiat_value: number | null
          fx_rate: number | null
          gift_id: string
          id: string
          message: string | null
          quantity: number | null
          receiver_id: string
          sender_id: string
          stream_id: string
          xr_effect_triggered: boolean | null
        }
        Insert: {
          coins_spent: number
          created_at?: string | null
          fiat_value?: number | null
          fx_rate?: number | null
          gift_id: string
          id?: string
          message?: string | null
          quantity?: number | null
          receiver_id: string
          sender_id: string
          stream_id: string
          xr_effect_triggered?: boolean | null
        }
        Update: {
          coins_spent?: number
          created_at?: string | null
          fiat_value?: number | null
          fx_rate?: number | null
          gift_id?: string
          id?: string
          message?: string | null
          quantity?: number | null
          receiver_id?: string
          sender_id?: string
          stream_id?: string
          xr_effect_triggered?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "gift_transactions_gift_id_fkey"
            columns: ["gift_id"]
            isOneToOne: false
            referencedRelation: "gift_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gift_transactions_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gift_transactions_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gift_transactions_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "live_streams"
            referencedColumns: ["id"]
          },
        ]
      }
      global_posts: {
        Row: {
          author_id: string
          comment_count: number | null
          content: string
          created_at: string
          id: string
          is_pinned: boolean | null
          like_count: number | null
          media_urls: Json | null
          moderation_notes: string | null
          moderation_status: string | null
          share_count: number | null
          tags: string[] | null
          updated_at: string
          visibility: string | null
        }
        Insert: {
          author_id: string
          comment_count?: number | null
          content: string
          created_at?: string
          id?: string
          is_pinned?: boolean | null
          like_count?: number | null
          media_urls?: Json | null
          moderation_notes?: string | null
          moderation_status?: string | null
          share_count?: number | null
          tags?: string[] | null
          updated_at?: string
          visibility?: string | null
        }
        Update: {
          author_id?: string
          comment_count?: number | null
          content?: string
          created_at?: string
          id?: string
          is_pinned?: boolean | null
          like_count?: number | null
          media_urls?: Json | null
          moderation_notes?: string | null
          moderation_status?: string | null
          share_count?: number | null
          tags?: string[] | null
          updated_at?: string
          visibility?: string | null
        }
        Relationships: []
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string | null
          muted_until: string | null
          nickname: string | null
          permissions: Json | null
          role: string | null
          user_id: string
        }
        Insert: {
          group_id: string
          id?: string
          joined_at?: string | null
          muted_until?: string | null
          nickname?: string | null
          permissions?: Json | null
          role?: string | null
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string | null
          muted_until?: string | null
          nickname?: string | null
          permissions?: Json | null
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          avatar_url: string | null
          channel_type: string | null
          cover_url: string | null
          created_at: string | null
          description: string | null
          id: string
          is_channel: boolean | null
          is_public: boolean | null
          member_count: number | null
          membership_required:
            | Database["public"]["Enums"]["membership_tier"]
            | null
          name: string
          owner_id: string
          settings: Json | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          channel_type?: string | null
          cover_url?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_channel?: boolean | null
          is_public?: boolean | null
          member_count?: number | null
          membership_required?:
            | Database["public"]["Enums"]["membership_tier"]
            | null
          name: string
          owner_id: string
          settings?: Json | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          channel_type?: string | null
          cover_url?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_channel?: boolean | null
          is_public?: boolean | null
          member_count?: number | null
          membership_required?:
            | Database["public"]["Enums"]["membership_tier"]
            | null
          name?: string
          owner_id?: string
          settings?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "groups_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          content: string | null
          course_id: string
          created_at: string | null
          duration_minutes: number | null
          id: string
          is_free: boolean | null
          order_index: number
          title: string
          video_url: string | null
          world_id: string | null
        }
        Insert: {
          content?: string | null
          course_id: string
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          is_free?: boolean | null
          order_index: number
          title: string
          video_url?: string | null
          world_id?: string | null
        }
        Update: {
          content?: string | null
          course_id?: string
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          is_free?: boolean | null
          order_index?: number
          title?: string
          video_url?: string | null
          world_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      live_streams: {
        Row: {
          category: string | null
          chat_enabled: boolean | null
          created_at: string | null
          description: string | null
          ended_at: string | null
          gifts_enabled: boolean | null
          id: string
          ingest_url: string | null
          is_mature: boolean | null
          max_viewers: number | null
          membership_required:
            | Database["public"]["Enums"]["membership_tier"]
            | null
          playback_url: string | null
          started_at: string | null
          status: string
          stream_key: string | null
          streamer_id: string
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          total_gifts_count: number | null
          total_gifts_value: number | null
          updated_at: string | null
          viewer_count: number | null
          world_id: string | null
        }
        Insert: {
          category?: string | null
          chat_enabled?: boolean | null
          created_at?: string | null
          description?: string | null
          ended_at?: string | null
          gifts_enabled?: boolean | null
          id?: string
          ingest_url?: string | null
          is_mature?: boolean | null
          max_viewers?: number | null
          membership_required?:
            | Database["public"]["Enums"]["membership_tier"]
            | null
          playback_url?: string | null
          started_at?: string | null
          status?: string
          stream_key?: string | null
          streamer_id: string
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          total_gifts_count?: number | null
          total_gifts_value?: number | null
          updated_at?: string | null
          viewer_count?: number | null
          world_id?: string | null
        }
        Update: {
          category?: string | null
          chat_enabled?: boolean | null
          created_at?: string | null
          description?: string | null
          ended_at?: string | null
          gifts_enabled?: boolean | null
          id?: string
          ingest_url?: string | null
          is_mature?: boolean | null
          max_viewers?: number | null
          membership_required?:
            | Database["public"]["Enums"]["membership_tier"]
            | null
          playback_url?: string | null
          started_at?: string | null
          status?: string
          stream_key?: string | null
          streamer_id?: string
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          total_gifts_count?: number | null
          total_gifts_value?: number | null
          updated_at?: string | null
          viewer_count?: number | null
          world_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "live_streams_streamer_id_fkey"
            columns: ["streamer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_streams_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      lottery_draws: {
        Row: {
          created_at: string | null
          draw_date: string
          id: string
          max_tickets: number | null
          name: string
          prize_pool: number | null
          status: string | null
          ticket_price: number
          tickets_sold: number | null
          winner_id: string | null
        }
        Insert: {
          created_at?: string | null
          draw_date: string
          id?: string
          max_tickets?: number | null
          name: string
          prize_pool?: number | null
          status?: string | null
          ticket_price: number
          tickets_sold?: number | null
          winner_id?: string | null
        }
        Update: {
          created_at?: string | null
          draw_date?: string
          id?: string
          max_tickets?: number | null
          name?: string
          prize_pool?: number | null
          status?: string | null
          ticket_price?: number
          tickets_sold?: number | null
          winner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lottery_draws_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lottery_tickets: {
        Row: {
          draw_id: string
          id: string
          purchased_at: string | null
          ticket_number: string
          user_id: string
        }
        Insert: {
          draw_id: string
          id?: string
          purchased_at?: string | null
          ticket_number: string
          user_id: string
        }
        Update: {
          draw_id?: string
          id?: string
          purchased_at?: string | null
          ticket_number?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lottery_tickets_draw_id_fkey"
            columns: ["draw_id"]
            isOneToOne: false
            referencedRelation: "lottery_draws"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lottery_tickets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_bids: {
        Row: {
          bid_amount: number
          bidder_id: string
          created_at: string
          id: string
          is_winning: boolean | null
          listing_id: string
          status: string | null
        }
        Insert: {
          bid_amount: number
          bidder_id: string
          created_at?: string
          id?: string
          is_winning?: boolean | null
          listing_id: string
          status?: string | null
        }
        Update: {
          bid_amount?: number
          bidder_id?: string
          created_at?: string
          id?: string
          is_winning?: boolean | null
          listing_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_bids_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_favorites: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_favorites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_listings: {
        Row: {
          asset_id: string | null
          auction_end_time: string | null
          buy_now_price: number | null
          category: string
          created_at: string
          current_bid: number | null
          current_bidder_id: string | null
          description: string | null
          file_format: string | null
          file_size_bytes: number | null
          id: string
          is_auction: boolean | null
          is_featured: boolean | null
          license_type: string | null
          like_count: number | null
          min_bid_increment: number | null
          model_url: string | null
          preview_urls: Json | null
          price_coins: number
          price_usd: number | null
          sale_count: number | null
          seller_id: string
          status: string | null
          subcategory: string | null
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          view_count: number | null
          visibility: string | null
        }
        Insert: {
          asset_id?: string | null
          auction_end_time?: string | null
          buy_now_price?: number | null
          category?: string
          created_at?: string
          current_bid?: number | null
          current_bidder_id?: string | null
          description?: string | null
          file_format?: string | null
          file_size_bytes?: number | null
          id?: string
          is_auction?: boolean | null
          is_featured?: boolean | null
          license_type?: string | null
          like_count?: number | null
          min_bid_increment?: number | null
          model_url?: string | null
          preview_urls?: Json | null
          price_coins?: number
          price_usd?: number | null
          sale_count?: number | null
          seller_id: string
          status?: string | null
          subcategory?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          view_count?: number | null
          visibility?: string | null
        }
        Update: {
          asset_id?: string | null
          auction_end_time?: string | null
          buy_now_price?: number | null
          category?: string
          created_at?: string
          current_bid?: number | null
          current_bidder_id?: string | null
          description?: string | null
          file_format?: string | null
          file_size_bytes?: number | null
          id?: string
          is_auction?: boolean | null
          is_featured?: boolean | null
          license_type?: string | null
          like_count?: number | null
          min_bid_increment?: number | null
          model_url?: string | null
          preview_urls?: Json | null
          price_coins?: number
          price_usd?: number | null
          sale_count?: number | null
          seller_id?: string
          status?: string | null
          subcategory?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          view_count?: number | null
          visibility?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_listings_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets_3d"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_purchases: {
        Row: {
          buyer_id: string
          created_at: string
          download_count: number | null
          id: string
          license_key: string | null
          listing_id: string | null
          max_downloads: number | null
          platform_fee: number | null
          price_paid: number
          seller_id: string
          seller_revenue: number
          status: string | null
          transaction_id: string | null
        }
        Insert: {
          buyer_id: string
          created_at?: string
          download_count?: number | null
          id?: string
          license_key?: string | null
          listing_id?: string | null
          max_downloads?: number | null
          platform_fee?: number | null
          price_paid: number
          seller_id: string
          seller_revenue: number
          status?: string | null
          transaction_id?: string | null
        }
        Update: {
          buyer_id?: string
          created_at?: string
          download_count?: number | null
          id?: string
          license_key?: string | null
          listing_id?: string | null
          max_downloads?: number | null
          platform_fee?: number | null
          price_paid?: number
          seller_id?: string
          seller_revenue?: number
          status?: string | null
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_purchases_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_purchases_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_reviews: {
        Row: {
          created_at: string
          helpful_count: number | null
          id: string
          listing_id: string
          purchase_id: string
          rating: number
          response_at: string | null
          response_text: string | null
          review_text: string | null
          reviewer_id: string
          seller_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          helpful_count?: number | null
          id?: string
          listing_id: string
          purchase_id: string
          rating: number
          response_at?: string | null
          response_text?: string | null
          review_text?: string | null
          reviewer_id: string
          seller_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          helpful_count?: number | null
          id?: string
          listing_id?: string
          purchase_id?: string
          rating?: number
          response_at?: string | null
          response_text?: string | null
          review_text?: string | null
          reviewer_id?: string
          seller_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_reviews_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_reviews_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "marketplace_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      media_files: {
        Row: {
          created_at: string | null
          duration_seconds: number | null
          file_name: string | null
          file_size: number | null
          file_type: string
          id: string
          metadata: Json | null
          mime_type: string | null
          owner_id: string
          processing_status: string | null
          storage_path: string
          thumbnail_url: string | null
        }
        Insert: {
          created_at?: string | null
          duration_seconds?: number | null
          file_name?: string | null
          file_size?: number | null
          file_type: string
          id?: string
          metadata?: Json | null
          mime_type?: string | null
          owner_id: string
          processing_status?: string | null
          storage_path: string
          thumbnail_url?: string | null
        }
        Update: {
          created_at?: string | null
          duration_seconds?: number | null
          file_name?: string | null
          file_size?: number | null
          file_type?: string
          id?: string
          metadata?: Json | null
          mime_type?: string | null
          owner_id?: string
          processing_status?: string | null
          storage_path?: string
          thumbnail_url?: string | null
        }
        Relationships: []
      }
      messages: {
        Row: {
          channel_id: string | null
          content: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          media_urls: Json | null
          metadata: Json | null
          recipient_id: string | null
          sender_id: string
          updated_at: string | null
        }
        Insert: {
          channel_id?: string | null
          content?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          media_urls?: Json | null
          metadata?: Json | null
          recipient_id?: string | null
          sender_id: string
          updated_at?: string | null
        }
        Update: {
          channel_id?: string | null
          content?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          media_urls?: Json | null
          metadata?: Json | null
          recipient_id?: string | null
          sender_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      msr_batches: {
        Row: {
          batch_number: number
          block_hash: string | null
          confirmed_at: string | null
          created_at: string | null
          events_count: number
          events_hash: string
          id: string
          merkle_root: string
          previous_hash: string | null
          status: string | null
          validator_signature: string | null
        }
        Insert: {
          batch_number?: number
          block_hash?: string | null
          confirmed_at?: string | null
          created_at?: string | null
          events_count: number
          events_hash: string
          id?: string
          merkle_root: string
          previous_hash?: string | null
          status?: string | null
          validator_signature?: string | null
        }
        Update: {
          batch_number?: number
          block_hash?: string | null
          confirmed_at?: string | null
          created_at?: string | null
          events_count?: number
          events_hash?: string
          id?: string
          merkle_root?: string
          previous_hash?: string | null
          status?: string | null
          validator_signature?: string | null
        }
        Relationships: []
      }
      msr_event_links: {
        Row: {
          batch_id: string
          created_at: string | null
          event_hash: string
          event_id: string
          id: string
          position_in_batch: number
        }
        Insert: {
          batch_id: string
          created_at?: string | null
          event_hash: string
          event_id: string
          id?: string
          position_in_batch: number
        }
        Update: {
          batch_id?: string
          created_at?: string | null
          event_hash?: string
          event_id?: string
          id?: string
          position_in_batch?: number
        }
        Relationships: [
          {
            foreignKeyName: "msr_event_links_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "msr_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "msr_event_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_store"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          created_at: string
          dm_notifications: boolean | null
          email_enabled: boolean | null
          gift_notifications: boolean | null
          group_notifications: boolean | null
          id: string
          marketplace_notifications: boolean | null
          mention_notifications: boolean | null
          push_enabled: boolean | null
          quiet_hours_end: string | null
          quiet_hours_start: string | null
          stream_notifications: boolean | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          dm_notifications?: boolean | null
          email_enabled?: boolean | null
          gift_notifications?: boolean | null
          group_notifications?: boolean | null
          id?: string
          marketplace_notifications?: boolean | null
          mention_notifications?: boolean | null
          push_enabled?: boolean | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          stream_notifications?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dm_notifications?: boolean | null
          email_enabled?: boolean | null
          gift_notifications?: boolean | null
          group_notifications?: boolean | null
          id?: string
          marketplace_notifications?: boolean | null
          mention_notifications?: boolean | null
          push_enabled?: boolean | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          stream_notifications?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          action_url: string | null
          category: string | null
          content: string | null
          created_at: string | null
          data: Json | null
          expires_at: string | null
          id: string
          image_url: string | null
          is_read: boolean | null
          priority: string | null
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          category?: string | null
          content?: string | null
          created_at?: string | null
          data?: Json | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          is_read?: boolean | null
          priority?: string | null
          read_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          category?: string | null
          content?: string | null
          created_at?: string | null
          data?: Json | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          is_read?: boolean | null
          priority?: string | null
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      post_comments: {
        Row: {
          author_id: string
          content: string
          created_at: string
          id: string
          is_deleted: boolean | null
          like_count: number | null
          parent_id: string | null
          post_id: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          id?: string
          is_deleted?: boolean | null
          like_count?: number | null
          parent_id?: string | null
          post_id: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          is_deleted?: boolean | null
          like_count?: number | null
          parent_id?: string | null
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "global_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_reactions: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          reaction_type: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          reaction_type?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          reaction_type?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "global_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          cover_url: string | null
          created_at: string | null
          device_fingerprints: Json | null
          display_name: string | null
          federation_links: Json | null
          governance_keys: Json | null
          id: string
          is_verified: boolean | null
          level: number | null
          membership: Database["public"]["Enums"]["membership_tier"] | null
          role: Database["public"]["Enums"]["user_role"] | null
          updated_at: string | null
          username: string
          utamv_credentials: Json | null
          xp_points: number | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          cover_url?: string | null
          created_at?: string | null
          device_fingerprints?: Json | null
          display_name?: string | null
          federation_links?: Json | null
          governance_keys?: Json | null
          id: string
          is_verified?: boolean | null
          level?: number | null
          membership?: Database["public"]["Enums"]["membership_tier"] | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
          username: string
          utamv_credentials?: Json | null
          xp_points?: number | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          cover_url?: string | null
          created_at?: string | null
          device_fingerprints?: Json | null
          display_name?: string | null
          federation_links?: Json | null
          governance_keys?: Json | null
          id?: string
          is_verified?: boolean | null
          level?: number | null
          membership?: Database["public"]["Enums"]["membership_tier"] | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
          username?: string
          utamv_credentials?: Json | null
          xp_points?: number | null
        }
        Relationships: []
      }
      scene_assets: {
        Row: {
          asset_id: string
          created_at: string | null
          id: string
          is_interactable: boolean | null
          position: Json
          properties: Json | null
          rotation: Json
          scale: Json
          scene_id: string
        }
        Insert: {
          asset_id: string
          created_at?: string | null
          id?: string
          is_interactable?: boolean | null
          position?: Json
          properties?: Json | null
          rotation?: Json
          scale?: Json
          scene_id: string
        }
        Update: {
          asset_id?: string
          created_at?: string | null
          id?: string
          is_interactable?: boolean | null
          position?: Json
          properties?: Json | null
          rotation?: Json
          scale?: Json
          scene_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scene_assets_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets_3d"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scene_assets_scene_id_fkey"
            columns: ["scene_id"]
            isOneToOne: false
            referencedRelation: "scenes"
            referencedColumns: ["id"]
          },
        ]
      }
      scenes: {
        Row: {
          created_at: string | null
          description: string | null
          environment: Json | null
          id: string
          name: string
          order_index: number | null
          scripts: Json | null
          spawn_point: Json | null
          world_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          environment?: Json | null
          id?: string
          name: string
          order_index?: number | null
          scripts?: Json | null
          spawn_point?: Json | null
          world_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          environment?: Json | null
          id?: string
          name?: string
          order_index?: number | null
          scripts?: Json | null
          spawn_point?: Json | null
          world_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scenes_world_id_fkey"
            columns: ["world_id"]
            isOneToOne: false
            referencedRelation: "worlds"
            referencedColumns: ["id"]
          },
        ]
      }
      social_connections: {
        Row: {
          created_at: string | null
          follower_id: string
          following_id: string
          id: string
          status: string | null
        }
        Insert: {
          created_at?: string | null
          follower_id: string
          following_id: string
          id?: string
          status?: string | null
        }
        Update: {
          created_at?: string | null
          follower_id?: string
          following_id?: string
          id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_connections_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_connections_following_id_fkey"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stream_chat: {
        Row: {
          created_at: string | null
          gift_transaction_id: string | null
          id: string
          is_deleted: boolean | null
          is_highlighted: boolean | null
          is_pinned: boolean | null
          message: string
          message_type: string | null
          stream_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          gift_transaction_id?: string | null
          id?: string
          is_deleted?: boolean | null
          is_highlighted?: boolean | null
          is_pinned?: boolean | null
          message: string
          message_type?: string | null
          stream_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          gift_transaction_id?: string | null
          id?: string
          is_deleted?: boolean | null
          is_highlighted?: boolean | null
          is_pinned?: boolean | null
          message?: string
          message_type?: string | null
          stream_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stream_chat_gift_transaction_id_fkey"
            columns: ["gift_transaction_id"]
            isOneToOne: false
            referencedRelation: "gift_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stream_chat_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "live_streams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stream_chat_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stream_viewers: {
        Row: {
          id: string
          is_active: boolean | null
          joined_at: string | null
          left_at: string | null
          stream_id: string
          user_id: string
          watch_duration_seconds: number | null
        }
        Insert: {
          id?: string
          is_active?: boolean | null
          joined_at?: string | null
          left_at?: string | null
          stream_id: string
          user_id: string
          watch_duration_seconds?: number | null
        }
        Update: {
          id?: string
          is_active?: boolean | null
          joined_at?: string | null
          left_at?: string | null
          stream_id?: string
          user_id?: string
          watch_duration_seconds?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stream_viewers_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "live_streams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stream_viewers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          auto_renew: boolean | null
          created_at: string | null
          end_date: string | null
          id: string
          payment_method: Json | null
          start_date: string
          status: string | null
          tier: Database["public"]["Enums"]["membership_tier"]
          user_id: string
        }
        Insert: {
          auto_renew?: boolean | null
          created_at?: string | null
          end_date?: string | null
          id?: string
          payment_method?: Json | null
          start_date?: string
          status?: string | null
          tier: Database["public"]["Enums"]["membership_tier"]
          user_id: string
        }
        Update: {
          auto_renew?: boolean | null
          created_at?: string | null
          end_date?: string | null
          id?: string
          payment_method?: Json | null
          start_date?: string
          status?: string | null
          tier?: Database["public"]["Enums"]["membership_tier"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      system_metrics: {
        Row: {
          created_at: string | null
          id: string
          labels: Json | null
          metric_name: string
          metric_value: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          labels?: Json | null
          metric_name: string
          metric_value: number
        }
        Update: {
          created_at?: string | null
          id?: string
          labels?: Json | null
          metric_name?: string
          metric_value?: number
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          created_at: string | null
          fee: number | null
          id: string
          metadata: Json | null
          msr_hash: string | null
          processed_at: string | null
          recipient_id: string | null
          reference_id: string | null
          reference_type: string | null
          sender_id: string | null
          status: Database["public"]["Enums"]["transaction_status"] | null
          type: Database["public"]["Enums"]["transaction_type"]
          wallet_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          fee?: number | null
          id?: string
          metadata?: Json | null
          msr_hash?: string | null
          processed_at?: string | null
          recipient_id?: string | null
          reference_id?: string | null
          reference_type?: string | null
          sender_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"] | null
          type: Database["public"]["Enums"]["transaction_type"]
          wallet_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          fee?: number | null
          id?: string
          metadata?: Json | null
          msr_hash?: string | null
          processed_at?: string | null
          recipient_id?: string | null
          reference_id?: string | null
          reference_type?: string | null
          sender_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"] | null
          type?: Database["public"]["Enums"]["transaction_type"]
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_id: string
          earned_at: string | null
          id: string
          user_id: string
        }
        Insert: {
          achievement_id: string
          earned_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          earned_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string | null
          id: string
          reason: string | null
        }
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string | null
          id?: string
          reason?: string | null
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string | null
          id?: string
          reason?: string | null
        }
        Relationships: []
      }
      user_permissions: {
        Row: {
          can_create_channel: boolean | null
          can_create_group: boolean | null
          can_dm: boolean | null
          can_join_group: boolean | null
          can_moderate: boolean | null
          can_post_global: boolean | null
          can_upload_audio: boolean | null
          can_upload_image: boolean | null
          can_upload_video: boolean | null
          daily_post_limit: number | null
          id: string
          max_file_size_mb: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          can_create_channel?: boolean | null
          can_create_group?: boolean | null
          can_dm?: boolean | null
          can_join_group?: boolean | null
          can_moderate?: boolean | null
          can_post_global?: boolean | null
          can_upload_audio?: boolean | null
          can_upload_image?: boolean | null
          can_upload_video?: boolean | null
          daily_post_limit?: number | null
          id?: string
          max_file_size_mb?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          can_create_channel?: boolean | null
          can_create_group?: boolean | null
          can_dm?: boolean | null
          can_join_group?: boolean | null
          can_moderate?: boolean | null
          can_post_global?: boolean | null
          can_upload_audio?: boolean | null
          can_upload_image?: boolean | null
          can_upload_video?: boolean | null
          daily_post_limit?: number | null
          id?: string
          max_file_size_mb?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      wallets: {
        Row: {
          balance: number | null
          created_at: string | null
          currency: string | null
          id: string
          is_locked: boolean | null
          pending_balance: number | null
          total_earned: number | null
          total_spent: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          balance?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          is_locked?: boolean | null
          pending_balance?: number | null
          total_earned?: number | null
          total_spent?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          balance?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          is_locked?: boolean | null
          pending_balance?: number | null
          total_earned?: number | null
          total_spent?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      worlds: {
        Row: {
          access_tier: Database["public"]["Enums"]["membership_tier"] | null
          created_at: string | null
          current_users: number | null
          description: string | null
          environment_config: Json | null
          id: string
          is_public: boolean | null
          max_users: number | null
          name: string
          owner_id: string
          physics_config: Json | null
          preview_url: string | null
          rating: number | null
          spawn_point: Json | null
          status: Database["public"]["Enums"]["world_status"] | null
          thumbnail_url: string | null
          updated_at: string | null
          visit_count: number | null
        }
        Insert: {
          access_tier?: Database["public"]["Enums"]["membership_tier"] | null
          created_at?: string | null
          current_users?: number | null
          description?: string | null
          environment_config?: Json | null
          id?: string
          is_public?: boolean | null
          max_users?: number | null
          name: string
          owner_id: string
          physics_config?: Json | null
          preview_url?: string | null
          rating?: number | null
          spawn_point?: Json | null
          status?: Database["public"]["Enums"]["world_status"] | null
          thumbnail_url?: string | null
          updated_at?: string | null
          visit_count?: number | null
        }
        Update: {
          access_tier?: Database["public"]["Enums"]["membership_tier"] | null
          created_at?: string | null
          current_users?: number | null
          description?: string | null
          environment_config?: Json | null
          id?: string
          is_public?: boolean | null
          max_users?: number | null
          name?: string
          owner_id?: string
          physics_config?: Json | null
          preview_url?: string | null
          rating?: number | null
          spawn_point?: Json | null
          status?: Database["public"]["Enums"]["world_status"] | null
          thumbnail_url?: string | null
          updated_at?: string | null
          visit_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "worlds_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      xr_sessions: {
        Row: {
          avatar_id: string | null
          device_info: Json
          ended_at: string | null
          id: string
          last_heartbeat: string | null
          position: Json | null
          rotation: Json | null
          started_at: string | null
          status: string | null
          user_id: string
          world_id: string | null
        }
        Insert: {
          avatar_id?: string | null
          device_info: Json
          ended_at?: string | null
          id?: string
          last_heartbeat?: string | null
          position?: Json | null
          rotation?: Json | null
          started_at?: string | null
          status?: string | null
          user_id: string
          world_id?: string | null
        }
        Update: {
          avatar_id?: string | null
          device_info?: Json
          ended_at?: string | null
          id?: string
          last_heartbeat?: string | null
          position?: Json | null
          rotation?: Json | null
          started_at?: string | null
          status?: string | null
          user_id?: string
          world_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "xr_sessions_avatar_id_fkey"
            columns: ["avatar_id"]
            isOneToOne: false
            referencedRelation: "avatars"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "xr_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_notification: {
        Args: {
          p_action_url?: string
          p_category?: string
          p_content?: string
          p_data?: Json
          p_image_url?: string
          p_priority?: string
          p_title: string
          p_type: string
          p_user_id: string
        }
        Returns: string
      }
      get_unread_notification_count: {
        Args: { p_user_id: string }
        Returns: number
      }
      log_event: {
        Args: {
          p_actor_id: string
          p_aggregate_id: string
          p_aggregate_type: string
          p_event_name: string
          p_event_type: Database["public"]["Enums"]["event_type"]
          p_payload: Json
        }
        Returns: string
      }
      mark_notifications_read: {
        Args: { p_notification_ids: string[] }
        Returns: undefined
      }
    }
    Enums: {
      asset_type:
        | "model_3d"
        | "texture"
        | "animation"
        | "audio"
        | "script"
        | "scene"
      event_status: "pending" | "processed" | "verified" | "failed"
      event_type:
        | "identity"
        | "social"
        | "economic"
        | "academic"
        | "world"
        | "ai"
        | "system"
      membership_tier:
        | "free"
        | "premium"
        | "vip"
        | "elite"
        | "celestial"
        | "enterprise"
      transaction_status: "pending" | "completed" | "failed" | "refunded"
      transaction_type:
        | "purchase"
        | "subscription"
        | "gift"
        | "lottery"
        | "royalty"
        | "withdrawal"
      user_role:
        | "user"
        | "creator"
        | "moderator"
        | "institution"
        | "node"
        | "admin"
      world_status: "draft" | "active" | "archived" | "suspended"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      asset_type: [
        "model_3d",
        "texture",
        "animation",
        "audio",
        "script",
        "scene",
      ],
      event_status: ["pending", "processed", "verified", "failed"],
      event_type: [
        "identity",
        "social",
        "economic",
        "academic",
        "world",
        "ai",
        "system",
      ],
      membership_tier: [
        "free",
        "premium",
        "vip",
        "elite",
        "celestial",
        "enterprise",
      ],
      transaction_status: ["pending", "completed", "failed", "refunded"],
      transaction_type: [
        "purchase",
        "subscription",
        "gift",
        "lottery",
        "royalty",
        "withdrawal",
      ],
      user_role: [
        "user",
        "creator",
        "moderator",
        "institution",
        "node",
        "admin",
      ],
      world_status: ["draft", "active", "archived", "suspended"],
    },
  },
} as const
