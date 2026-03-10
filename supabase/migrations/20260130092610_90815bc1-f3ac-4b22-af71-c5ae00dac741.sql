-- Create lobby_room_status enum
CREATE TYPE public.lobby_room_status AS ENUM ('recruiting', 'almost_full', 'full', 'bidding', 'closed');

-- Create lobby_application_status enum
CREATE TYPE public.lobby_application_status AS ENUM ('pending', 'accepted', 'rejected', 'withdrawn');

-- Create lobby_rooms table
CREATE TABLE public.lobby_rooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  target_project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  owner_id UUID NOT NULL,
  status lobby_room_status NOT NULL DEFAULT 'recruiting',
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'invite_only')),
  min_rank_tier rank_tier DEFAULT 'iron',
  min_on_time_rate NUMERIC DEFAULT 0,
  min_first_pass_rate NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create lobby_room_roles table (role slots)
CREATE TABLE public.lobby_room_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.lobby_rooms(id) ON DELETE CASCADE,
  role freelancer_role NOT NULL,
  headcount INTEGER NOT NULL DEFAULT 1,
  min_rank_tier rank_tier DEFAULT 'iron',
  min_on_time_rate NUMERIC DEFAULT 0,
  profit_share_percentage INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create lobby_room_members table
CREATE TABLE public.lobby_room_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.lobby_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role freelancer_role NOT NULL,
  is_ready BOOLEAN NOT NULL DEFAULT false,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(room_id, user_id)
);

-- Create lobby_applications table
CREATE TABLE public.lobby_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.lobby_rooms(id) ON DELETE CASCADE,
  applicant_id UUID NOT NULL,
  target_role freelancer_role NOT NULL,
  introduction TEXT NOT NULL,
  portfolio_links TEXT[] DEFAULT '{}',
  status lobby_application_status NOT NULL DEFAULT 'pending',
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(room_id, applicant_id, target_role)
);

-- Create lobby_room_messages table
CREATE TABLE public.lobby_room_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.lobby_rooms(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.lobby_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lobby_room_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lobby_room_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lobby_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lobby_room_messages ENABLE ROW LEVEL SECURITY;

-- RLS for lobby_rooms
CREATE POLICY "Public rooms are viewable by everyone"
ON public.lobby_rooms FOR SELECT
USING (visibility = 'public' OR owner_id = auth.uid() OR EXISTS (
  SELECT 1 FROM lobby_room_members WHERE room_id = lobby_rooms.id AND user_id = auth.uid()
));

CREATE POLICY "Authenticated users can create rooms"
ON public.lobby_rooms FOR INSERT
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update their rooms"
ON public.lobby_rooms FOR UPDATE
USING (auth.uid() = owner_id);

CREATE POLICY "Owners can delete their rooms"
ON public.lobby_rooms FOR DELETE
USING (auth.uid() = owner_id);

-- RLS for lobby_room_roles
CREATE POLICY "Anyone can view room roles for visible rooms"
ON public.lobby_room_roles FOR SELECT
USING (EXISTS (
  SELECT 1 FROM lobby_rooms WHERE id = lobby_room_roles.room_id AND (visibility = 'public' OR owner_id = auth.uid())
));

CREATE POLICY "Room owners can manage roles"
ON public.lobby_room_roles FOR ALL
USING (EXISTS (
  SELECT 1 FROM lobby_rooms WHERE id = lobby_room_roles.room_id AND owner_id = auth.uid()
));

-- RLS for lobby_room_members
CREATE POLICY "Anyone can view members of visible rooms"
ON public.lobby_room_members FOR SELECT
USING (EXISTS (
  SELECT 1 FROM lobby_rooms WHERE id = lobby_room_members.room_id AND (visibility = 'public' OR owner_id = auth.uid())
) OR user_id = auth.uid());

CREATE POLICY "Room owners can add members"
ON public.lobby_room_members FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM lobby_rooms WHERE id = lobby_room_members.room_id AND owner_id = auth.uid()
) OR user_id = auth.uid());

CREATE POLICY "Room owners can remove members"
ON public.lobby_room_members FOR DELETE
USING (EXISTS (
  SELECT 1 FROM lobby_rooms WHERE id = lobby_room_members.room_id AND owner_id = auth.uid()
) OR user_id = auth.uid());

CREATE POLICY "Members can update their ready status"
ON public.lobby_room_members FOR UPDATE
USING (user_id = auth.uid() OR EXISTS (
  SELECT 1 FROM lobby_rooms WHERE id = lobby_room_members.room_id AND owner_id = auth.uid()
));

-- RLS for lobby_applications
CREATE POLICY "Applicants can view their own applications"
ON public.lobby_applications FOR SELECT
USING (applicant_id = auth.uid() OR EXISTS (
  SELECT 1 FROM lobby_rooms WHERE id = lobby_applications.room_id AND owner_id = auth.uid()
));

CREATE POLICY "Authenticated users can apply"
ON public.lobby_applications FOR INSERT
WITH CHECK (auth.uid() = applicant_id);

CREATE POLICY "Applicants can withdraw their applications"
ON public.lobby_applications FOR UPDATE
USING (applicant_id = auth.uid());

CREATE POLICY "Room owners can review applications"
ON public.lobby_applications FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM lobby_rooms WHERE id = lobby_applications.room_id AND owner_id = auth.uid()
));

-- RLS for lobby_room_messages
CREATE POLICY "Room members can view messages"
ON public.lobby_room_messages FOR SELECT
USING (EXISTS (
  SELECT 1 FROM lobby_room_members WHERE room_id = lobby_room_messages.room_id AND user_id = auth.uid()
) OR EXISTS (
  SELECT 1 FROM lobby_rooms WHERE id = lobby_room_messages.room_id AND owner_id = auth.uid()
));

CREATE POLICY "Room members can send messages"
ON public.lobby_room_messages FOR INSERT
WITH CHECK (auth.uid() = sender_id AND (
  EXISTS (SELECT 1 FROM lobby_room_members WHERE room_id = lobby_room_messages.room_id AND user_id = auth.uid())
  OR EXISTS (SELECT 1 FROM lobby_rooms WHERE id = lobby_room_messages.room_id AND owner_id = auth.uid())
));

-- Add updated_at trigger for lobby_rooms
CREATE TRIGGER update_lobby_rooms_updated_at
BEFORE UPDATE ON public.lobby_rooms
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for lobby messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.lobby_room_messages;