import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gamepad2, Brain, Zap, Trophy, Clock, Star, Play, BookOpen } from 'lucide-react';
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
  subject_id: string | null;
  subject_name: string | null;
  subject_icon: string | null;
  subject_color: string | null;
  question_count: number;
}

const Games = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [subjects, setSubjects] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    const fetchData = async () => {
      // Fetch subjects
      const { data: subjectsData } = await supabase
        .from('subjects')
        .select('id, name');
      
      if (subjectsData) {
        setSubjects(subjectsData);
      }

      // Fetch quizzes with subject info
      const { data: quizzesData } = await supabase
        .from('quizzes')
        .select(`
          id, title, title_hi, title_te, description, difficulty, xp_reward, time_limit_seconds, subject_id,
          subjects!inner(name, icon, color)
        `);

      if (quizzesData) {
        const quizzesWithCounts = await Promise.all(
          quizzesData.map(async (quiz: any) => {
            const { count } = await supabase
              .from('quiz_questions')
              .select('*', { count: 'exact', head: true })
              .eq('quiz_id', quiz.id);
            return {
              ...quiz,
              subject_name: quiz.subjects?.name,
              subject_icon: quiz.subjects?.icon,
              subject_color: quiz.subjects?.color,
              question_count: count || 0,
            };
          })
        );
        setQuizzes(quizzesWithCounts);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  const filteredQuizzes = selectedSubject
    ? quizzes.filter((q) => q.subject_id === selectedSubject)
    : quizzes;

  const getLocalizedTitle = (quiz: Quiz) => {
    if (language === 'hi') return quiz.title_hi || quiz.title;
    if (language === 'te') return quiz.title_te || quiz.title;
    return quiz.title;
  };

  const getDifficultyColor = (difficulty: string | null) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'hard': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getGradient = (color: string | null) => {
    switch (color?.toLowerCase()) {
      case 'blue': return 'hero-gradient';
      case 'green': return 'bg-accent';
      case 'orange': return 'orange-gradient';
      default: return 'fun-gradient';
    }
  };

  const formatTime = (seconds: number | null) => {
    if (!seconds) return '5 min';
    const minutes = Math.floor(seconds / 60);
    return `${minutes} min`;
  };

  const dailyChallenges = [
    { title: 'Solve 10 Math Problems', xp: 30, progress: 7, total: 10 },
    { title: 'Complete 1 Science Lesson', xp: 25, progress: 0, total: 1 },
    { title: 'Play 3 Games', xp: 20, progress: 2, total: 3 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20 mb-4">
              <Gamepad2 className="w-5 h-5 text-primary" />
              <span className="text-primary font-medium">Play & Learn</span>
            </div>
            <h1 className="font-display font-bold text-4xl md:text-5xl mb-4">
              {t('games')}
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Have fun while learning! Each game teaches you important concepts and rewards you with XP.
            </p>
          </div>

          {/* Daily Challenges */}
          <div className="bg-card rounded-3xl border border-border shadow-card p-6 mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 orange-gradient rounded-xl flex items-center justify-center">
                <Trophy className="w-6 h-6 text-secondary-foreground" />
              </div>
              <div>
                <h2 className="font-display font-bold text-xl">Daily Challenges</h2>
                <p className="text-muted-foreground text-sm">Complete challenges to earn bonus XP!</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {dailyChallenges.map((challenge, index) => (
                <div key={index} className="bg-muted rounded-2xl p-4">
                  <div className="flex justify-between items-start mb-3">
                    <span className="font-medium">{challenge.title}</span>
                    <span className="text-primary font-bold">+{challenge.xp} XP</span>
                  </div>
                  <div className="h-2 bg-background rounded-full overflow-hidden">
                    <div
                      className="h-full hero-gradient rounded-full transition-all"
                      style={{ width: `${(challenge.progress / challenge.total) * 100}%` }}
                    />
                  </div>
                  <div className="text-sm text-muted-foreground mt-2">
                    {challenge.progress}/{challenge.total} completed
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subject Filter */}
          <div className="flex flex-wrap gap-2 mb-8">
            <Button
              variant={selectedSubject === null ? 'default' : 'outline'}
              className="rounded-full"
              onClick={() => setSelectedSubject(null)}
            >
              All Subjects
            </Button>
            {subjects.map((subject) => (
              <Button
                key={subject.id}
                variant={selectedSubject === subject.id ? 'default' : 'outline'}
                className="rounded-full"
                onClick={() => setSelectedSubject(subject.id)}
              >
                {subject.name}
              </Button>
            ))}
          </div>

          {/* Games Grid */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : filteredQuizzes.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Gamepad2 className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-display font-bold text-xl mb-2">No Quizzes Available</h3>
              <p className="text-muted-foreground">Check back later for new quizzes!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredQuizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="group bg-card rounded-3xl border border-border shadow-card overflow-hidden hover:shadow-glow transition-all duration-300 hover:-translate-y-1"
                >
                  <div className={`${getGradient(quiz.subject_color)} p-6 relative`}>
                    <div className="absolute top-4 right-4 w-20 h-20 bg-white/10 rounded-full blur-xl" />
                    
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
                          <Brain className="w-8 h-8 text-white" />
                        </div>
                        <div className="bg-white/20 backdrop-blur px-4 py-2 rounded-full flex items-center gap-2">
                          <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
                          <span className="text-white font-bold">+{quiz.xp_reward || 50} XP</span>
                        </div>
                      </div>

                      <h3 className="font-display font-bold text-2xl text-white mb-2">
                        {getLocalizedTitle(quiz)}
                      </h3>
                      <p className="text-white/80 text-sm line-clamp-2">
                        {quiz.description || 'Test your knowledge with this quiz!'}
                      </p>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex flex-wrap gap-3 mb-4">
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {formatTime(quiz.time_limit_seconds)}
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <BookOpen className="w-4 h-4" />
                        {quiz.question_count} questions
                      </div>
                    </div>

                    <div className="flex gap-2 mb-4">
                      <span className="px-3 py-1 bg-muted rounded-full text-sm">{quiz.subject_name}</span>
                      {quiz.difficulty && (
                        <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getDifficultyColor(quiz.difficulty)}`}>
                          {quiz.difficulty}
                        </span>
                      )}
                    </div>

                    <Button
                      className={`w-full ${getGradient(quiz.subject_color)} text-white hover:opacity-90 rounded-xl py-5 group`}
                      onClick={() => navigate(`/quiz/${quiz.id}`)}
                    >
                      <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                      Play Now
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

export default Games;
