-- Create enum for bid status
CREATE TYPE public.bid_status AS ENUM ('pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn');

-- Create enum for milestone status
CREATE TYPE public.milestone_status AS ENUM ('pending', 'in_progress', 'delivered', 'revision_requested', 'approved', 'paid');

-- Create enum for delivery status
CREATE TYPE public.delivery_status AS ENUM ('pending', 'submitted', 'approved', 'rejected');

-- Create enum for change request status
CREATE TYPE public.change_request_status AS ENUM ('pending', 'approved', 'rejected');

-- Create enum for dispute status
CREATE TYPE public.dispute_status AS ENUM ('open', 'under_review', 'resolved', 'escalated');

-- Create enum for project difficulty
CREATE TYPE public.project_difficulty AS ENUM ('easy', 'medium', 'hard', 'complex');

-- Create bids table
CREATE TABLE public.bids (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  freelancer_id UUID NOT NULL,
  proposed_amount INTEGER NOT NULL,
  proposed_duration_weeks INTEGER NOT NULL,
  proposal_summary TEXT NOT NULL,
  portfolio_links TEXT[] DEFAULT '{}',
  status bid_status NOT NULL DEFAULT 'pending',
  viewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(project_id, freelancer_id)
);

-- Create project_team_roles table (for Team type projects)
CREATE TABLE public.project_team_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  role public.freelancer_role NOT NULL,
  headcount INTEGER NOT NULL DEFAULT 1,
  min_rank_tier public.rank_tier DEFAULT 'iron',
  min_on_time_rate NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create milestones table
CREATE TABLE public.milestones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  percentage INTEGER NOT NULL,
  amount INTEGER NOT NULL,
  estimated_days INTEGER,
  order_index INTEGER NOT NULL DEFAULT 0,
  status milestone_status NOT NULL DEFAULT 'pending',
  deadline_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  approved_at TIMESTAMP WITH TIME ZONE,
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create milestone_deliveries table
CREATE TABLE public.milestone_deliveries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  milestone_id UUID NOT NULL REFERENCES public.milestones(id) ON DELETE CASCADE,
  submitted_by UUID NOT NULL,
  description TEXT NOT NULL,
  attachments TEXT[] DEFAULT '{}',
  status delivery_status NOT NULL DEFAULT 'pending',
  review_notes TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE
);

-- Create acceptance_criteria table
CREATE TABLE public.acceptance_criteria (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  is_ai_generated BOOLEAN DEFAULT false,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create project_favorites table (bookmarks)
CREATE TABLE public.project_favorites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(project_id, user_id)
);

-- Create project_qa table
CREATE TABLE public.project_qa (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  asked_by UUID NOT NULL,
  question TEXT NOT NULL,
  answer TEXT,
  answered_by UUID,
  answered_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create project_messages table
CREATE TABLE public.project_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  content TEXT NOT NULL,
  attachments TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create change_requests table
CREATE TABLE public.change_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  requested_by UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  impact_assessment TEXT,
  additional_budget INTEGER DEFAULT 0,
  additional_days INTEGER DEFAULT 0,
  status change_request_status NOT NULL DEFAULT 'pending',
  reviewed_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create disputes table
CREATE TABLE public.disputes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES public.milestones(id) ON DELETE SET NULL,
  initiated_by UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status dispute_status NOT NULL DEFAULT 'open',
  resolution TEXT,
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create project_members table (for tracking project participants)
CREATE TABLE public.project_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role public.freelancer_role,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(project_id, user_id)
);

-- Add difficulty column to projects table
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS difficulty public.project_difficulty DEFAULT 'medium';

-- Enable RLS on all new tables
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_team_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestone_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.acceptance_criteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_qa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.change_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;

-- RLS Policies for bids
CREATE POLICY "Freelancers can view their own bids" ON public.bids FOR SELECT USING (auth.uid() = freelancer_id);
CREATE POLICY "Project owners can view bids on their projects" ON public.bids FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND client_id = auth.uid())
);
CREATE POLICY "Freelancers can submit bids" ON public.bids FOR INSERT WITH CHECK (auth.uid() = freelancer_id);
CREATE POLICY "Freelancers can update their own bids" ON public.bids FOR UPDATE USING (auth.uid() = freelancer_id);
CREATE POLICY "Freelancers can withdraw their own bids" ON public.bids FOR DELETE USING (auth.uid() = freelancer_id);
CREATE POLICY "Project owners can update bid status" ON public.bids FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND client_id = auth.uid())
);

