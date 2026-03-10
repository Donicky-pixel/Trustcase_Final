-- Create talent_favorites table for saving favorite freelancers
CREATE TABLE public.talent_favorites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  freelancer_id UUID NOT NULL REFERENCES public.freelancer_profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, freelancer_id)
);

-- Enable RLS
ALTER TABLE public.talent_favorites ENABLE ROW LEVEL SECURITY;

-- Users can view their own favorites
CREATE POLICY "Users can view their own talent favorites"
  ON public.talent_favorites FOR SELECT
  USING (auth.uid() = user_id);

-- Users can add their own favorites
CREATE POLICY "Users can add talent favorites"
  ON public.talent_favorites FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own favorites
CREATE POLICY "Users can delete their own talent favorites"
  ON public.talent_favorites FOR DELETE
  USING (auth.uid() = user_id);

-- Create bid_invitations table for inviting freelancers to bid
CREATE TABLE public.bid_invitations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  freelancer_id UUID NOT NULL REFERENCES public.freelancer_profiles(id) ON DELETE CASCADE,
  inviter_id UUID NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  responded_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(project_id, freelancer_id)
);

-- Enable RLS
ALTER TABLE public.bid_invitations ENABLE ROW LEVEL SECURITY;

-- Project owners can view invitations they sent
CREATE POLICY "Project owners can view their invitations"
  ON public.bid_invitations FOR SELECT
  USING (auth.uid() = inviter_id);

-- Freelancers can view invitations sent to them
CREATE POLICY "Freelancers can view invitations to them"
  ON public.bid_invitations FOR SELECT
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.freelancer_profiles WHERE id = freelancer_id
    )
  );

-- Project owners can create invitations
CREATE POLICY "Project owners can create invitations"
  ON public.bid_invitations FOR INSERT
  WITH CHECK (
    auth.uid() = inviter_id AND
    auth.uid() IN (SELECT client_id FROM public.projects WHERE id = project_id)
  );

-- Freelancers can update invitation status (accept/decline)
CREATE POLICY "Freelancers can respond to invitations"
  ON public.bid_invitations FOR UPDATE
  USING (
    auth.uid() IN (
      SELECT user_id FROM public.freelancer_profiles WHERE id = freelancer_id
    )
  );

-- Add index for faster queries
CREATE INDEX idx_talent_favorites_user ON public.talent_favorites(user_id);
CREATE INDEX idx_talent_favorites_freelancer ON public.talent_favorites(freelancer_id);
CREATE INDEX idx_bid_invitations_project ON public.bid_invitations(project_id);
CREATE INDEX idx_bid_invitations_freelancer ON public.bid_invitations(freelancer_id);