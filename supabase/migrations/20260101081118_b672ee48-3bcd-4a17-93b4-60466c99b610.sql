-- Fix the view to use SECURITY INVOKER (default, safer)
DROP VIEW IF EXISTS public.quiz_questions_student;

CREATE VIEW public.quiz_questions_student 
WITH (security_invoker = true) AS
SELECT 
  id,
  quiz_id,
  question,
  question_hi,
  question_te,
  options,
  order_index,
  created_at,
  explanation,
  explanation_hi,
  explanation_te
FROM public.quiz_questions;

-- Re-grant access to the view
GRANT SELECT ON public.quiz_questions_student TO authenticated;
GRANT SELECT ON public.quiz_questions_student TO anon;