import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gamepad2, Puzzle, Brain, Zap, Trophy, Clock, Users, Star, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const SUBJECT_ID_BY_LABEL: Record<string, string | null> = {
  Mathematics: 'f6c452a6-2cb5-4731-b0e8-b22211da2cd9',
  Science: '167f31b8-a9a1-42d1-9a06-f733365d339c',
  Technology: '43273b25-1685-42f0-a196-0ba26c2bd5e5',
  'All Subjects': null,
};

const Games = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [quizzes, setQuizzes] = useState<Array<{ id: string; subject_id: string }>>([]);

  useEffect(() => {
    const fetchQuizzes = async () => {
      const { data, error } = await supabase.from('quizzes').select('id, subject_id');
      if (error) {
        console.error('Error fetching quizzes:', error);
        return;
      }
      setQuizzes(data ?? []);
    };

    fetchQuizzes();
  }, []);

  const handlePlayNow = (gameSubject: string) => {
    const subjectId = SUBJECT_ID_BY_LABEL[gameSubject] ?? null;
    const subjectQuiz = subjectId ? quizzes.find((q) => q.subject_id === subjectId) : undefined;
    const quizToOpen = subjectQuiz ?? quizzes[0];

    if (!quizToOpen) {
      toast({
        title: 'No quizzes yet',
        description: 'Please add quizzes for this subject first.',
        variant: 'destructive',
      });
      return;
    }

    navigate(`/quiz/${quizToOpen.id}`);
  };
  const games = [
    {
      id: 'math-quest',
      title: 'Math Quest',
      description: 'Solve math puzzles to unlock treasures and defeat monsters!',
      icon: Puzzle,
      gradient: 'hero-gradient',
      xpReward: 50,
      duration: '5-10 min',
      players: '1.2K playing',
      difficulty: 'Easy',
      subject: 'Mathematics',
    },
    {
      id: 'science-lab',
      title: 'Science Lab',
      description: 'Conduct virtual experiments and discover scientific wonders!',
      icon: Brain,
      gradient: 'orange-gradient',
      xpReward: 75,
      duration: '10-15 min',
      players: '856 playing',
      difficulty: 'Medium',
      subject: 'Science',
    },
    {
      id: 'code-runner',
      title: 'Code Runner',
      description: 'Learn coding by guiding a robot through challenges!',
      icon: Zap,
      gradient: 'bg-accent',
      xpReward: 100,
      duration: '15-20 min',
      players: '623 playing',
      difficulty: 'Medium',
      subject: 'Technology',
    },
    {
      id: 'quiz-battle',
      title: 'Quiz Battle',
      description: 'Challenge friends in real-time STEM quiz battles!',
      icon: Trophy,
      gradient: 'fun-gradient',
      xpReward: 60,
      duration: '5 min',
      players: '2.1K playing',
      difficulty: 'All Levels',
      subject: 'All Subjects',
    },
  ];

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

          {/* Games Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {games.map((game) => (
              <div
                key={game.id}
                className="group bg-card rounded-3xl border border-border shadow-card overflow-hidden hover:shadow-glow transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`${game.gradient} p-6 relative`}>
                  {/* Decorative elements */}
                  <div className="absolute top-4 right-4 w-20 h-20 bg-white/10 rounded-full blur-xl" />
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
                        <game.icon className="w-8 h-8 text-white" />
                      </div>
                      <div className="bg-white/20 backdrop-blur px-4 py-2 rounded-full flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
                        <span className="text-white font-bold">+{game.xpReward} XP</span>
                      </div>
                    </div>

                    <h3 className="font-display font-bold text-2xl text-white mb-2">{game.title}</h3>
                    <p className="text-white/80 text-sm">{game.description}</p>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex flex-wrap gap-3 mb-4">
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      {game.duration}
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Users className="w-4 h-4" />
                      {game.players}
                    </div>
                  </div>

                  <div className="flex gap-2 mb-4">
                    <span className="px-3 py-1 bg-muted rounded-full text-sm">{game.subject}</span>
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">{game.difficulty}</span>
                  </div>

                  <Button
                    className={`w-full ${game.gradient} text-white hover:opacity-90 rounded-xl py-5 group`}
                    onClick={() => handlePlayNow(game.subject)}
                  >
                    <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                    Play Now
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
      <Chatbot />
    </div>
  );
};

export default Games;
