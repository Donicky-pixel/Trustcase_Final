-- 1. Create a helper function to get the current Clerk user ID safely from the JWT
CREATE OR REPLACE FUNCTION public.requesting_clerk_id()
RETURNS TEXT AS $$
  SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::text;
$$ LANGUAGE SQL STABLE;

-- 2. Create a helper function to get the current Supabase User UUID
CREATE OR REPLACE FUNCTION public.requesting_user_uuid()
RETURNS UUID AS $$
  SELECT id FROM public.users WHERE clerk_user_id = public.requesting_clerk_id() LIMIT 1;
$$ LANGUAGE SQL STABLE;

-- 3. Replace the broken policies which used the native auth.uid()
DROP POLICY IF EXISTS "Authenticated users can view MBTI questions" ON public.mbti_questions;
CREATE POLICY "Authenticated users can view MBTI questions"
  ON public.mbti_questions FOR SELECT
  USING (public.requesting_clerk_id() IS NOT NULL);

DROP POLICY IF EXISTS "Users can view their own MBTI results" ON public.mbti_results;
CREATE POLICY "Users can view their own MBTI results"
  ON public.mbti_results FOR SELECT
  USING (public.requesting_user_uuid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own MBTI results" ON public.mbti_results;
CREATE POLICY "Users can insert their own MBTI results"
  ON public.mbti_results FOR INSERT
  WITH CHECK (public.requesting_user_uuid() = user_id);

DROP POLICY IF EXISTS "Users can manage their own MBTI progress" ON public.mbti_progress;
CREATE POLICY "Users can manage their own MBTI progress"
  ON public.mbti_progress FOR ALL
  USING (public.requesting_user_uuid() = user_id);

DROP POLICY IF EXISTS "Authenticated users can view published learning resources" ON public.learning_resources;
CREATE POLICY "Authenticated users can view published learning resources"
  ON public.learning_resources FOR SELECT
  USING (is_published = true AND public.requesting_clerk_id() IS NOT NULL);

DROP POLICY IF EXISTS "Users can manage their own learning progress" ON public.learning_progress;
CREATE POLICY "Users can manage their own learning progress"
  ON public.learning_progress FOR ALL
  USING (public.requesting_user_uuid() = user_id);

DROP POLICY IF EXISTS "Authenticated users can view published knowledge articles" ON public.knowledge_articles;
CREATE POLICY "Authenticated users can view published knowledge articles"
  ON public.knowledge_articles FOR SELECT
  USING (is_published = true AND public.requesting_clerk_id() IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated users can view article relations" ON public.knowledge_article_relations;
CREATE POLICY "Authenticated users can view article relations"
  ON public.knowledge_article_relations FOR SELECT
  USING (public.requesting_clerk_id() IS NOT NULL);

DROP POLICY IF EXISTS "Users can manage their own article feedback" ON public.knowledge_article_feedback;
CREATE POLICY "Users can manage their own article feedback"
  ON public.knowledge_article_feedback FOR ALL
  USING (public.requesting_user_uuid() = user_id);

DROP POLICY IF EXISTS "Authenticated users can view published events" ON public.community_events;
CREATE POLICY "Authenticated users can view published events"
  ON public.community_events FOR SELECT
  USING (is_published = true AND public.requesting_clerk_id() IS NOT NULL);

DROP POLICY IF EXISTS "Users can manage their own event registrations" ON public.community_event_registrations;
CREATE POLICY "Users can manage their own event registrations"
  ON public.community_event_registrations FOR ALL
  USING (public.requesting_user_uuid() = user_id);
