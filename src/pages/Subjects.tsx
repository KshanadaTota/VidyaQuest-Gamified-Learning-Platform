import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator, Atom, Laptop, Wrench, Star, Lock, ChevronRight, BookOpen, Clock, Trophy, Globe, Languages, BookText, Palette, Dumbbell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AgentChatbot from '@/components/AgentChatbot';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';

interface Quiz {
  id: string;
  title: string;
  subject_id: string;
}

const Subjects = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);

  useEffect(() => {
    const fetchQuizzes = async () => {
      const { data } = await supabase.from('quizzes').select('id, title, subject_id');
      if (data) setQuizzes(data);
    };
    fetchQuizzes();
  }, []);

  const subjects = [
    {
      id: 'f6c452a6-2cb5-4731-b0e8-b22211da2cd9',
      icon: Calculator,
      title: t('mathematics'),
      description: 'Algebra, Geometry, Arithmetic & more',
      gradient: 'hero-gradient',
      lessons: 45,
      duration: '12 hours',
      xp: 1200,
      level: 5,
      progress: 65,
      unlocked: true,
      topics: ['Numbers', 'Algebra', 'Geometry', 'Statistics'],
    },
    {
      id: '167f31b8-a9a1-42d1-9a06-f733365d339c',
      icon: Atom,
      title: t('science'),
      description: 'Physics, Chemistry, Biology fundamentals',
      gradient: 'orange-gradient',
      lessons: 52,
      duration: '15 hours',
      xp: 980,
      level: 4,
      progress: 42,
      unlocked: true,
      topics: ['Physics', 'Chemistry', 'Biology', 'Environment'],
    },
    {
      id: '43273b25-1685-42f0-a196-0ba26c2bd5e5',
      icon: Laptop,
      title: t('technology'),
      description: 'Computer basics, Coding & Digital literacy',
      gradient: 'bg-accent',
      lessons: 38,
      duration: '10 hours',
      xp: 650,
      level: 3,
      progress: 28,
      unlocked: true,
      topics: ['Computers', 'Internet', 'Coding', 'Safety'],
    },
    {
      id: '27327b8f-0d58-40b9-8d14-d913eb6067c4',
      icon: Wrench,
      title: t('engineering'),
      description: 'Simple machines, Robotics & Building',
      gradient: 'fun-gradient',
      lessons: 42,
      duration: '14 hours',
      xp: 0,
      level: 1,
      progress: 0,
      unlocked: false,
      topics: ['Machines', 'Circuits', 'Robotics', 'Design'],
    },
    {
      id: 'cd5a92da-3827-4016-bd95-3131f32e393b',
      icon: Globe,
      title: t('social'),
      description: 'History, Geography, Civics & Culture',
      gradient: 'bg-gradient-to-br from-emerald-500 to-teal-600',
      lessons: 48,
      duration: '13 hours',
      xp: 720,
      level: 3,
      progress: 35,
      unlocked: true,
      topics: ['History', 'Geography', 'Civics', 'Culture'],
    },
    {
      id: 'b0f57071-1c82-4f30-bde7-5d090468274c',
      icon: Languages,
      title: t('english'),
      description: 'Grammar, Reading, Writing & Vocabulary',
      gradient: 'bg-gradient-to-br from-pink-500 to-rose-600',
      lessons: 55,
      duration: '16 hours',
      xp: 850,
      level: 4,
      progress: 50,
      unlocked: true,
      topics: ['Grammar', 'Reading', 'Writing', 'Vocabulary'],
    },
    {
      id: '79f3f579-bff4-4491-a01a-2938f258de92',
      icon: BookText,
      title: t('hindi'),
      description: 'Hindi language, literature & grammar',
      gradient: 'bg-gradient-to-br from-amber-500 to-orange-600',
      lessons: 50,
      duration: '14 hours',
      xp: 780,
      level: 4,
      progress: 40,
      unlocked: true,
      topics: ['Grammar', 'Poetry', 'Literature', 'Writing'],
    },
    {
      id: '04f279bb-37a0-4e90-bf6e-82f83f137a72',
      icon: Palette,
      title: t('arts'),
      description: 'Drawing, painting, music & crafts',
      gradient: 'bg-gradient-to-br from-purple-500 to-violet-600',
      lessons: 35,
      duration: '10 hours',
      xp: 500,
      level: 2,
      progress: 20,
      unlocked: true,
      topics: ['Drawing', 'Painting', 'Music', 'Crafts'],
    },
    {
      id: '6f1aff2f-f2c1-4ed0-a5ce-e95f3a43966c',
      icon: Dumbbell,
      title: t('physicalEducation'),
      description: 'Sports, fitness & health',
      gradient: 'bg-gradient-to-br from-blue-500 to-cyan-600',
      lessons: 30,
      duration: '8 hours',
      xp: 450,
      level: 2,
      progress: 25,
      unlocked: true,
      topics: ['Sports', 'Fitness', 'Health', 'Yoga'],
    },
  ];

  const handleStartLearning = (subjectId: string, unlocked: boolean) => {
    if (!unlocked) return;
    
    // Navigate to the quiz list page for this subject
    navigate(`/subjects/${subjectId}/quizzes`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="font-display font-bold text-4xl md:text-5xl mb-4">
              {t('subjectsTitle')}
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Choose a subject and start your learning adventure. Complete lessons to earn XP and badges!
            </p>
          </div>

          {/* Stats Bar */}
          <div className="flex flex-wrap justify-center gap-6 mb-12">
            <div className="flex items-center gap-3 bg-card px-6 py-3 rounded-2xl shadow-card border border-border">
              <div className="w-10 h-10 hero-gradient rounded-xl flex items-center justify-center">
                <Trophy className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <div className="font-display font-bold text-xl">2,830</div>
                <div className="text-sm text-muted-foreground">Total XP</div>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-card px-6 py-3 rounded-2xl shadow-card border border-border">
              <div className="w-10 h-10 orange-gradient rounded-xl flex items-center justify-center">
                <Star className="w-5 h-5 text-secondary-foreground" />
              </div>
              <div>
                <div className="font-display font-bold text-xl">{t('level')} 4</div>
                <div className="text-sm text-muted-foreground">Explorer</div>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-card px-6 py-3 rounded-2xl shadow-card border border-border">
              <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <div className="font-display font-bold text-xl">47</div>
                <div className="text-sm text-muted-foreground">Lessons Done</div>
              </div>
            </div>
          </div>

          {/* Subjects Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {subjects.map((subject) => (
              <div
                key={subject.id}
                className={`relative bg-card rounded-3xl border border-border shadow-card overflow-hidden transition-all duration-300 ${
                  subject.unlocked ? 'hover:shadow-glow hover:-translate-y-1' : 'opacity-75'
                }`}
              >
                {!subject.unlocked && (
                  <div className="absolute inset-0 bg-background/60 backdrop-blur-sm z-10 flex items-center justify-center">
                    <div className="text-center">
                      <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                      <p className="font-medium">Complete Science to unlock</p>
                    </div>
                  </div>
                )}

                <div className="flex flex-col md:flex-row">
                  {/* Left - Icon & Info */}
                  <div className={`${subject.gradient} p-8 md:w-1/3`}>
                    <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-3xl flex items-center justify-center mb-6">
                      <subject.icon className="w-10 h-10 text-white" />
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-5 h-5 text-yellow-300 fill-yellow-300" />
                      <span className="text-white font-bold">{t('level')} {subject.level}</span>
                    </div>
                    <div className="text-white/80 text-sm">
                      {subject.xp.toLocaleString()} XP earned
                    </div>
                  </div>

                  {/* Right - Details */}
                  <div className="p-8 md:w-2/3">
                    <h3 className="font-display font-bold text-2xl mb-2">{subject.title}</h3>
                    <p className="text-muted-foreground mb-4">{subject.description}</p>

                    {/* Stats */}
                    <div className="flex gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <BookOpen className="w-4 h-4 text-primary" />
                        <span>{subject.lessons} Lessons</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-primary" />
                        <span>{subject.duration}</span>
                      </div>
                    </div>

                    {/* Topics */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      {subject.topics.map((topic) => (
                        <span
                          key={topic}
                          className="px-3 py-1 bg-muted rounded-full text-sm text-muted-foreground"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>

                    {/* Progress */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{subject.progress}%</span>
                      </div>
                      <div className="h-3 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full ${subject.gradient} rounded-full transition-all duration-500`}
                          style={{ width: `${subject.progress}%` }}
                        />
                      </div>
                    </div>

                    <Button
                      className={`w-full ${subject.gradient} text-white hover:opacity-90 rounded-xl py-6 group`}
                      disabled={!subject.unlocked}
                      onClick={() => handleStartLearning(subject.id, subject.unlocked)}
                    >
                      {subject.progress > 0 ? 'Continue Learning' : 'Start Learning'}
                      <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
      <AgentChatbot />
    </div>
  );
};

export default Subjects;
