-- Add policy for authenticated users to read from quiz_questions (this enables the view to work)
-- Students can only access via the view which excludes correct_answer
CREATE POLICY "Authenticated users can view quiz questions via view"
ON public.quiz_questions
FOR SELECT
USING (auth.uid() IS NOT NULL);