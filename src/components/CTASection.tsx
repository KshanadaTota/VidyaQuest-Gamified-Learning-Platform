import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

const CTASection = () => {
  const { t } = useLanguage();

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 hero-gradient opacity-95" />
      
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-white/5 rounded-full blur-xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur rounded-full mb-8">
            <Sparkles className="w-5 h-5 text-white" />
            <span className="text-white font-medium">100% Free to Start</span>
          </div>

          <h2 className="font-display font-extrabold text-4xl md:text-5xl lg:text-6xl text-white mb-6">
            {t('ctaTitle')}
          </h2>
          
          <p className="text-xl text-white/80 mb-10">
            {t('ctaSubtitle')}
          </p>

          <Link to="/signup">
            <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-lg px-10 py-6 rounded-2xl shadow-lg group">
              {t('joinNow')}
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
