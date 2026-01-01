import React from 'react';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import FeaturesSection from '@/components/FeaturesSection';
import SubjectsSection from '@/components/SubjectsSection';
import CTASection from '@/components/CTASection';
import Footer from '@/components/Footer';
import AgentChatbot from '@/components/AgentChatbot';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <SubjectsSection />
      <CTASection />
      <Footer />
      <AgentChatbot />
    </div>
  );
};

export default Index;
