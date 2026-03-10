-- Create project category enum
CREATE TYPE public.project_category AS ENUM (
  'web_development',
  'app_development',
  'ui_ux',
  'backend_api',
  'database',
  'devops',
  'ai_ml',
  'other'
);

-- Create project status enum
CREATE TYPE public.project_status AS ENUM (
  'draft',
  'matching',
  'in_progress',
  'completed',
  'cancelled'
);

-- Create project type enum
CREATE TYPE public.project_type AS ENUM ('solo', 'team');

-- Create budget range enum
CREATE TYPE public.budget_range AS ENUM (
  'under_10k',
  'range_10k_30k',
  'range_30k_100k',
  'range_100k_300k',
  'over_300k'
);

-- Create freelancer role enum
CREATE TYPE public.freelancer_role AS ENUM (
  'frontend',
  'backend',
  'fullstack',
  'ui_ux',
  'pm',
  'devops',
  'qa'
);

-- Create rank tier enum
CREATE TYPE public.rank_tier AS ENUM (
  'iron',
  'bronze',
  'silver',
  'gold',
  'platinum',
  'diamond',
  'master',
  'grandmaster'
);

-- Create projects table
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category project_category NOT NULL DEFAULT 'other',
  project_type project_type NOT NULL DEFAULT 'solo',
  budget_min INTEGER,
  budget_max INTEGER,
  budget_range budget_range,
  duration_weeks INTEGER,
  skills TEXT[] DEFAULT '{}',
  status project_status NOT NULL DEFAULT 'draft',
  is_anonymous BOOLEAN NOT NULL DEFAULT true,
  deadline_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create freelancer_profiles table (extended profile info for freelancers)
CREATE TABLE public.freelancer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role freelancer_role NOT NULL DEFAULT 'fullstack',
  rank_tier rank_tier NOT NULL DEFAULT 'iron',
  location TEXT,
  skills TEXT[] DEFAULT '{}',
  hourly_rate INTEGER,
  is_available BOOLEAN NOT NULL DEFAULT true,
  on_time_rate NUMERIC(5,2) DEFAULT 0,
  first_pass_rate NUMERIC(5,2) DEFAULT 0,
  completed_projects INTEGER DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  average_rating NUMERIC(3,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for projects
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Public can view matching projects
CREATE POLICY "Anyone can view matching projects"
  ON public.projects FOR SELECT
  USING (status = 'matching');

-- Clients can manage their own projects
CREATE POLICY "Clients can insert their own projects"
  ON public.projects FOR INSERT
  WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Clients can update their own projects"
  ON public.projects FOR UPDATE
  USING (auth.uid() = client_id);

CREATE POLICY "Clients can delete their own projects"
  ON public.projects FOR DELETE
  USING (auth.uid() = client_id);

-- Enable RLS for freelancer_profiles
ALTER TABLE public.freelancer_profiles ENABLE ROW LEVEL SECURITY;

-- Anyone can view freelancer profiles
CREATE POLICY "Anyone can view freelancer profiles"
  ON public.freelancer_profiles FOR SELECT
  USING (true);

-- Users can manage their own freelancer profile
CREATE POLICY "Users can insert their own freelancer profile"
  ON public.freelancer_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own freelancer profile"
  ON public.freelancer_profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Create trigger for projects updated_at
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger for freelancer_profiles updated_at
CREATE TRIGGER update_freelancer_profiles_updated_at
  BEFORE UPDATE ON public.freelancer_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for better query performance
CREATE INDEX idx_projects_status ON public.projects(status);
CREATE INDEX idx_projects_category ON public.projects(category);
CREATE INDEX idx_freelancer_profiles_role ON public.freelancer_profiles(role);
CREATE INDEX idx_freelancer_profiles_rank ON public.freelancer_profiles(rank_tier);