import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BookOpen, Clock, Star, Play, ArrowLeft, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AgentChatbot from '@/components/AgentChatbot';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';

interface Quiz {
  id: string;
  title: string;
  title_hi: string | null;
  title_te: string | null;
  description: string | null;
  difficulty: string | null;
  xp_reward: number | null;
  time_limit_seconds: number | null;
  question_count: number;
}

interface Subject {
  id: string;
  name: string;
  name_hi: string | null;
  name_te: string | null;
  icon: string | null;
  color: string | null;
  description: string | null;
}

const SubjectQuizzes = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!subjectId) return;

      // Fetch subject details
      const { data: subjectData } = await supabase
        .from('subjects')
        .select('*')
        .eq('id', subjectId)
        .maybeSingle();

      if (subjectData) {
        setSubject(subjectData);
      }

      // Fetch quizzes with question count
      const { data: quizzesData } = await supabase
        .from('quizzes')
        .select('id, title, title_hi, title_te, description, difficulty, xp_reward, time_limit_seconds')
        .eq('subject_id', subjectId);

      if (quizzesData) {
        // Get question counts for each quiz
        const quizzesWithCounts = await Promise.all(
          quizzesData.map(async (quiz) => {
            const { count } = await supabase
              .from('quiz_questions')
              .select('*', { count: 'exact', head: true })
              .eq('quiz_id', quiz.id);
            return { ...quiz, question_count: count || 0 };
          })
        );
        setQuizzes(quizzesWithCounts);
      }

      setLoading(false);
    };

    fetchData();
  }, [subjectId]);

  const getLocalizedName = (item: { name?: string; title?: string; name_hi?: string | null; name_te?: string | null; title_hi?: string | null; title_te?: string | null }) => {
    if (language === 'hi') return item.name_hi || item.title_hi || item.name || item.title || '';
    if (language === 'te') return item.name_te || item.title_te || item.name || item.title || '';
    return item.name || item.title || '';
  };

  const getDifficultyColor = (difficulty: string | null) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'hard': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const formatTime = (seconds: number | null) => {
    if (!seconds) return '5 min';
    const minutes = Math.floor(seconds / 60);
    return `${minutes} min`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-24 pb-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <Button
            variant="ghost"
            className="mb-6"
            onClick={() => navigate('/subjects')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Subjects
          </Button>

          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20 mb-4">
              <BookOpen className="w-5 h-5 text-primary" />
              <span className="text-primary font-medium">{subject ? getLocalizedName(subject) : 'Quizzes'}</span>
            </div>
            <h1 className="font-display font-bold text-4xl md:text-5xl mb-4">
              Choose a Quiz
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {subject?.description || 'Select a quiz to test your knowledge and earn XP!'}
            </p>
          </div>

          {/* Quizzes Grid */}
          {quizzes.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-display font-bold text-xl mb-2">No Quizzes Available</h3>
              <p className="text-muted-foreground">Check back later for new quizzes in this subject!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {quizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="group bg-card rounded-3xl border border-border shadow-card overflow-hidden hover:shadow-glow transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="hero-gradient p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
                        <Trophy className="w-7 h-7 text-white" />
                      </div>
                      <div className="bg-white/20 backdrop-blur px-3 py-1.5 rounded-full flex items-center gap-1.5">
                        <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
                        <span className="text-white font-bold text-sm">+{quiz.xp_reward || 50} XP</span>
                      </div>
                    </div>
                    <h3 className="font-display font-bold text-xl text-white">
                      {getLocalizedName(quiz as any)}
                    </h3>
                  </div>

                  <div className="p-6">
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                      {quiz.description || 'Test your knowledge with this quiz!'}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
                        <Clock className="w-4 h-4" />
                        {formatTime(quiz.time_limit_seconds)}
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
                        <BookOpen className="w-4 h-4" />
                        {quiz.question_count} questions
                      </div>
                      {quiz.difficulty && (
                        <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getDifficultyColor(quiz.difficulty)}`}>
                          {quiz.difficulty}
                        </span>
                      )}
                    </div>

                    <Button
                      className="w-full hero-gradient text-white hover:opacity-90 rounded-xl py-5 group"
                      onClick={() => navigate(`/quiz/${quiz.id}`)}
                    >
                      <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                      Start Quiz
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
      <AgentChatbot />
    </div>
  );
};

export default SubjectQuizzes;
