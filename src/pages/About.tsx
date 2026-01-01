import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Gamepad2, Target, Users, BookOpen, Trophy, Sparkles } from 'lucide-react';

const About = () => {

  const values = [
    {
      icon: Target,
      title: 'Our Mission',
      description: 'To make quality STEM education accessible and engaging for every rural student across India through gamified learning experiences.'
    },
    {
      icon: Users,
      title: 'Who We Serve',
      description: 'Students in grades 6-12 from rural areas who deserve equal access to quality education and modern learning tools.'
    },
    {
      icon: BookOpen,
      title: 'What We Offer',
      description: 'Interactive quizzes, educational games, and AI-powered tutoring in multiple languages including English, Hindi, and Telugu.'
    },
    {
      icon: Trophy,
      title: 'Gamified Learning',
      description: 'Earn XP, unlock badges, climb leaderboards, and compete with peers to make learning fun and motivating.'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4">
        <div className="container mx-auto text-center">
          <div className="w-20 h-20 hero-gradient rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Gamepad2 className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            About VidyaQuest
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Empowering rural students with gamified STEM education
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-card rounded-2xl p-8 md:p-12 shadow-lg border border-border mb-12">
            <div className="flex items-center gap-3 mb-6">
              <Sparkles className="w-8 h-8 text-primary" />
              <h2 className="font-display text-2xl font-bold text-foreground">Our Story</h2>
            </div>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                VidyaQuest was born from a simple belief: every child, regardless of their location, 
                deserves access to quality education. Developed as part of the Smart India Hackathon 2025 
                (Problem ID: 25048), our platform addresses the educational challenges faced by students 
                in rural India.
              </p>
              <p>
                We combine the power of gamification with adaptive learning to create an engaging 
                educational experience. Our platform works offline, supports multiple regional languages, 
                and features an AI-powered virtual tutor to provide personalized guidance.
              </p>
              <p>
                Whether it's Mathematics, Science, English, or regional subjects like Hindi and Telugu, 
                VidyaQuest makes learning interactive, fun, and accessible to all.
              </p>
            </div>
          </div>

          {/* Values Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {values.map((value, index) => (
              <div 
                key={index}
                className="bg-card rounded-xl p-6 border border-border hover:border-primary/50 transition-colors"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <value.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-display text-lg font-bold text-foreground mb-2">
                  {value.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          <div className="mt-12 text-center bg-primary/5 rounded-2xl p-8 border border-primary/20">
            <h3 className="font-display text-xl font-bold text-foreground mb-3">
              Have Questions?
            </h3>
            <p className="text-muted-foreground mb-6">
              Check our Help Center for FAQs or reach out to our support team.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild variant="outline">
                <Link to="/help">Visit Help Center</Link>
              </Button>
              <Button asChild>
                <Link to="/contact">Contact Us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
