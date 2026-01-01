import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, BookOpen, Trophy, Gamepad2, Star, Users, Zap } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface DemoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const demoSlides = [
  {
    icon: BookOpen,
    title: 'Choose Your Subject',
    description: 'Pick from 8+ subjects including Math, Science, English, Hindi & more. Each subject has curated quizzes designed for grades 6-12.',
    gradient: 'from-primary to-primary/60',
  },
  {
    icon: Gamepad2,
    title: 'Take Fun Quizzes',
    description: 'Answer multiple-choice questions with instant feedback. Get detailed explanations in English, Hindi & Telugu!',
    gradient: 'from-secondary to-secondary/60',
  },
  {
    icon: Trophy,
    title: 'Earn XP & Level Up',
    description: 'Complete quizzes to earn XP points. Level up and unlock achievements as you learn!',
    gradient: 'from-accent to-accent/60',
  },
  {
    icon: Star,
    title: 'Track Your Progress',
    description: 'See your scores, streak days, and performance stats. Know exactly where you stand!',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    icon: Users,
    title: 'Compete on Leaderboard',
    description: 'Compare your scores with other students. Climb the ranks and become a top learner!',
    gradient: 'from-emerald-500 to-green-500',
  },
  {
    icon: Zap,
    title: 'AI-Powered Help',
    description: 'Stuck on a topic? Our AI chatbot is here to help you understand concepts better!',
    gradient: 'from-violet-500 to-purple-500',
  },
];

const DemoModal = ({ open, onOpenChange }: DemoModalProps) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    if (open) {
      setCurrentSlide(0);
      setIsPaused(false);
    }
  }, [open]);

  // Auto-play functionality
  useEffect(() => {
    if (!open || isPaused) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => {
        if (prev < demoSlides.length - 1) {
          return prev + 1;
        }
        return 0; // Loop back to start
      });
    }, 4000); // Change slide every 4 seconds

    return () => clearInterval(timer);
  }, [open, isPaused]);

  const nextSlide = () => {
    setIsPaused(true);
    if (currentSlide < demoSlides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onOpenChange(false);
    }
  };

  const prevSlide = () => {
    setIsPaused(true);
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const goToSlide = (index: number) => {
    setIsPaused(true);
    setCurrentSlide(index);
  };

  const slide = demoSlides[currentSlide];
  const Icon = slide.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden bg-card border-border">
        <div className="relative">
          {/* Header with gradient */}
          <div className={`bg-gradient-to-r ${slide.gradient} p-8 text-center`}>
            <div className="w-20 h-20 mx-auto bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-4">
              <Icon className="w-10 h-10 text-white" />
            </div>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-white">
                {slide.title}
              </DialogTitle>
            </DialogHeader>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-muted-foreground text-center text-lg leading-relaxed">
              {slide.description}
            </p>

            {/* Progress dots with auto-play indicator */}
            <div className="flex justify-center gap-2 mt-6">
              {demoSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`h-2.5 rounded-full transition-all relative overflow-hidden ${
                    index === currentSlide 
                      ? 'bg-primary/30 w-8' 
                      : 'bg-muted-foreground/30 hover:bg-muted-foreground/50 w-2.5'
                  }`}
                >
                  {index === currentSlide && !isPaused && (
                    <span 
                      className="absolute inset-0 bg-primary rounded-full animate-progress"
                      style={{ animationDuration: '4s' }}
                    />
                  )}
                  {index === currentSlide && isPaused && (
                    <span className="absolute inset-0 bg-primary rounded-full" />
                  )}
                </button>
              ))}
            </div>

            {/* Navigation buttons */}
            <div className="flex justify-between items-center mt-6">
              <Button
                variant="ghost"
                onClick={prevSlide}
                disabled={currentSlide === 0}
                className="gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                Back
              </Button>
              
              <span className="text-sm text-muted-foreground">
                {currentSlide + 1} / {demoSlides.length}
              </span>

              <Button
                onClick={nextSlide}
                className="gap-1 hero-gradient text-primary-foreground"
              >
                {currentSlide === demoSlides.length - 1 ? (
                  'Get Started'
                ) : (
                  <>
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DemoModal;
