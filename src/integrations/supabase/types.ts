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
      acceptance_criteria: {
        Row: {
          created_at: string
          description: string
          id: string
          is_ai_generated: boolean | null
          order_index: number
          project_id: string
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          is_ai_generated?: boolean | null
          order_index?: number
          project_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_ai_generated?: boolean | null
          order_index?: number
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "acceptance_criteria_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bid_invitations: {
        Row: {
          created_at: string
          freelancer_id: string
          id: string
          inviter_id: string
          message: string | null
          project_id: string
          responded_at: string | null
          status: string
        }
        Insert: {
          created_at?: string
          freelancer_id: string
          id?: string
          inviter_id: string
          message?: string | null
          project_id: string
          responded_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          freelancer_id?: string
          id?: string
          inviter_id?: string
          message?: string | null
          project_id?: string
          responded_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "bid_invitations_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bid_invitations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bids: {
        Row: {
          created_at: string
          freelancer_id: string
          id: string
          portfolio_links: string[] | null
          project_id: string
          proposal_summary: string
          proposed_amount: number
          proposed_duration_weeks: number
          status: Database["public"]["Enums"]["bid_status"]
          updated_at: string
          viewed_at: string | null
        }
        Insert: {
          created_at?: string
          freelancer_id: string
          id?: string
          portfolio_links?: string[] | null
          project_id: string
          proposal_summary: string
          proposed_amount: number
          proposed_duration_weeks: number
          status?: Database["public"]["Enums"]["bid_status"]
          updated_at?: string
          viewed_at?: string | null
        }
        Update: {
          created_at?: string
          freelancer_id?: string
          id?: string
          portfolio_links?: string[] | null
          project_id?: string
          proposal_summary?: string
          proposed_amount?: number
          proposed_duration_weeks?: number
          status?: Database["public"]["Enums"]["bid_status"]
          updated_at?: string
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bids_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      change_requests: {
        Row: {
          additional_budget: number | null
          additional_days: number | null
          created_at: string
          description: string
          id: string
          impact_assessment: string | null
          project_id: string
          requested_by: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["change_request_status"]
          title: string
        }
        Insert: {
          additional_budget?: number | null
          additional_days?: number | null
          created_at?: string
          description: string
          id?: string
          impact_assessment?: string | null
          project_id: string
          requested_by: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["change_request_status"]
          title: string
        }
        Update: {
          additional_budget?: number | null
          additional_days?: number | null
          created_at?: string
          description?: string
          id?: string
          impact_assessment?: string | null
          project_id?: string
          requested_by?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["change_request_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "change_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      community_event_registrations: {
        Row: {
          event_id: string
          id: string
          registered_at: string
          user_id: string
        }
        Insert: {
          event_id: string
          id?: string
          registered_at?: string
          user_id: string
        }
        Update: {
          event_id?: string
          id?: string
          registered_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "community_events"
            referencedColumns: ["id"]
          },
        ]
      }
      community_events: {
        Row: {
          created_at: string
          current_participants: number
          description: string | null
          event_date: string
          event_type: string
          event_url: string | null
          id: string
          is_published: boolean
          max_participants: number | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_participants?: number
          description?: string | null
          event_date: string
          event_type?: string
          event_url?: string | null
          id?: string
          is_published?: boolean
          max_participants?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_participants?: number
          description?: string | null
          event_date?: string
          event_type?: string
          event_url?: string | null
          id?: string
          is_published?: boolean
          max_participants?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      conversation_participants: {
        Row: {
          conversation_id: string
          id: string
          joined_at: string
          last_read_at: string | null
          user_id: string
        }
        Insert: {
          conversation_id: string
          id?: string
          joined_at?: string
          last_read_at?: string | null
          user_id: string
        }
        Update: {
          conversation_id?: string
          id?: string
          joined_at?: string
          last_read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      direct_messages: {
        Row: {
          attachments: string[] | null
          content: string
          conversation_id: string
          created_at: string
          id: string
          is_read: boolean | null
          sender_id: string
        }
        Insert: {
          attachments?: string[] | null
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          sender_id: string
        }
        Update: {
          attachments?: string[] | null
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "direct_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      disputes: {
        Row: {
          created_at: string
          description: string
          id: string
          initiated_by: string
          milestone_id: string | null
          project_id: string
          resolution: string | null
          resolved_at: string | null
          status: Database["public"]["Enums"]["dispute_status"]
          title: string
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          initiated_by: string
          milestone_id?: string | null
          project_id: string
          resolution?: string | null
          resolved_at?: string | null
          status?: Database["public"]["Enums"]["dispute_status"]
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          initiated_by?: string
          milestone_id?: string | null
          project_id?: string
          resolution?: string | null
          resolved_at?: string | null
          status?: Database["public"]["Enums"]["dispute_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_milestone_id_fkey"
            columns: ["milestone_id"]
            isOneToOne: false
            referencedRelation: "milestones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      escrow_accounts: {
        Row: {
          available_balance: number
          balance: number
          created_at: string
          id: string
          pending_receive: number
          pending_release: number
          total_deposited: number
          total_received: number
          total_released: number
          total_withdrawn: number
          updated_at: string
          user_id: string
        }
        Insert: {
          available_balance?: number
          balance?: number
          created_at?: string
          id?: string
          pending_receive?: number
          pending_release?: number
          total_deposited?: number
          total_received?: number
          total_released?: number
          total_withdrawn?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          available_balance?: number
          balance?: number
          created_at?: string
          id?: string
          pending_receive?: number
          pending_release?: number
          total_deposited?: number
          total_received?: number
          total_released?: number
          total_withdrawn?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      freelancer_profiles: {
        Row: {
          average_rating: number | null
          completed_projects: number | null
          created_at: string
          first_pass_rate: number | null
          hourly_rate: number | null
          id: string
          is_available: boolean
          location: string | null
          on_time_rate: number | null
          rank_tier: Database["public"]["Enums"]["rank_tier"]
          role: Database["public"]["Enums"]["freelancer_role"]
          skills: string[] | null
          total_reviews: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          average_rating?: number | null
          completed_projects?: number | null
          created_at?: string
          first_pass_rate?: number | null
          hourly_rate?: number | null
          id?: string
          is_available?: boolean
          location?: string | null
          on_time_rate?: number | null
          rank_tier?: Database["public"]["Enums"]["rank_tier"]
          role?: Database["public"]["Enums"]["freelancer_role"]
          skills?: string[] | null
          total_reviews?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          average_rating?: number | null
          completed_projects?: number | null
          created_at?: string
          first_pass_rate?: number | null
          hourly_rate?: number | null
          id?: string
          is_available?: boolean
          location?: string | null
          on_time_rate?: number | null
          rank_tier?: Database["public"]["Enums"]["rank_tier"]
          role?: Database["public"]["Enums"]["freelancer_role"]
          skills?: string[] | null
          total_reviews?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      generated_reports: {
        Row: {
          created_at: string
          date_from: string
          date_to: string
          file_format: string
          file_url: string | null
          id: string
          report_name: string
          report_type: Database["public"]["Enums"]["report_type"]
          user_id: string
        }
        Insert: {
          created_at?: string
          date_from: string
          date_to: string
          file_format?: string
          file_url?: string | null
          id?: string
          report_name: string
          report_type: Database["public"]["Enums"]["report_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          date_from?: string
          date_to?: string
          file_format?: string
          file_url?: string | null
          id?: string
          report_name?: string
          report_type?: Database["public"]["Enums"]["report_type"]
          user_id?: string
        }
        Relationships: []
      }
      invoice_settings: {
        Row: {
          company_name: string | null
          created_at: string
          id: string
          invoice_address: string | null
          invoice_type: string
          tax_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          company_name?: string | null
          created_at?: string
          id?: string
          invoice_address?: string | null
          invoice_type?: string
          tax_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          company_name?: string | null
          created_at?: string
          id?: string
          invoice_address?: string | null
          invoice_type?: string
          tax_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      knowledge_article_feedback: {
        Row: {
          article_id: string
          created_at: string
          id: string
          is_helpful: boolean
          user_id: string
        }
        Insert: {
          article_id: string
          created_at?: string
          id?: string
          is_helpful: boolean
          user_id: string
        }
        Update: {
          article_id?: string
          created_at?: string
          id?: string
          is_helpful?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_article_feedback_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "knowledge_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_article_relations: {
        Row: {
          article_id: string
          created_at: string
          id: string
          related_article_id: string
        }
        Insert: {
          article_id: string
          created_at?: string
          id?: string
          related_article_id: string
        }
        Update: {
          article_id?: string
          created_at?: string
          id?: string
          related_article_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_article_relations_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "knowledge_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "knowledge_article_relations_related_article_id_fkey"
            columns: ["related_article_id"]
            isOneToOne: false
            referencedRelation: "knowledge_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_articles: {
        Row: {
          category: Database["public"]["Enums"]["knowledge_category"]
          content: string
          created_at: string
          helpful_count: number
          id: string
          is_featured: boolean
          is_published: boolean
          not_helpful_count: number
          order_index: number
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          category: Database["public"]["Enums"]["knowledge_category"]
          content: string
          created_at?: string
          helpful_count?: number
          id?: string
          is_featured?: boolean
          is_published?: boolean
          not_helpful_count?: number
          order_index?: number
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: Database["public"]["Enums"]["knowledge_category"]
          content?: string
          created_at?: string
          helpful_count?: number
          id?: string
          is_featured?: boolean
          is_published?: boolean
          not_helpful_count?: number
          order_index?: number
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      kyc_verifications: {
        Row: {
          created_at: string
          document_back_url: string | null
          document_front_url: string | null
          document_type: Database["public"]["Enums"]["id_document_type"]
          id: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          selfie_url: string | null
          status: Database["public"]["Enums"]["kyc_status"]
          submitted_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          document_back_url?: string | null
          document_front_url?: string | null
          document_type?: Database["public"]["Enums"]["id_document_type"]
          id?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selfie_url?: string | null
          status?: Database["public"]["Enums"]["kyc_status"]
          submitted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_back_url?: string | null
          document_front_url?: string | null
          document_type?: Database["public"]["Enums"]["id_document_type"]
          id?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selfie_url?: string | null
          status?: Database["public"]["Enums"]["kyc_status"]
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      learning_progress: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          is_completed: boolean
          progress_percentage: number
          rating: number | null
          resource_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          is_completed?: boolean
          progress_percentage?: number
          rating?: number | null
          resource_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          is_completed?: boolean
          progress_percentage?: number
          rating?: number | null
          resource_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "learning_progress_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "learning_resources"
            referencedColumns: ["id"]
          },
        ]
      }
      learning_resources: {
        Row: {
          category: Database["public"]["Enums"]["learning_category"]
          content_type: string
          content_url: string | null
          created_at: string
          description: string | null
          duration_minutes: number | null
          id: string
          is_featured: boolean
          is_published: boolean
          order_index: number
          rating: number | null
          rating_count: number
          thumbnail_url: string | null
          title: string
          updated_at: string
          view_count: number
        }
        Insert: {
          category: Database["public"]["Enums"]["learning_category"]
          content_type?: string
          content_url?: string | null
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_featured?: boolean
          is_published?: boolean
          order_index?: number
          rating?: number | null
          rating_count?: number
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          view_count?: number
        }
        Update: {
          category?: Database["public"]["Enums"]["learning_category"]
          content_type?: string
          content_url?: string | null
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_featured?: boolean
          is_published?: boolean
          order_index?: number
          rating?: number | null
          rating_count?: number
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          view_count?: number
        }
        Relationships: []
      }
      lobby_applications: {
        Row: {
          applicant_id: string
          created_at: string
          id: string
          introduction: string
          portfolio_links: string[] | null
          reviewed_at: string | null
          reviewed_by: string | null
          room_id: string
          status: Database["public"]["Enums"]["lobby_application_status"]
          target_role: Database["public"]["Enums"]["freelancer_role"]
        }
        Insert: {
          applicant_id: string
          created_at?: string
          id?: string
          introduction: string
          portfolio_links?: string[] | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          room_id: string
          status?: Database["public"]["Enums"]["lobby_application_status"]
          target_role: Database["public"]["Enums"]["freelancer_role"]
        }
        Update: {
          applicant_id?: string
          created_at?: string
          id?: string
          introduction?: string
          portfolio_links?: string[] | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          room_id?: string
          status?: Database["public"]["Enums"]["lobby_application_status"]
          target_role?: Database["public"]["Enums"]["freelancer_role"]
        }
        Relationships: [
          {
            foreignKeyName: "lobby_applications_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "lobby_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      lobby_room_members: {
        Row: {
          id: string
          is_ready: boolean
          joined_at: string
          role: Database["public"]["Enums"]["freelancer_role"]
          room_id: string
          user_id: string
        }
        Insert: {
          id?: string
          is_ready?: boolean
          joined_at?: string
          role: Database["public"]["Enums"]["freelancer_role"]
          room_id: string
          user_id: string
        }
        Update: {
          id?: string
          is_ready?: boolean
          joined_at?: string
          role?: Database["public"]["Enums"]["freelancer_role"]
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lobby_room_members_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "lobby_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      lobby_room_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          room_id: string
          sender_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          room_id: string
          sender_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          room_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lobby_room_messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "lobby_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      lobby_room_roles: {
        Row: {
          created_at: string
          headcount: number
          id: string
          min_on_time_rate: number | null
          min_rank_tier: Database["public"]["Enums"]["rank_tier"] | null
          profit_share_percentage: number
          role: Database["public"]["Enums"]["freelancer_role"]
          room_id: string
        }
        Insert: {
          created_at?: string
          headcount?: number
          id?: string
          min_on_time_rate?: number | null
          min_rank_tier?: Database["public"]["Enums"]["rank_tier"] | null
          profit_share_percentage?: number
          role: Database["public"]["Enums"]["freelancer_role"]
          room_id: string
        }
        Update: {
          created_at?: string
          headcount?: number
          id?: string
          min_on_time_rate?: number | null
          min_rank_tier?: Database["public"]["Enums"]["rank_tier"] | null
          profit_share_percentage?: number
          role?: Database["public"]["Enums"]["freelancer_role"]
          room_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lobby_room_roles_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "lobby_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      lobby_rooms: {
        Row: {
          created_at: string
          description: string | null
          id: string
          min_first_pass_rate: number | null
          min_on_time_rate: number | null
          min_rank_tier: Database["public"]["Enums"]["rank_tier"] | null
          name: string
          owner_id: string
          status: Database["public"]["Enums"]["lobby_room_status"]
          target_project_id: string | null
          updated_at: string
          visibility: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          min_first_pass_rate?: number | null
          min_on_time_rate?: number | null
          min_rank_tier?: Database["public"]["Enums"]["rank_tier"] | null
          name: string
          owner_id: string
          status?: Database["public"]["Enums"]["lobby_room_status"]
          target_project_id?: string | null
          updated_at?: string
          visibility?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          min_first_pass_rate?: number | null
          min_on_time_rate?: number | null
          min_rank_tier?: Database["public"]["Enums"]["rank_tier"] | null
          name?: string
          owner_id?: string
          status?: Database["public"]["Enums"]["lobby_room_status"]
          target_project_id?: string | null
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "lobby_rooms_target_project_id_fkey"
            columns: ["target_project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      login_sessions: {
        Row: {
          browser_info: string | null
          created_at: string
          device_info: string | null
          id: string
          ip_address: string | null
          is_current: boolean | null
          last_active_at: string
          location: string | null
          user_id: string
        }
        Insert: {
          browser_info?: string | null
          created_at?: string
          device_info?: string | null
          id?: string
          ip_address?: string | null
          is_current?: boolean | null
          last_active_at?: string
          location?: string | null
          user_id: string
        }
        Update: {
          browser_info?: string | null
          created_at?: string
          device_info?: string | null
          id?: string
          ip_address?: string | null
          is_current?: boolean | null
          last_active_at?: string
          location?: string | null
          user_id?: string
        }
        Relationships: []
      }
      mbti_progress: {
        Row: {
          answers: Json
          current_question: number
          id: string
          started_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          answers?: Json
          current_question?: number
          id?: string
          started_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          answers?: Json
          current_question?: number
          id?: string
          started_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      mbti_questions: {
        Row: {
          a_preference: string
          b_preference: string
          created_at: string
          dimension: Database["public"]["Enums"]["mbti_dimension"]
          id: string
          option_a: string
          option_b: string
          question_number: number
          question_text: string
        }
        Insert: {
          a_preference: string
          b_preference: string
          created_at?: string
          dimension: Database["public"]["Enums"]["mbti_dimension"]
          id?: string
          option_a: string
          option_b: string
          question_number: number
          question_text: string
        }
        Update: {
          a_preference?: string
          b_preference?: string
          created_at?: string
          dimension?: Database["public"]["Enums"]["mbti_dimension"]
          id?: string
          option_a?: string
          option_b?: string
          question_number?: number
          question_text?: string
        }
        Relationships: []
      }
      mbti_results: {
        Row: {
          completed_at: string
          created_at: string
          e_score: number
          f_score: number
          i_score: number
          id: string
          j_score: number
          mbti_type: Database["public"]["Enums"]["mbti_type"]
          n_score: number
          p_score: number
          s_score: number
          t_score: number
          user_id: string
        }
        Insert: {
          completed_at?: string
          created_at?: string
          e_score?: number
          f_score?: number
          i_score?: number
          id?: string
          j_score?: number
          mbti_type: Database["public"]["Enums"]["mbti_type"]
          n_score?: number
          p_score?: number
          s_score?: number
          t_score?: number
          user_id: string
        }
        Update: {
          completed_at?: string
          created_at?: string
          e_score?: number
          f_score?: number
          i_score?: number
          id?: string
          j_score?: number
          mbti_type?: Database["public"]["Enums"]["mbti_type"]
          n_score?: number
          p_score?: number
          s_score?: number
          t_score?: number
          user_id?: string
        }
        Relationships: []
      }
      milestone_deliveries: {
        Row: {
          attachments: string[] | null
          description: string
          id: string
          milestone_id: string
          review_notes: string | null
          reviewed_at: string | null
          status: Database["public"]["Enums"]["delivery_status"]
          submitted_at: string
          submitted_by: string
        }
        Insert: {
          attachments?: string[] | null
          description: string
          id?: string
          milestone_id: string
          review_notes?: string | null
          reviewed_at?: string | null
          status?: Database["public"]["Enums"]["delivery_status"]
          submitted_at?: string
          submitted_by: string
        }
        Update: {
          attachments?: string[] | null
          description?: string
          id?: string
          milestone_id?: string
          review_notes?: string | null
          reviewed_at?: string | null
          status?: Database["public"]["Enums"]["delivery_status"]
          submitted_at?: string
          submitted_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "milestone_deliveries_milestone_id_fkey"
            columns: ["milestone_id"]
            isOneToOne: false
            referencedRelation: "milestones"
            referencedColumns: ["id"]
          },
        ]
      }
      milestones: {
        Row: {
          amount: number
          approved_at: string | null
          created_at: string
          deadline_at: string | null
          delivered_at: string | null
          description: string | null
          estimated_days: number | null
          id: string
          order_index: number
          paid_at: string | null
          percentage: number
          project_id: string
          status: Database["public"]["Enums"]["milestone_status"]
          title: string
          updated_at: string
        }
        Insert: {
          amount: number
          approved_at?: string | null
          created_at?: string
          deadline_at?: string | null
          delivered_at?: string | null
          description?: string | null
          estimated_days?: number | null
          id?: string
          order_index?: number
          paid_at?: string | null
          percentage: number
          project_id: string
          status?: Database["public"]["Enums"]["milestone_status"]
          title: string
          updated_at?: string
        }
        Update: {
          amount?: number
          approved_at?: string | null
          created_at?: string
          deadline_at?: string | null
          delivered_at?: string | null
          description?: string | null
          estimated_days?: number | null
          id?: string
          order_index?: number
          paid_at?: string | null
          percentage?: number
          project_id?: string
          status?: Database["public"]["Enums"]["milestone_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "milestones_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_settings: {
        Row: {
          created_at: string
          desktop_notifications: boolean | null
          email_daily_digest: boolean | null
          email_new_bid: boolean | null
          email_new_message: boolean | null
          email_payment: boolean | null
          id: string
          notification_frequency: string | null
          sound_enabled: boolean | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          desktop_notifications?: boolean | null
          email_daily_digest?: boolean | null
          email_new_bid?: boolean | null
          email_new_message?: boolean | null
          email_payment?: boolean | null
          id?: string
          notification_frequency?: string | null
          sound_enabled?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          desktop_notifications?: boolean | null
          email_daily_digest?: boolean | null
          email_new_bid?: boolean | null
          email_new_message?: boolean | null
          email_payment?: boolean | null
          id?: string
          notification_frequency?: string | null
          sound_enabled?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          related_project_id: string | null
          related_url: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          related_project_id?: string | null
          related_url?: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          related_project_id?: string | null
          related_url?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_related_project_id_fkey"
            columns: ["related_project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          account_last_four: string | null
          account_name: string | null
          bank_code: string | null
          bank_name: string | null
          card_brand: string | null
          card_expiry_month: number | null
          card_expiry_year: number | null
          card_last_four: string | null
          created_at: string
          id: string
          is_default: boolean
          is_verified: boolean
          nickname: string | null
          type: Database["public"]["Enums"]["payment_method_type"]
          updated_at: string
          user_id: string
        }
        Insert: {
          account_last_four?: string | null
          account_name?: string | null
          bank_code?: string | null
          bank_name?: string | null
          card_brand?: string | null
          card_expiry_month?: number | null
          card_expiry_year?: number | null
          card_last_four?: string | null
          created_at?: string
          id?: string
          is_default?: boolean
          is_verified?: boolean
          nickname?: string | null
          type: Database["public"]["Enums"]["payment_method_type"]
          updated_at?: string
          user_id: string
        }
        Update: {
          account_last_four?: string | null
          account_name?: string | null
          bank_code?: string | null
          bank_name?: string | null
          card_brand?: string | null
          card_expiry_month?: number | null
          card_expiry_year?: number | null
          card_last_four?: string | null
          created_at?: string
          id?: string
          is_default?: boolean
          is_verified?: boolean
          nickname?: string | null
          type?: Database["public"]["Enums"]["payment_method_type"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      portfolio_items: {
        Row: {
          created_at: string
          description: string | null
          end_date: string | null
          id: string
          order_index: number
          project_url: string | null
          start_date: string | null
          technologies: string[] | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          order_index?: number
          project_url?: string | null
          start_date?: string | null
          technologies?: string[] | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          order_index?: number
          project_url?: string | null
          start_date?: string | null
          technologies?: string[] | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      privacy_settings: {
        Row: {
          allow_search_indexing: boolean | null
          contact_visibility: Database["public"]["Enums"]["contact_visibility"]
          created_at: string
          id: string
          profile_visibility: Database["public"]["Enums"]["profile_visibility"]
          show_in_leaderboard: boolean | null
          show_in_talent_pool: boolean | null
          updated_at: string
          user_id: string
        }
        Insert: {
          allow_search_indexing?: boolean | null
          contact_visibility?: Database["public"]["Enums"]["contact_visibility"]
          created_at?: string
          id?: string
          profile_visibility?: Database["public"]["Enums"]["profile_visibility"]
          show_in_leaderboard?: boolean | null
          show_in_talent_pool?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          allow_search_indexing?: boolean | null
          contact_visibility?: Database["public"]["Enums"]["contact_visibility"]
          created_at?: string
          id?: string
          profile_visibility?: Database["public"]["Enums"]["profile_visibility"]
          show_in_leaderboard?: boolean | null
          show_in_talent_pool?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          email: string
          experience_level:
            | Database["public"]["Enums"]["experience_level"]
            | null
          hours_per_week: number | null
          id: string
          location: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          timezone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          email: string
          experience_level?:
            | Database["public"]["Enums"]["experience_level"]
            | null
          hours_per_week?: number | null
          id?: string
          location?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          timezone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          email?: string
          experience_level?:
            | Database["public"]["Enums"]["experience_level"]
            | null
          hours_per_week?: number | null
          id?: string
          location?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          timezone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      project_favorites: {
        Row: {
          created_at: string
          id: string
          project_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          project_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_favorites_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_members: {
        Row: {
          id: string
          joined_at: string
          project_id: string
          role: Database["public"]["Enums"]["freelancer_role"] | null
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string
          project_id: string
          role?: Database["public"]["Enums"]["freelancer_role"] | null
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          project_id?: string
          role?: Database["public"]["Enums"]["freelancer_role"] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_members_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_messages: {
        Row: {
          attachments: string[] | null
          content: string
          created_at: string
          id: string
          project_id: string
          sender_id: string
        }
        Insert: {
          attachments?: string[] | null
          content: string
          created_at?: string
          id?: string
          project_id: string
          sender_id: string
        }
        Update: {
          attachments?: string[] | null
          content?: string
          created_at?: string
          id?: string
          project_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_messages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_qa: {
        Row: {
          answer: string | null
          answered_at: string | null
          answered_by: string | null
          asked_by: string
          created_at: string
          id: string
          project_id: string
          question: string
        }
        Insert: {
          answer?: string | null
          answered_at?: string | null
          answered_by?: string | null
          asked_by: string
          created_at?: string
          id?: string
          project_id: string
          question: string
        }
        Update: {
          answer?: string | null
          answered_at?: string | null
          answered_by?: string | null
          asked_by?: string
          created_at?: string
          id?: string
          project_id?: string
          question?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_qa_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_team_roles: {
        Row: {
          created_at: string
          headcount: number
          id: string
          min_on_time_rate: number | null
          min_rank_tier: Database["public"]["Enums"]["rank_tier"] | null
          project_id: string
          role: Database["public"]["Enums"]["freelancer_role"]
        }
        Insert: {
          created_at?: string
          headcount?: number
          id?: string
          min_on_time_rate?: number | null
          min_rank_tier?: Database["public"]["Enums"]["rank_tier"] | null
          project_id: string
          role: Database["public"]["Enums"]["freelancer_role"]
        }
        Update: {
          created_at?: string
          headcount?: number
          id?: string
          min_on_time_rate?: number | null
          min_rank_tier?: Database["public"]["Enums"]["rank_tier"] | null
          project_id?: string
          role?: Database["public"]["Enums"]["freelancer_role"]
        }
        Relationships: [
          {
            foreignKeyName: "project_team_roles_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          budget_max: number | null
          budget_min: number | null
          budget_range: Database["public"]["Enums"]["budget_range"] | null
          category: Database["public"]["Enums"]["project_category"]
          client_id: string
          created_at: string
          deadline_at: string | null
          description: string
          difficulty: Database["public"]["Enums"]["project_difficulty"] | null
          duration_weeks: number | null
          id: string
          is_anonymous: boolean
          project_type: Database["public"]["Enums"]["project_type"]
          skills: string[] | null
          status: Database["public"]["Enums"]["project_status"]
          title: string
          updated_at: string
        }
        Insert: {
          budget_max?: number | null
          budget_min?: number | null
          budget_range?: Database["public"]["Enums"]["budget_range"] | null
          category?: Database["public"]["Enums"]["project_category"]
          client_id: string
          created_at?: string
          deadline_at?: string | null
          description: string
          difficulty?: Database["public"]["Enums"]["project_difficulty"] | null
          duration_weeks?: number | null
          id?: string
          is_anonymous?: boolean
          project_type?: Database["public"]["Enums"]["project_type"]
          skills?: string[] | null
          status?: Database["public"]["Enums"]["project_status"]
          title: string
          updated_at?: string
        }
        Update: {
          budget_max?: number | null
          budget_min?: number | null
          budget_range?: Database["public"]["Enums"]["budget_range"] | null
          category?: Database["public"]["Enums"]["project_category"]
          client_id?: string
          created_at?: string
          deadline_at?: string | null
          description?: string
          difficulty?: Database["public"]["Enums"]["project_difficulty"] | null
          duration_weeks?: number | null
          id?: string
          is_anonymous?: boolean
          project_type?: Database["public"]["Enums"]["project_type"]
          skills?: string[] | null
          status?: Database["public"]["Enums"]["project_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      rank_history: {
        Row: {
          global_rank: number | null
          id: string
          rank_tier: Database["public"]["Enums"]["rank_tier"]
          rating_points: number
          recorded_at: string
          role_rank: number | null
          user_id: string
        }
        Insert: {
          global_rank?: number | null
          id?: string
          rank_tier: Database["public"]["Enums"]["rank_tier"]
          rating_points?: number
          recorded_at?: string
          role_rank?: number | null
          user_id: string
        }
        Update: {
          global_rank?: number | null
          id?: string
          rank_tier?: Database["public"]["Enums"]["rank_tier"]
          rating_points?: number
          recorded_at?: string
          role_rank?: number | null
          user_id?: string
        }
        Relationships: []
      }
      security_settings: {
        Row: {
          created_at: string
          id: string
          two_factor_enabled: boolean | null
          two_factor_method: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          two_factor_enabled?: boolean | null
          two_factor_method?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          two_factor_enabled?: boolean | null
          two_factor_method?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      service_settings: {
        Row: {
          accept_fixed_price: boolean | null
          accept_hourly: boolean | null
          accept_long_term: boolean | null
          availability: Database["public"]["Enums"]["work_availability"]
          created_at: string
          hourly_rate_max: number | null
          hourly_rate_min: number | null
          hours_per_week: string | null
          id: string
          project_budget_min: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          accept_fixed_price?: boolean | null
          accept_hourly?: boolean | null
          accept_long_term?: boolean | null
          availability?: Database["public"]["Enums"]["work_availability"]
          created_at?: string
          hourly_rate_max?: number | null
          hourly_rate_min?: number | null
          hours_per_week?: string | null
          id?: string
          project_budget_min?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          accept_fixed_price?: boolean | null
          accept_hourly?: boolean | null
          accept_long_term?: boolean | null
          availability?: Database["public"]["Enums"]["work_availability"]
          created_at?: string
          hourly_rate_max?: number | null
          hourly_rate_min?: number | null
          hours_per_week?: string | null
          id?: string
          project_budget_min?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      talent_favorites: {
        Row: {
          created_at: string
          freelancer_id: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          freelancer_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          freelancer_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "talent_favorites_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "freelancer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          completed_at: string | null
          counterparty_id: string | null
          counterparty_name: string | null
          created_at: string
          description: string | null
          fee: number
          id: string
          metadata: Json | null
          net_amount: number
          payment_method_id: string | null
          related_milestone_id: string | null
          related_project_id: string | null
          status: Database["public"]["Enums"]["transaction_status"]
          transaction_number: string
          type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
        }
        Insert: {
          amount: number
          completed_at?: string | null
          counterparty_id?: string | null
          counterparty_name?: string | null
          created_at?: string
          description?: string | null
          fee?: number
          id?: string
          metadata?: Json | null
          net_amount: number
          payment_method_id?: string | null
          related_milestone_id?: string | null
          related_project_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          transaction_number: string
          type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
        }
        Update: {
          amount?: number
          completed_at?: string | null
          counterparty_id?: string | null
          counterparty_name?: string | null
          created_at?: string
          description?: string | null
          fee?: number
          id?: string
          metadata?: Json | null
          net_amount?: number
          payment_method_id?: string | null
          related_milestone_id?: string | null
          related_project_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          transaction_number?: string
          type?: Database["public"]["Enums"]["transaction_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_related_milestone_id_fkey"
            columns: ["related_milestone_id"]
            isOneToOne: false
            referencedRelation: "milestones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_related_project_id_fkey"
            columns: ["related_project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_skills: {
        Row: {
          category: string
          created_at: string
          id: string
          skill_name: string
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string
          id?: string
          skill_name: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          skill_name?: string
          user_id?: string
        }
        Relationships: []
      }
      withdrawal_settings: {
        Row: {
          auto_withdraw: boolean
          created_at: string
          id: string
          identity_type: string
          updated_at: string
          user_id: string
          withdraw_frequency: string
          withdraw_threshold: number
        }
        Insert: {
          auto_withdraw?: boolean
          created_at?: string
          id?: string
          identity_type?: string
          updated_at?: string
          user_id: string
          withdraw_frequency?: string
          withdraw_threshold?: number
        }
        Update: {
          auto_withdraw?: boolean
          created_at?: string
          id?: string
          identity_type?: string
          updated_at?: string
          user_id?: string
          withdraw_frequency?: string
          withdraw_threshold?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      bid_status:
        | "pending"
        | "shortlisted"
        | "accepted"
        | "rejected"
        | "withdrawn"
      budget_range:
        | "under_10k"
        | "range_10k_30k"
        | "range_30k_100k"
        | "range_100k_300k"
        | "over_300k"
      change_request_status: "pending" | "approved" | "rejected"
      contact_visibility: "clients_only" | "on_share"
      delivery_status: "pending" | "submitted" | "approved" | "rejected"
      dispute_status: "open" | "under_review" | "resolved" | "escalated"
      experience_level: "less_than_1" | "1_to_3" | "3_to_5" | "over_5"
      freelancer_role:
        | "frontend"
        | "backend"
        | "fullstack"
        | "ui_ux"
        | "pm"
        | "devops"
        | "qa"
      id_document_type: "national_id" | "passport" | "resident_cert"
      knowledge_category:
        | "入門指南"
        | "發案流程"
        | "接案流程"
        | "金流相關"
        | "爭議處理"
        | "帳號設定"
      kyc_status: "pending" | "submitted" | "approved" | "rejected"
      learning_category: "技術" | "溝通" | "接案技巧" | "財務管理"
      lobby_application_status:
        | "pending"
        | "accepted"
        | "rejected"
        | "withdrawn"
      lobby_room_status:
        | "recruiting"
        | "almost_full"
        | "full"
        | "bidding"
        | "closed"
      mbti_dimension: "EI" | "SN" | "TF" | "JP"
      mbti_type:
        | "INTJ"
        | "INTP"
        | "ENTJ"
        | "ENTP"
        | "INFJ"
        | "INFP"
        | "ENFJ"
        | "ENFP"
        | "ISTJ"
        | "ISFJ"
        | "ESTJ"
        | "ESFJ"
        | "ISTP"
        | "ISFP"
        | "ESTP"
        | "ESFP"
      milestone_status:
        | "pending"
        | "in_progress"
        | "delivered"
        | "revision_requested"
        | "approved"
        | "paid"
      notification_type:
        | "bid_received"
        | "bid_accepted"
        | "bid_rejected"
        | "project_status"
        | "payment_received"
        | "payment_sent"
        | "milestone_approved"
        | "milestone_rejected"
        | "team_invite"
        | "team_accepted"
        | "system_announcement"
        | "account_security"
      payment_method_type:
        | "credit_card"
        | "bank_transfer"
        | "atm"
        | "convenience"
      profile_visibility: "public" | "members_only" | "clients_only"
      project_category:
        | "web_development"
        | "app_development"
        | "ui_ux"
        | "backend_api"
        | "database"
        | "devops"
        | "ai_ml"
        | "other"
      project_difficulty: "easy" | "medium" | "hard" | "complex"
      project_status:
        | "draft"
        | "matching"
        | "in_progress"
        | "negotiating"
        | "active"
        | "pending_completion"
        | "completed"
        | "cancelled"
      project_type: "solo" | "team"
      rank_tier:
        | "iron"
        | "bronze"
        | "silver"
        | "gold"
        | "platinum"
        | "diamond"
        | "master"
        | "grandmaster"
      report_type:
        | "income_expense"
        | "project_reconcile"
        | "monthly_summary"
        | "annual_income"
        | "invoice_list"
      transaction_status: "pending" | "completed" | "failed" | "cancelled"
      transaction_type:
        | "deposit"
        | "escrow"
        | "release"
        | "receive"
        | "withdraw"
        | "refund"
        | "fee"
        | "adjustment"
      user_role: "client" | "freelancer"
      work_availability: "available" | "busy" | "unavailable"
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
      bid_status: [
        "pending",
        "shortlisted",
        "accepted",
        "rejected",
        "withdrawn",
      ],
      budget_range: [
        "under_10k",
        "range_10k_30k",
        "range_30k_100k",
        "range_100k_300k",
        "over_300k",
      ],
      change_request_status: ["pending", "approved", "rejected"],
      contact_visibility: ["clients_only", "on_share"],
      delivery_status: ["pending", "submitted", "approved", "rejected"],
      dispute_status: ["open", "under_review", "resolved", "escalated"],
      experience_level: ["less_than_1", "1_to_3", "3_to_5", "over_5"],
      freelancer_role: [
        "frontend",
        "backend",
        "fullstack",
        "ui_ux",
        "pm",
        "devops",
        "qa",
      ],
      id_document_type: ["national_id", "passport", "resident_cert"],
      knowledge_category: [
        "入門指南",
        "發案流程",
        "接案流程",
        "金流相關",
        "爭議處理",
        "帳號設定",
      ],
      kyc_status: ["pending", "submitted", "approved", "rejected"],
      learning_category: ["技術", "溝通", "接案技巧", "財務管理"],
      lobby_application_status: [
        "pending",
        "accepted",
        "rejected",
        "withdrawn",
      ],
      lobby_room_status: [
        "recruiting",
        "almost_full",
        "full",
        "bidding",
        "closed",
      ],
      mbti_dimension: ["EI", "SN", "TF", "JP"],
      mbti_type: [
        "INTJ",
        "INTP",
        "ENTJ",
        "ENTP",
        "INFJ",
        "INFP",
        "ENFJ",
        "ENFP",
        "ISTJ",
        "ISFJ",
        "ESTJ",
        "ESFJ",
        "ISTP",
        "ISFP",
        "ESTP",
        "ESFP",
      ],
      milestone_status: [
        "pending",
        "in_progress",
        "delivered",
        "revision_requested",
        "approved",
        "paid",
      ],
      notification_type: [
        "bid_received",
        "bid_accepted",
        "bid_rejected",
        "project_status",
        "payment_received",
        "payment_sent",
        "milestone_approved",
        "milestone_rejected",
        "team_invite",
        "team_accepted",
        "system_announcement",
        "account_security",
      ],
      payment_method_type: [
        "credit_card",
        "bank_transfer",
        "atm",
        "convenience",
      ],
      profile_visibility: ["public", "members_only", "clients_only"],
      project_category: [
        "web_development",
        "app_development",
        "ui_ux",
        "backend_api",
        "database",
        "devops",
        "ai_ml",
        "other",
      ],
      project_difficulty: ["easy", "medium", "hard", "complex"],
      project_status: [
        "draft",
        "matching",
        "in_progress",
        "negotiating",
        "active",
        "pending_completion",
        "completed",
        "cancelled",
      ],
      project_type: ["solo", "team"],
      rank_tier: [
        "iron",
        "bronze",
        "silver",
        "gold",
        "platinum",
        "diamond",
        "master",
        "grandmaster",
      ],
      report_type: [
        "income_expense",
        "project_reconcile",
        "monthly_summary",
        "annual_income",
        "invoice_list",
      ],
      transaction_status: ["pending", "completed", "failed", "cancelled"],
      transaction_type: [
        "deposit",
        "escrow",
        "release",
        "receive",
        "withdraw",
        "refund",
        "fee",
        "adjustment",
      ],
      user_role: ["client", "freelancer"],
      work_availability: ["available", "busy", "unavailable"],
    },
  },
} as const