-- RLS Policies for project_team_roles
CREATE POLICY "Anyone can view team roles for matching projects" ON public.project_team_roles FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND status = 'matching')
);
CREATE POLICY "Project owners can manage team roles" ON public.project_team_roles FOR ALL USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND client_id = auth.uid())
);

-- RLS Policies for milestones
CREATE POLICY "Project participants can view milestones" ON public.milestones FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND (client_id = auth.uid() OR status = 'matching'))
  OR EXISTS (SELECT 1 FROM public.project_members WHERE project_id = milestones.project_id AND user_id = auth.uid())
);
CREATE POLICY "Project owners can manage milestones" ON public.milestones FOR ALL USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND client_id = auth.uid())
);

-- RLS Policies for milestone_deliveries
CREATE POLICY "Project participants can view deliveries" ON public.milestone_deliveries FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.milestones m
    JOIN public.projects p ON m.project_id = p.id
    WHERE m.id = milestone_id AND (p.client_id = auth.uid() OR EXISTS (SELECT 1 FROM public.project_members pm WHERE pm.project_id = p.id AND pm.user_id = auth.uid()))
  )
);
CREATE POLICY "Project members can submit deliveries" ON public.milestone_deliveries FOR INSERT WITH CHECK (auth.uid() = submitted_by);
CREATE POLICY "Project owners can review deliveries" ON public.milestone_deliveries FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.milestones m
    JOIN public.projects p ON m.project_id = p.id
    WHERE m.id = milestone_id AND p.client_id = auth.uid()
  )
);

-- RLS Policies for acceptance_criteria
CREATE POLICY "Anyone can view criteria for matching projects" ON public.acceptance_criteria FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND status = 'matching')
);
CREATE POLICY "Project owners can manage criteria" ON public.acceptance_criteria FOR ALL USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND client_id = auth.uid())
);

-- RLS Policies for project_favorites
CREATE POLICY "Users can view their own favorites" ON public.project_favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their favorites" ON public.project_favorites FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for project_qa
CREATE POLICY "Anyone can view QA for matching projects" ON public.project_qa FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND status = 'matching')
);
CREATE POLICY "Authenticated users can ask questions" ON public.project_qa FOR INSERT WITH CHECK (auth.uid() = asked_by);
CREATE POLICY "Project owners can answer questions" ON public.project_qa FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND client_id = auth.uid())
);

-- RLS Policies for project_messages
CREATE POLICY "Project participants can view messages" ON public.project_messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND client_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.project_members WHERE project_id = project_messages.project_id AND user_id = auth.uid())
);
CREATE POLICY "Project participants can send messages" ON public.project_messages FOR INSERT WITH CHECK (
  auth.uid() = sender_id AND (
    EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND client_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.project_members WHERE project_id = project_messages.project_id AND user_id = auth.uid())
  )
);

-- RLS Policies for change_requests
CREATE POLICY "Project participants can view change requests" ON public.change_requests FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND client_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.project_members WHERE project_id = change_requests.project_id AND user_id = auth.uid())
);
CREATE POLICY "Project participants can create change requests" ON public.change_requests FOR INSERT WITH CHECK (auth.uid() = requested_by);
CREATE POLICY "Project owners can review change requests" ON public.change_requests FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND client_id = auth.uid())
);

-- RLS Policies for disputes
CREATE POLICY "Project participants can view disputes" ON public.disputes FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND client_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.project_members WHERE project_id = disputes.project_id AND user_id = auth.uid())
);
CREATE POLICY "Project participants can create disputes" ON public.disputes FOR INSERT WITH CHECK (auth.uid() = initiated_by);

-- RLS Policies for project_members
CREATE POLICY "Project participants can view members" ON public.project_members FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND (client_id = auth.uid() OR status IN ('matching', 'in_progress')))
  OR user_id = auth.uid()
);
CREATE POLICY "Project owners can manage members" ON public.project_members FOR ALL USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND client_id = auth.uid())
);

-- Add RLS policy for clients to view their own projects (any status)
CREATE POLICY "Clients can view their own projects" ON public.projects FOR SELECT USING (auth.uid() = client_id);

-- Create updated_at triggers
CREATE TRIGGER update_bids_updated_at BEFORE UPDATE ON public.bids FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_milestones_updated_at BEFORE UPDATE ON public.milestones FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();