-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'teacher', 'student');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  grade INTEGER CHECK (grade >= 6 AND grade <= 12),
  school_name TEXT,
  preferred_language TEXT DEFAULT 'en',
  total_xp INTEGER DEFAULT 0,
  current_level INTEGER DEFAULT 1,
  streak_days INTEGER DEFAULT 0,
  badges TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_roles table for role management
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

-- Create subjects table
CREATE TABLE public.subjects (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  name_hi TEXT,
  name_te TEXT,
  description TEXT,
  icon TEXT,
  color TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create quizzes table
CREATE TABLE public.quizzes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  title_hi TEXT,
  title_te TEXT,
  description TEXT,
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
  xp_reward INTEGER DEFAULT 50,
  time_limit_seconds INTEGER DEFAULT 300,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create quiz_questions table
CREATE TABLE public.quiz_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE NOT NULL,
  question TEXT NOT NULL,
  question_hi TEXT,
  question_te TEXT,
  options JSONB NOT NULL,
  correct_answer INTEGER NOT NULL,
  explanation TEXT,
  explanation_hi TEXT,
  explanation_te TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create quiz_attempts table
CREATE TABLE public.quiz_attempts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE NOT NULL,
  score INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  time_taken_seconds INTEGER,
  xp_earned INTEGER DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create chat_messages table for AI chatbot
CREATE TABLE public.chat_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  message TEXT NOT NULL,
  is_bot BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Teachers can view all profiles"
ON public.profiles FOR SELECT
USING (public.has_role(auth.uid(), 'teacher'));

-- User roles policies
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
USING (auth.uid() = user_id);

-- Subjects policies (public read)
CREATE POLICY "Anyone can view subjects"
ON public.subjects FOR SELECT
TO authenticated
USING (true);

-- Quizzes policies (public read)
CREATE POLICY "Anyone can view quizzes"
ON public.quizzes FOR SELECT
TO authenticated
USING (true);

-- Quiz questions policies
CREATE POLICY "Anyone can view quiz questions"
ON public.quiz_questions FOR SELECT
TO authenticated
USING (true);

-- Quiz attempts policies
CREATE POLICY "Users can view their own attempts"
ON public.quiz_attempts FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own attempts"
ON public.quiz_attempts FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Teachers can view all attempts"
ON public.quiz_attempts FOR SELECT
USING (public.has_role(auth.uid(), 'teacher'));

-- Chat messages policies
CREATE POLICY "Users can view their own messages"
ON public.chat_messages FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own messages"
ON public.chat_messages FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for profiles timestamp
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name');
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'student');
  
  RETURN NEW;
END;
$$;

-- Trigger for auto-creating profile on signup
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert sample subjects
INSERT INTO public.subjects (name, name_hi, name_te, description, icon, color) VALUES
('Mathematics', 'गणित', 'గణితం', 'Learn numbers, algebra, geometry and more', 'Calculator', 'blue'),
('Science', 'विज्ञान', 'సైన్స్', 'Explore physics, chemistry and biology', 'Atom', 'green'),
('English', 'अंग्रेज़ी', 'ఇంగ్లీష్', 'Master reading, writing and grammar', 'BookOpen', 'purple'),
('Computer Science', 'कंप्यूटर विज्ञान', 'కంప్యూటర్ సైన్స్', 'Learn coding and technology', 'Code', 'orange');

-- Insert sample quizzes
INSERT INTO public.quizzes (subject_id, title, title_hi, title_te, description, difficulty, xp_reward, time_limit_seconds) 
SELECT id, 'Basic Addition', 'बुनियादी जोड़', 'ప్రాథమిక కూడిక', 'Test your addition skills', 'easy', 50, 300
FROM public.subjects WHERE name = 'Mathematics';

INSERT INTO public.quizzes (subject_id, title, title_hi, title_te, description, difficulty, xp_reward, time_limit_seconds) 
SELECT id, 'Solar System', 'सौर मंडल', 'సౌర వ్యవస్థ', 'Learn about planets and stars', 'medium', 75, 420
FROM public.subjects WHERE name = 'Science';

-- Insert sample quiz questions
INSERT INTO public.quiz_questions (quiz_id, question, question_hi, question_te, options, correct_answer, explanation, order_index)
SELECT q.id, 
  'What is 5 + 3?', 
  '5 + 3 क्या है?', 
  '5 + 3 ఏమిటి?',
  '["6", "7", "8", "9"]'::jsonb, 
  2, 
  '5 + 3 = 8', 
  1
FROM public.quizzes q WHERE q.title = 'Basic Addition';

INSERT INTO public.quiz_questions (quiz_id, question, question_hi, question_te, options, correct_answer, explanation, order_index)
SELECT q.id, 
  'What is 12 + 7?', 
  '12 + 7 क्या है?', 
  '12 + 7 ఏమిటి?',
  '["17", "18", "19", "20"]'::jsonb, 
  2, 
  '12 + 7 = 19', 
  2
FROM public.quizzes q WHERE q.title = 'Basic Addition';

INSERT INTO public.quiz_questions (quiz_id, question, question_hi, question_te, options, correct_answer, explanation, order_index)
SELECT q.id, 
  'Which planet is closest to the Sun?', 
  'सूर्य के सबसे निकट कौन सा ग्रह है?', 
  'సూర్యునికి అత్యంత సమీపంలో ఉన్న గ్రహం ఏది?',
  '["Venus", "Mercury", "Earth", "Mars"]'::jsonb, 
  1, 
  'Mercury is the closest planet to the Sun', 
  1
FROM public.quizzes q WHERE q.title = 'Solar System';

INSERT INTO public.quiz_questions (quiz_id, question, question_hi, question_te, options, correct_answer, explanation, order_index)
SELECT q.id, 
  'How many planets are in our solar system?', 
  'हमारे सौर मंडल में कितने ग्रह हैं?', 
  'మన సౌర వ్యవస్థలో ఎన్ని గ్రహాలు ఉన్నాయి?',
  '["7", "8", "9", "10"]'::jsonb, 
  1, 
  'There are 8 planets in our solar system', 
  2
FROM public.quizzes q WHERE q.title = 'Solar System';