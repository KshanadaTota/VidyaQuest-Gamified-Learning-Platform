import React from 'react';
import { WifiOff, Gamepad2, Languages, Bot } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const FeaturesSection = () => {
  const { t } = useLanguage();

  const features = [
    {
      icon: WifiOff,
      title: t('offlineAccess'),
      description: t('offlineDesc'),
      gradient: 'hero-gradient',
      iconColor: 'text-primary-foreground',
    },
    {
      icon: Gamepad2,
      title: t('gamifiedLearning'),
      description: t('gamifiedDesc'),
      gradient: 'orange-gradient',
      iconColor: 'text-secondary-foreground',
    },
    {
      icon: Languages,
      title: t('multiLanguage'),
      description: t('multiLanguageDesc'),
      gradient: 'bg-accent',
      iconColor: 'text-accent-foreground',
    },
    {
      icon: Bot,
      title: t('aiTutor'),
      description: t('aiTutorDesc'),
      gradient: 'fun-gradient',
      iconColor: 'text-primary-foreground',
    },
  ];

  return (
    <section className="py-20 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-display font-bold text-4xl md:text-5xl mb-4">
            {t('featuresTitle')}
          </h2>
          <div className="w-24 h-1 hero-gradient mx-auto rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group p-6 bg-background rounded-3xl border border-border shadow-card hover:shadow-glow transition-all duration-300 hover:-translate-y-2"
            >
              <div className={`w-16 h-16 ${feature.gradient} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <feature.icon className={`w-8 h-8 ${feature.iconColor}`} />
              </div>
              <h3 className="font-display font-bold text-xl mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
