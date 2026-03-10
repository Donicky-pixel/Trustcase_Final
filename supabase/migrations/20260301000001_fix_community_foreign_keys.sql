-- Fix foreign key constraints for community tables
-- They were incorrectly referencing auth.users instead of public.users

-- 1. mbti_results
ALTER TABLE public.mbti_results DROP CONSTRAINT IF EXISTS fk_mbti_user;
ALTER TABLE public.mbti_results
  ADD CONSTRAINT fk_mbti_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- 2. mbti_progress
ALTER TABLE public.mbti_progress DROP CONSTRAINT IF EXISTS fk_mbti_progress_user;
ALTER TABLE public.mbti_progress
  ADD CONSTRAINT fk_mbti_progress_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- 3. learning_progress
ALTER TABLE public.learning_progress DROP CONSTRAINT IF EXISTS fk_learning_progress_user;
ALTER TABLE public.learning_progress
  ADD CONSTRAINT fk_learning_progress_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- 4. knowledge_article_feedback
ALTER TABLE public.knowledge_article_feedback DROP CONSTRAINT IF EXISTS fk_feedback_user;
ALTER TABLE public.knowledge_article_feedback
  ADD CONSTRAINT fk_feedback_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- 5. community_event_registrations
ALTER TABLE public.community_event_registrations DROP CONSTRAINT IF EXISTS fk_registration_user;
ALTER TABLE public.community_event_registrations
  ADD CONSTRAINT fk_registration_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;
