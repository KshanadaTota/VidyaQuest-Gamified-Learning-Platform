-- Remove the overly permissive policy
DROP POLICY IF EXISTS "Authenticated users can view quiz questions via view" ON public.quiz_questions;

-- Instead, students will access questions through an RPC function
-- Create a secure function to get questions WITHOUT answers
CREATE OR REPLACE FUNCTION public.get_quiz_questions_for_student(
  _quiz_id uuid
)
RETURNS TABLE (
  id uuid,
  quiz_id uuid,
  question text,
  question_hi text,
  question_te text,
  options jsonb,
  order_index integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    qq.id,
    qq.quiz_id,
    qq.question,
    qq.question_hi,
    qq.question_te,
    qq.options,
    qq.order_index
  FROM public.quiz_questions qq
  WHERE qq.quiz_id = _quiz_id
  ORDER BY qq.order_index;
END;
$$;