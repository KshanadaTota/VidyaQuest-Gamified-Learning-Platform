import React from 'react';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import FeaturesSection from '@/components/FeaturesSection';
import SubjectsSection from '@/components/SubjectsSection';
import CTASection from '@/components/CTASection';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <SubjectsSection />
      <CTASection />
      <Footer />
      <Chatbot />
    </div>
  );
};

export default Index;
