-- Step 1: Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Anyone can view quiz questions" ON public.quiz_questions;

-- Step 2: Create a view that excludes correct_answer for students
CREATE OR REPLACE VIEW public.quiz_questions_student AS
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

-- Step 3: Create RLS policy for teachers to see full quiz_questions table
CREATE POLICY "Teachers can view all quiz questions"
ON public.quiz_questions
FOR SELECT
USING (public.has_role(auth.uid(), 'teacher'));

-- Step 4: Create a secure function to check answers (returns correct_answer only after submission)
CREATE OR REPLACE FUNCTION public.check_quiz_answer(
  _question_id uuid,
  _selected_answer integer
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _correct_answer integer;
  _explanation text;
  _explanation_hi text;
  _explanation_te text;
BEGIN
  -- Get the correct answer from the table
  SELECT correct_answer, explanation, explanation_hi, explanation_te 
  INTO _correct_answer, _explanation, _explanation_hi, _explanation_te
  FROM public.quiz_questions
  WHERE id = _question_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'Question not found');
  END IF;
  
  -- Return whether the answer is correct and the explanation
  RETURN jsonb_build_object(
    'is_correct', _selected_answer = _correct_answer,
    'correct_answer', _correct_answer,
    'explanation', _explanation,
    'explanation_hi', _explanation_hi,
    'explanation_te', _explanation_te
  );
END;
$$;

-- Step 5: Grant access to the student view
GRANT SELECT ON public.quiz_questions_student TO authenticated;
GRANT SELECT ON public.quiz_questions_student TO anon;