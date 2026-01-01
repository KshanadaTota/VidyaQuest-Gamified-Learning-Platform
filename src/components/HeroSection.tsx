import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Sparkles, Star, Trophy, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import DemoModal from './DemoModal';

const HeroSection = () => {
  const { t } = useLanguage();
  const [showDemo, setShowDemo] = useState(false);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background decorations */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/10 rounded-full blur-3xl" />
      </div>

      {/* Floating elements */}
      <div className="absolute inset-0 -z-5 overflow-hidden pointer-events-none">
        <div className="absolute top-32 left-[15%] floating">
          <div className="w-16 h-16 hero-gradient rounded-2xl flex items-center justify-center shadow-glow">
            <Star className="w-8 h-8 text-primary-foreground" />
          </div>
        </div>
        <div className="absolute top-48 right-[20%] floating-delayed">
          <div className="w-14 h-14 orange-gradient rounded-2xl flex items-center justify-center shadow-soft">
            <Trophy className="w-7 h-7 text-secondary-foreground" />
          </div>
        </div>
        <div className="absolute bottom-32 left-[25%] floating">
          <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center shadow-soft">
            <Zap className="w-6 h-6 text-accent-foreground" />
          </div>
        </div>
        <div className="absolute bottom-48 right-[15%] floating-delayed">
          <div className="w-14 h-14 fun-gradient rounded-2xl flex items-center justify-center shadow-soft">
            <Sparkles className="w-7 h-7 text-primary-foreground" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20 mb-8 bounce-in">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">For Grades 6-12</span>
          </div>

          {/* Main heading */}
          <h1 className="font-display font-extrabold text-5xl md:text-7xl lg:text-8xl mb-6 leading-tight">
            <span className="text-gradient">{t('heroTitle')}</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            {t('heroSubtitle')}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/signup">
              <Button size="lg" className="hero-gradient text-primary-foreground text-lg px-8 py-6 rounded-2xl shadow-glow hover:opacity-90 transition-opacity group">
                <Sparkles className="w-5 h-5 mr-2 group-hover:animate-spin" />
                {t('startLearning')}
              </Button>
            </Link>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-lg px-8 py-6 rounded-2xl group"
              onClick={() => setShowDemo(true)}
            >
              <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
              {t('watchDemo')}
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-16 max-w-xl mx-auto">
            <div className="p-4 bg-card rounded-2xl shadow-card border border-border">
              <div className="font-display font-bold text-3xl text-primary">10K+</div>
              <div className="text-sm text-muted-foreground">{t('studentsLearning')}</div>
            </div>
            <div className="p-4 bg-card rounded-2xl shadow-card border border-border">
              <div className="font-display font-bold text-3xl text-secondary">500+</div>
              <div className="text-sm text-muted-foreground">{t('lessonsCompleted')}</div>
            </div>
            <div className="p-4 bg-card rounded-2xl shadow-card border border-border">
              <div className="font-display font-bold text-3xl text-accent">1000+</div>
              <div className="text-sm text-muted-foreground">{t('hoursOfContent')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Wave decoration */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path
            d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            fill="hsl(var(--card))"
          />
        </svg>
      </div>

      {/* Demo Modal */}
      <DemoModal open={showDemo} onOpenChange={setShowDemo} />
    </section>
  );
};

export default HeroSection;
