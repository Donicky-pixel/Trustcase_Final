-- =============================================
-- Profile Module: Extended profile data, portfolio, KYC, user rankings
-- =============================================

-- Create enums
CREATE TYPE public.kyc_status AS ENUM ('pending', 'submitted', 'approved', 'rejected');
CREATE TYPE public.id_document_type AS ENUM ('national_id', 'passport', 'resident_cert');
CREATE TYPE public.experience_level AS ENUM ('less_than_1', '1_to_3', '3_to_5', 'over_5');
CREATE TYPE public.work_availability AS ENUM ('available', 'busy', 'unavailable');
CREATE TYPE public.profile_visibility AS ENUM ('public', 'members_only', 'clients_only');
CREATE TYPE public.contact_visibility AS ENUM ('clients_only', 'on_share');

-- =============================================
-- Extend profiles table with additional fields
-- =============================================
ALTER TABLE public.profiles
ADD COLUMN location text,
ADD COLUMN experience_level public.experience_level DEFAULT 'less_than_1',
ADD COLUMN timezone text DEFAULT 'Asia/Taipei',
ADD COLUMN hours_per_week integer DEFAULT 0;

-- =============================================
-- KYC verification table
-- =============================================
CREATE TABLE public.kyc_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  document_type public.id_document_type NOT NULL DEFAULT 'national_id',
  document_front_url text,
  document_back_url text,
  selfie_url text,
  status public.kyc_status NOT NULL DEFAULT 'pending',
  rejection_reason text,
  submitted_at timestamp with time zone,
  reviewed_at timestamp with time zone,
  reviewed_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.kyc_verifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own KYC" ON public.kyc_verifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own KYC" ON public.kyc_verifications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update pending KYC" ON public.kyc_verifications
  FOR UPDATE USING (auth.uid() = user_id AND status = 'pending');

-- =============================================
-- Portfolio items table
-- =============================================
CREATE TABLE public.portfolio_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  thumbnail_url text,
  project_url text,
  technologies text[] DEFAULT '{}',
  start_date date,
  end_date date,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all portfolio items" ON public.portfolio_items
  FOR SELECT USING (true);

CREATE POLICY "Users can manage their own portfolio" ON public.portfolio_items
  FOR ALL USING (auth.uid() = user_id);

CREATE INDEX idx_portfolio_items_user_id ON public.portfolio_items(user_id);
CREATE INDEX idx_portfolio_items_order ON public.portfolio_items(user_id, order_index);

-- =============================================
-- User skills table (normalized)
-- =============================================
CREATE TABLE public.user_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  category text NOT NULL, -- 'language', 'framework', 'domain'
  skill_name text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, category, skill_name)
);

ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view user skills" ON public.user_skills
  FOR SELECT USING (true);

CREATE POLICY "Users can manage their own skills" ON public.user_skills
  FOR ALL USING (auth.uid() = user_id);

CREATE INDEX idx_user_skills_user_id ON public.user_skills(user_id);

-- =============================================
-- Service settings table (for freelancers)
-- =============================================
CREATE TABLE public.service_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  availability public.work_availability NOT NULL DEFAULT 'available',
  hourly_rate_min integer,
  hourly_rate_max integer,
  project_budget_min integer,
  accept_fixed_price boolean DEFAULT true,
  accept_hourly boolean DEFAULT true,
  accept_long_term boolean DEFAULT false,
  hours_per_week text DEFAULT '20-30',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.service_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view service settings" ON public.service_settings
  FOR SELECT USING (true);

CREATE POLICY "Users can manage their own service settings" ON public.service_settings
  FOR ALL USING (auth.uid() = user_id);

-- =============================================
-- Privacy settings table
-- =============================================
CREATE TABLE public.privacy_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  profile_visibility public.profile_visibility NOT NULL DEFAULT 'public',
  contact_visibility public.contact_visibility NOT NULL DEFAULT 'clients_only',
  allow_search_indexing boolean DEFAULT false,
  show_in_leaderboard boolean DEFAULT true,
  show_in_talent_pool boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.privacy_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own privacy settings" ON public.privacy_settings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own privacy settings" ON public.privacy_settings
  FOR ALL USING (auth.uid() = user_id);

-- =============================================
-- Security settings (2FA, login sessions)
-- =============================================
CREATE TABLE public.security_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  two_factor_enabled boolean DEFAULT false,
  two_factor_method text, -- 'app', 'sms', 'email'
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.security_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own security settings" ON public.security_settings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own security settings" ON public.security_settings
  FOR ALL USING (auth.uid() = user_id);

-- =============================================
-- Login sessions table
-- =============================================
CREATE TABLE public.login_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  device_info text,
  browser_info text,
  ip_address text,
  location text,
  is_current boolean DEFAULT false,
  last_active_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.login_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own sessions" ON public.login_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own sessions" ON public.login_sessions
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_login_sessions_user_id ON public.login_sessions(user_id);

-- =============================================
-- User rank history (for tracking progress)
-- =============================================
CREATE TABLE public.rank_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  rank_tier public.rank_tier NOT NULL,
  rating_points integer NOT NULL DEFAULT 0,
  global_rank integer,
  role_rank integer,
  recorded_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.rank_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own rank history" ON public.rank_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert rank history" ON public.rank_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_rank_history_user_id ON public.rank_history(user_id, recorded_at DESC);

-- =============================================
-- Add updated_at triggers
-- =============================================
CREATE TRIGGER update_kyc_verifications_updated_at
  BEFORE UPDATE ON public.kyc_verifications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_portfolio_items_updated_at
  BEFORE UPDATE ON public.portfolio_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_service_settings_updated_at
  BEFORE UPDATE ON public.service_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_privacy_settings_updated_at
  BEFORE UPDATE ON public.privacy_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_security_settings_updated_at
  BEFORE UPDATE ON public.security_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();