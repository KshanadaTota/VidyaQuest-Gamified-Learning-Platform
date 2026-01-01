import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator, Atom, Laptop, Wrench, Star, Lock, ChevronRight, Globe, Languages, BookText, Palette, Dumbbell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const SUBJECT_UUID_BY_ID: Record<string, string | null> = {
  math: 'f6c452a6-2cb5-4731-b0e8-b22211da2cd9',
  science: '167f31b8-a9a1-42d1-9a06-f733365d339c',
  tech: '43273b25-1685-42f0-a196-0ba26c2bd5e5',
  engineering: '27327b8f-0d58-40b9-8d14-d913eb6067c4',
  social: 'cd5a92da-3827-4016-bd95-3131f32e393b',
  english: 'b0f57071-1c82-4f30-bde7-5d090468274c',
  hindi: '79f3f579-bff4-4491-a01a-2938f258de92',
  arts: '04f279bb-37a0-4e90-bf6e-82f83f137a72',
  physicalEducation: '6f1aff2f-f2c1-4ed0-a5ce-e95f3a43966c',
};

const SubjectsSection = () => {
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

  const handleContinue = (subjectKey: string, unlocked: boolean) => {
    if (!unlocked) return;

    const subjectId = SUBJECT_UUID_BY_ID[subjectKey] ?? null;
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
  const subjects = [
    {
      id: 'math',
      icon: Calculator,
      title: t('mathematics'),
      gradient: 'hero-gradient',
      lessons: 45,
      xp: 1200,
      level: 5,
      progress: 65,
      unlocked: true,
    },
    {
      id: 'science',
      icon: Atom,
      title: t('science'),
      gradient: 'orange-gradient',
      lessons: 52,
      xp: 980,
      level: 4,
      progress: 42,
      unlocked: true,
    },
    {
      id: 'tech',
      icon: Laptop,
      title: t('technology'),
      gradient: 'bg-accent',
      lessons: 38,
      xp: 650,
      level: 3,
      progress: 28,
      unlocked: true,
    },
    {
      id: 'engineering',
      icon: Wrench,
      title: t('engineering'),
      gradient: 'fun-gradient',
      lessons: 42,
      xp: 0,
      level: 1,
      progress: 0,
      unlocked: false,
    },
    {
      id: 'social',
      icon: Globe,
      title: t('social'),
      gradient: 'bg-gradient-to-br from-emerald-500 to-teal-600',
      lessons: 48,
      xp: 720,
      level: 3,
      progress: 35,
      unlocked: true,
    },
    {
      id: 'english',
      icon: Languages,
      title: t('english'),
      gradient: 'bg-gradient-to-br from-pink-500 to-rose-600',
      lessons: 55,
      xp: 850,
      level: 4,
      progress: 50,
      unlocked: true,
    },
    {
      id: 'hindi',
      icon: BookText,
      title: t('hindi'),
      gradient: 'bg-gradient-to-br from-amber-500 to-orange-600',
      lessons: 50,
      xp: 780,
      level: 4,
      progress: 40,
      unlocked: true,
    },
    {
      id: 'arts',
      icon: Palette,
      title: t('arts'),
      gradient: 'bg-gradient-to-br from-purple-500 to-violet-600',
      lessons: 35,
      xp: 500,
      level: 2,
      progress: 20,
      unlocked: true,
    },
    {
      id: 'physicalEducation',
      icon: Dumbbell,
      title: t('physicalEducation'),
      gradient: 'bg-gradient-to-br from-blue-500 to-cyan-600',
      lessons: 30,
      xp: 450,
      level: 2,
      progress: 25,
      unlocked: true,
    },
  ];

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-display font-bold text-4xl md:text-5xl mb-4">
            {t('subjectsTitle')}
          </h2>
          <div className="w-24 h-1 hero-gradient mx-auto rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {subjects.map((subject) => (
            <div
              key={subject.id}
              className={`relative group bg-card rounded-3xl border border-border shadow-card overflow-hidden transition-all duration-300 ${
                subject.unlocked ? 'hover:shadow-glow hover:-translate-y-2' : 'opacity-75'
              }`}
            >
              {!subject.unlocked && (
                <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center">
                  <div className="text-center">
                    <Lock className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Complete Science to unlock</p>
                  </div>
                </div>
              )}

              <div className={`${subject.gradient} p-6`}>
                <div className="flex items-center justify-between">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
                    <subject.icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex items-center gap-1 bg-white/20 backdrop-blur px-3 py-1 rounded-full">
                    <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
                    <span className="text-white text-sm font-medium">{subject.level}</span>
                  </div>
                </div>
                <h3 className="font-display font-bold text-2xl text-white mt-4">{subject.title}</h3>
                <p className="text-white/80 text-sm">{subject.lessons} Lessons</p>
              </div>

              <div className="p-6">
                {/* Progress bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{subject.progress}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${subject.gradient} rounded-full transition-all duration-500`}
                      style={{ width: `${subject.progress}%` }}
                    />
                  </div>
                </div>

                {/* XP */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <span className="text-primary font-bold text-sm">XP</span>
                    </div>
                    <span className="font-display font-bold">{subject.xp.toLocaleString()}</span>
                  </div>
                </div>

                <Button
                  className={`w-full ${subject.gradient} text-white hover:opacity-90 rounded-xl group`}
                  disabled={!subject.unlocked}
                  onClick={() => handleContinue(subject.id, subject.unlocked)}
                >
                  Continue Learning
                  <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SubjectsSection;
